const originKey = 'vinhloc.demo-qr.phone-origin.v1'
let inMemoryOrigin: string | null = null

// URL.hostname canonicalizes IPv4-mapped IPv6 addresses to two hexadecimal words.
function ipv4Network(host: string) {
  const mapped = /^\[::ffff:([0-9a-f]{1,4}):[0-9a-f]{1,4}\]$/.exec(host)
  if (mapped) {
    const upper = Number.parseInt(mapped[1], 16)
    return [upper >> 8, upper & 255]
  }
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) return host.split('.', 2).map(Number)
  return []
}

export function isDeviceLocal(host: string) {
  const name = host.toLowerCase().replace(/\.$/, '')
  const [first] = ipv4Network(name)
  return name === 'localhost' || name.endsWith('.localhost') || first === 127 || first === 0
    || name === '[::]' || name === '[::1]'
}

export function isLanHost(host: string) {
  const name = host.toLowerCase().replace(/\.$/, '')
  if (name.endsWith('.local') || /^\[f[cd][0-9a-f]{2}:/.test(name) || /^\[fe[89ab][0-9a-f]:/.test(name)) return true
  const [first, second] = ipv4Network(name)
  return first === 10 || (first === 192 && second === 168) || (first === 172 && second >= 16 && second <= 31)
}

export function validatePhoneOrigin(value: string): string | null {
  try {
    const url = new URL(value.trim())
    if (url.username || url.password || url.pathname !== '/' || url.hash || url.search || isDeviceLocal(url.hostname)) return null
    if (url.protocol === 'https:' || (url.protocol === 'http:' && isLanHost(url.hostname))) return url.origin
    return null
  } catch {
    return null
  }
}

export function saveManualPhoneOrigin(value: string) {
  const origin = validatePhoneOrigin(value)
  if (!origin) return null
  try {
    window.sessionStorage.setItem(originKey, origin)
    inMemoryOrigin = null
  } catch {
    inMemoryOrigin = origin
  }
  return origin
}

export function resolvePhoneOrigin(currentOrigin: string, configuredOrigin = '') {
  const current = new URL(currentOrigin)
  if (!isDeviceLocal(current.hostname)) return validatePhoneOrigin(currentOrigin)
  let saved = inMemoryOrigin
  if (!saved) {
    try {saved = window.sessionStorage.getItem(originKey)}
    catch { /* Storage may be disabled in a private browsing session. */ }
  }
  return (saved && validatePhoneOrigin(saved)) || validatePhoneOrigin(configuredOrigin)
}
