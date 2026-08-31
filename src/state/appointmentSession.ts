import type { Appointment } from '../types'
const KEY='clinic-verified-appointments'
export function loadAppointments():Appointment[]{try{const raw=sessionStorage.getItem(KEY);if(!raw)return[];const data:unknown=JSON.parse(raw);if(!Array.isArray(data))return[];return data.filter((item):item is Appointment=>Boolean(item&&typeof item==='object'&&typeof item.reference==='string'&&typeof item.department==='string'&&typeof item.date==='string'&&typeof item.time==='string'))}catch{return[]}}
export function saveAppointments(items:Appointment[]){try{sessionStorage.setItem(KEY,JSON.stringify(items))}catch{/* Keep verified appointments in memory when storage is unavailable. */}}
