import { AlertCircle, Bot, Send } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useLanguage } from '../../locales/context'
import { sendReceptionistMessage } from '../../services/api'
import { loadCustomerSession } from '../../state/customerSession'
import type { CustomerSession } from '../../types'
import { createClientId } from '../../utils/browser'
interface Message { id:string; role:'user'|'assistant'; text:string; error?:boolean }
const EMPTY_CUSTOMER:CustomerSession={customer_name:'',phone:''}
export function ChatBox({customer=EMPTY_CUSTOMER}:{customer?:CustomerSession}) {
  const {t}=useLanguage(); const [input,setInput]=useState(''); const [messages,setMessages]=useState<Message[]>([]); const [loading,setLoading]=useState(false)
  async function send(text=input){const value=text.trim();if(!value||loading)return;const active=customer.customer_name||customer.phone?customer:loadCustomerSession();setMessages(m=>[...m,{id:createClientId(),role:'user',text:value}]);setInput('');setLoading(true);try{const result=await sendReceptionistMessage({message:value,customer_name:active.customer_name||undefined,phone:active.phone||undefined});setMessages(m=>[...m,{id:createClientId(),role:'assistant',text:result.output}])}catch(error){setMessages(m=>[...m,{id:createClientId(),role:'assistant',text:error instanceof Error?error.message:t.integration.genericError,error:true}])}finally{setLoading(false)}}
  function submit(e:FormEvent){e.preventDefault();void send()}
  return <section className="rounded-[28px] border border-slate-100 bg-white p-5 shadow-card dark:border-white/7 dark:bg-[#142228]">
    <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-500/10"><Bot size={21}/></span><div><h2 className="text-[15px] font-bold text-[#153440] dark:text-white">{t.chat.title}</h2><p className="mt-0.5 text-[11px] text-slate-400">{t.chat.subtitle}</p></div></div>
    {messages.length>0&&<div aria-live="polite" className="mt-4 max-h-52 space-y-3 overflow-y-auto rounded-2xl bg-slate-50 p-3 dark:bg-black/10">{messages.map(m=><div key={m.id} className={`flex ${m.role==='user'?'justify-end':'justify-start'}`}><p className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-5 ${m.role==='user'?'rounded-ee-sm bg-teal-600 text-white':m.error?'border border-rose-100 bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-200':'rounded-es-sm bg-white text-slate-600 shadow-sm dark:bg-white/7 dark:text-slate-200'}`}>{m.error&&<AlertCircle size={13} className="me-1 inline"/>}{m.text}</p></div>)}{loading&&<div className="flex gap-1 p-2">{[0,1,2].map(i=><i key={i} className="typing h-1.5 w-1.5 rounded-full bg-teal-500"/>)}</div>}</div>}
    <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">{t.chat.suggestions.map(s=><button type="button" disabled={loading} key={s} onClick={()=>void send(s)} className="shrink-0 rounded-full border border-teal-100 bg-teal-25 px-3 py-2 text-[10px] font-medium text-teal-700 disabled:opacity-50 dark:border-teal-500/20 dark:bg-teal-500/8 dark:text-teal-200">{s}</button>)}</div>
    <form onSubmit={submit} className="mt-3 flex items-center gap-2 rounded-2xl bg-slate-50 p-1.5 dark:bg-[#0c181d]"><input value={input} onChange={e=>setInput(e.target.value)} placeholder={t.chat.placeholder} disabled={loading} className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-xs text-slate-700 outline-none placeholder:text-slate-400 dark:text-white"/><button type="submit" disabled={!input.trim()||loading} aria-label={t.chat.send} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-teal-600 text-white transition active:scale-95 disabled:opacity-35"><Send size={17} className="rtl:rotate-180"/></button></form>
  </section>
}
