import { useEffect, useState } from 'react'
import { BottomNavigation } from './components/BottomNavigation/BottomNavigation'
import { ErrorBoundary } from './components/ErrorBoundary/ErrorBoundary'
import { GuidedFlow, type FlowResult } from './components/GuidedFlow/GuidedFlow'
import { MobileHeader } from './components/MobileHeader/MobileHeader'
import { LanguageProvider, useLanguage } from './locales/context'
import { AccountPage } from './pages/Account/AccountPage'
import { AppointmentsPage } from './pages/Appointments/AppointmentsPage'
import { ClinicInfo } from './pages/ClinicInfo/ClinicInfo'
import { HomePage } from './pages/Home/HomePage'
import { createBookingMessage, createCancellationMessage, createRescheduleMessage, sendReceptionistMessage } from './services/api'
import { parseAgentResponse } from './services/responseParser'
import { loadAppointments, saveAppointments } from './state/appointmentSession'
import { loadCustomerSession, saveCustomerSession } from './state/customerSession'
import type { Appointment, BookingDraft, CustomerSession, FlowType, Tab } from './types'
import { safeLocalGet, safeLocalSet } from './utils/browser'

function debugUi(event:string,value?:unknown){if(import.meta.env.DEV)console.debug(`[clinic-ui] ${event}`,value??'')}
function MobileApp(){
 const {locale}=useLanguage();const [tab,setTab]=useState<Tab>('home');const [flow,setFlow]=useState<FlowType>(null);const [dark,setDark]=useState(()=>safeLocalGet('clinic-theme')==='dark');const [customer,setCustomer]=useState<CustomerSession>(loadCustomerSession);const [appointments,setAppointments]=useState<Appointment[]>(loadAppointments)
 useEffect(()=>{document.documentElement.classList.toggle('dark',dark);safeLocalSet('clinic-theme',dark?'dark':'light')},[dark]);useEffect(()=>saveCustomerSession(customer),[customer]);useEffect(()=>saveAppointments(appointments),[appointments])
 function changeTab(value:Tab){debugUi('navigation',value);setTab(value)}function openFlow(value:FlowType){debugUi('flow opened',value);setFlow(value)}function closeFlow(){debugUi('flow closed');setFlow(null)}function updateCustomer(value:CustomerSession){debugUi('customer session updated',{hasName:Boolean(value.customer_name),hasPhone:Boolean(value.phone)});setCustomer(value)}
 async function submitFlow(data:BookingDraft):Promise<FlowResult>{
  debugUi('flow submitted',flow);const nextCustomer={customer_name:data.name||customer.customer_name,phone:data.phone||customer.phone};setCustomer(nextCustomer);const message=flow==='booking'?createBookingMessage(data.department,data.date,data.time,locale):flow==='reschedule'?createRescheduleMessage(data.reference,data.date,data.time,locale):createCancellationMessage(data.reference,locale);const response=await sendReceptionistMessage({message,customer_name:nextCustomer.customer_name||undefined,phone:nextCustomer.phone||undefined});const parsed=parseAgentResponse(response.output)
  if(flow==='booking'){if(parsed.isFailure||!parsed.reference)return{success:false,output:response.output};setAppointments(items=>[{reference:parsed.reference!,department:parsed.department||data.department,date:parsed.date||data.date,time:parsed.time||data.time,status:'Confirmed'},...items.filter(x=>x.reference!==parsed.reference)]);return{success:true,output:response.output,reference:parsed.reference}}
  if(flow==='reschedule'){if(parsed.isFailure||!parsed.isReschedule)return{success:false,output:response.output};setAppointments(items=>items.map(item=>item.reference===data.reference?{...item,date:parsed.date||data.date,time:parsed.time||data.time,status:'Rescheduled'}:item));return{success:true,output:response.output,reference:data.reference}}
  if(parsed.isFailure||!parsed.isCancellation)return{success:false,output:response.output};setAppointments(items=>items.filter(item=>item.reference!==data.reference));return{success:true,output:response.output,reference:data.reference}
 }
 function addVerified(appointment:Appointment){debugUi('appointment verified',appointment.reference);setAppointments(items=>[appointment,...items.filter(x=>x.reference!==appointment.reference)])}
 return <div className="mx-auto min-h-screen max-w-[760px] bg-[#f8fbfb] text-[#16343f] shadow-2xl shadow-slate-900/10 dark:bg-[#0d181d] dark:text-slate-100"><MobileHeader/>{tab==='home'?<HomePage onFlow={openFlow}/>:tab==='appointments'?<AppointmentsPage appointments={appointments} customer={customer} onCustomerChange={updateCustomer} onVerified={addVerified} onBook={()=>openFlow('booking')}/>:<AccountPage dark={dark} customer={customer} onCustomerChange={updateCustomer} onToggleTheme={()=>setDark(v=>!v)}/>}<BottomNavigation tab={tab} onChange={changeTab}/>{flow==='clinic'&&<ClinicInfo onClose={closeFlow}/>} {flow&&flow!=='clinic'&&<GuidedFlow type={flow} customer={customer} onClose={closeFlow} onSubmit={submitFlow}/>}</div>
}
export default function App(){return <ErrorBoundary><LanguageProvider><MobileApp/></LanguageProvider></ErrorBoundary>}
