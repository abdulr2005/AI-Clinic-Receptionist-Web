import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
interface Props{children:ReactNode}interface State{error:Error|null}
export class ErrorBoundary extends Component<Props,State>{
 state:State={error:null}
 private handleWindowError=(event:ErrorEvent)=>{this.setState({error:event.error instanceof Error?event.error:new Error(event.message||'Unknown browser error')})}
 private handleRejection=(event:PromiseRejectionEvent)=>{this.setState({error:event.reason instanceof Error?event.reason:new Error(String(event.reason||'Unhandled request error'))})}
 static getDerivedStateFromError(error:Error):State{return{error}}
 componentDidMount(){globalThis.addEventListener('error',this.handleWindowError);globalThis.addEventListener('unhandledrejection',this.handleRejection)}
 componentWillUnmount(){globalThis.removeEventListener('error',this.handleWindowError);globalThis.removeEventListener('unhandledrejection',this.handleRejection)}
 componentDidCatch(error:Error,info:ErrorInfo){console.error('[clinic-ui] Unhandled render error',error,info.componentStack)}
 render(){if(!this.state.error)return this.props.children;return <main className="grid min-h-screen place-items-center bg-[#f8fbfb] p-6 text-[#16343f] dark:bg-[#0d181d] dark:text-white"><section className="w-full max-w-md rounded-[28px] border border-rose-100 bg-white p-6 text-center shadow-card dark:border-rose-500/20 dark:bg-[#142228]"><span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-500/10"><AlertTriangle size={25}/></span><h1 className="mt-4 text-lg font-bold">The app encountered an error</h1><pre className="mt-3 overflow-auto whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-start text-xs text-rose-700 dark:bg-black/15 dark:text-rose-200">{this.state.error.message}</pre><button type="button" onClick={()=>globalThis.location.reload()} className="mt-5 inline-flex h-12 items-center gap-2 rounded-2xl bg-teal-600 px-5 text-sm font-bold text-white"><RefreshCw size={17}/>Reload app</button></section></main>}
}
