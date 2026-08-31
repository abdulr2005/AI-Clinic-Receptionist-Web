import type { CustomerSession } from '../types'
const KEY='clinic-customer-session'
export function loadCustomerSession():CustomerSession{try{const value=sessionStorage.getItem(KEY);if(value){const data=JSON.parse(value) as Partial<CustomerSession>;return{customer_name:typeof data?.customer_name==='string'?data.customer_name:'',phone:typeof data?.phone==='string'?data.phone:''}}}catch{/* Ignore unavailable or invalid session data. */}return{customer_name:'',phone:''}}
export function saveCustomerSession(customer:CustomerSession){try{sessionStorage.setItem(KEY,JSON.stringify(customer))}catch{/* Keep session state in memory when storage is unavailable. */}}
