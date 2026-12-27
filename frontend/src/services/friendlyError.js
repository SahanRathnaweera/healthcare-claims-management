export function friendlyError(error, what = 'data') {
  const msg = String(error?.message || '')
  if (/\b401\b|unauthori[sz]ed|token|expired|jwt/i.test(msg)) {
    return 'Your session has expired or you are not logged in. Please log in again.'
  }
  if (/\b403\b|forbidden|access denied|not allowed/i.test(msg)) {
    return `You do not have permission to view this ${what}. Reports are limited to administrators and managers.`
  }
  return msg || `Unable to load ${what}.`
}