import type { Locale, ReceptionistRequest, ReceptionistResponse, ReceptionistWebhookRequest } from '../types'
import { getReceptionistSessionId } from '../state/receptionistSession'
const WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL?.trim()
export const isRealMode = Boolean(WEBHOOK_URL)
export class ReceptionistApiError extends Error { readonly kind:'configuration'|'network'|'timeout'|'response';constructor(message:string,kind:'configuration'|'network'|'timeout'|'response'){super(message);this.kind=kind} }
export async function sendReceptionistMessage(payload:ReceptionistRequest):Promise<ReceptionistResponse>{
  if(!WEBHOOK_URL)throw new ReceptionistApiError('The live receptionist is not connected. Add VITE_N8N_WEBHOOK_URL to enable real requests.','configuration')
  const controller=new AbortController();const timeout=window.setTimeout(()=>controller.abort(),20000)
  const requestBody:ReceptionistWebhookRequest={...payload,session_id:getReceptionistSessionId()}
  try{const response=await fetch(WEBHOOK_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(requestBody),signal:controller.signal});if(!response.ok)throw new ReceptionistApiError(`The receptionist service returned HTTP ${response.status}.`,'response');let data:unknown;try{data=await response.json()}catch{throw new ReceptionistApiError('The receptionist returned an unreadable response.','response')}if(!data||typeof data!=='object'||!('output'in data)||typeof data.output!=='string'||!data.output.trim())throw new ReceptionistApiError('The receptionist response did not include an answer.','response');return{output:data.output.trim()}}
  catch(error){if(error instanceof ReceptionistApiError)throw error;if(error instanceof DOMException&&error.name==='AbortError')throw new ReceptionistApiError('The receptionist took too long to respond. Please try again.','timeout');throw new ReceptionistApiError('Unable to reach the receptionist. Check your connection and try again.','network')}
  finally{window.clearTimeout(timeout)}
}
export function createBookingMessage(department:string,date:string,time:string,locale:Locale){return locale==='ar'?`أبغى أحجز موعد ${department} يوم ${date} الساعة ${time}`:`I want to book a ${department} appointment on ${date} at ${time}`}
export function createRescheduleMessage(reference:string,date:string,time:string,locale:Locale){return locale==='ar'?`غيّر حجزي ${reference} إلى يوم ${date} الساعة ${time}`:`Reschedule booking ${reference} to ${date} at ${time}`}
export function createCancellationMessage(reference:string,locale:Locale){return locale==='ar'?`ألغي حجزي ${reference}`:`Cancel booking ${reference}`}
export function createLookupMessage(reference:string,locale:Locale){return locale==='ar'?`وريني تفاصيل حجزي ${reference}`:`Show me the details for booking ${reference}`}
