export type Locale = 'en' | 'ar'
export type Tab = 'home' | 'appointments' | 'account'
export type FlowType = 'booking' | 'reschedule' | 'cancel' | 'clinic' | null
export type Department = 'Dental' | 'Dermatology' | 'Internal Medicine'
export interface BookingDraft { department: Department | ''; date: string; time: string; name: string; phone: string; reference: string }
export interface Appointment { reference: string; department: string; date: string; time: string; status: 'Confirmed' | 'Rescheduled' }
export interface CustomerSession { customer_name: string; phone: string }
export interface ReceptionistRequest { message: string; customer_name?: string; phone?: string }
export interface ReceptionistWebhookRequest extends ReceptionistRequest { session_id: string }
export interface ReceptionistResponse { output: string }
export interface ParsedAgentResponse { output: string; reference?: string; department?: string; date?: string; time?: string; isFailure: boolean; isCancellation: boolean; isReschedule: boolean }
