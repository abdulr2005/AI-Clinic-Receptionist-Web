export function createClientId():string {
  const secureUuid=globalThis.crypto?.randomUUID
  if(typeof secureUuid==='function')return secureUuid.call(globalThis.crypto)
  return `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`
}

export async function copyText(value:string):Promise<boolean>{
  try{if(globalThis.navigator?.clipboard?.writeText){await globalThis.navigator.clipboard.writeText(value);return true}}catch{/* Use the legacy fallback on insecure LAN origins. */}
  try{const input=document.createElement('textarea');input.value=value;input.style.position='fixed';input.style.opacity='0';document.body.appendChild(input);input.focus();input.select();const copied=document.execCommand('copy');input.remove();return copied}catch{return false}
}

export function safeLocalGet(key:string):string|null{try{return localStorage.getItem(key)}catch{return null}}
export function safeLocalSet(key:string,value:string){try{localStorage.setItem(key,value)}catch{/* Preferences remain in memory when storage is unavailable. */}}
