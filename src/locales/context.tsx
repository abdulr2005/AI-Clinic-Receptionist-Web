/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Locale } from '../types'
import { ar } from './ar'
import { en } from './en'
import { safeLocalGet, safeLocalSet } from '../utils/browser'
type Dictionary = typeof en
const Context = createContext<{locale:Locale;setLocale:(v:Locale)=>void;t:Dictionary}|null>(null)
export function LanguageProvider({children}:{children:ReactNode}) {
  const [locale,setLocale]=useState<Locale>(()=>safeLocalGet('clinic-language')==='ar'?'ar':'en')
  useEffect(()=>{document.documentElement.lang=locale;document.documentElement.dir=locale==='ar'?'rtl':'ltr';safeLocalSet('clinic-language',locale)},[locale])
  return <Context.Provider value={{locale,setLocale,t:locale==='ar'?ar:en}}>{children}</Context.Provider>
}
export function useLanguage(){const value=useContext(Context);if(!value)throw new Error('LanguageProvider missing');return value}
