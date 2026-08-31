import { createClientId } from '../utils/browser'

const receptionistSessionId = createClientId()

export function getReceptionistSessionId(): string {
  return receptionistSessionId
}
