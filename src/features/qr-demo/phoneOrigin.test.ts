import { beforeEach, describe, expect, it, vi } from 'vitest'
import { resolvePhoneOrigin, saveManualPhoneOrigin, validatePhoneOrigin } from './phoneOrigin'

describe('địa chỉ cho camera điện thoại', () => {
  beforeEach(() => window.sessionStorage.clear())
  it('ưu tiên cùng host khi trang đã mở qua mạng', () => {
    expect(resolvePhoneOrigin('https://du-lich.example', 'http://192.168.1.3:4173')).toBe('https://du-lich.example')
    expect(resolvePhoneOrigin('http://192.168.1.5:5173', 'https://khac.example')).toBe('http://192.168.1.5:5173')
  })
  it.each(['http://localhost:4173','http://127.0.0.5','http://[::1]:4173','http://0.0.0.0:4173'])('cần host dùng chung khi xem ở %s', origin => {
    expect(resolvePhoneOrigin(origin, '')).toBeNull()
    expect(resolvePhoneOrigin(origin, 'http://192.168.1.8:4173/')).toBe('http://192.168.1.8:4173')
  })
  it.each(['http://localhost', 'https://localhost.', 'https://name.localhost','http://127.0.0.1:4173', 'http://[::]', 'http://[::1]','https://user:pw@abc.example','https://abc.example/?session=secret','https://abc.example/#secret','https://abc.example/path','ftp://abc.example', 'data:text/plain,abc','something','http://example.com','http://192.168.example.org','http://224.1.1.1','http://0.0.0.0'])('từ chối địa chỉ %s', origin => {
    expect(validatePhoneOrigin(origin)).toBeNull()
  })
  it.each(['http://172.18.0.4:4173','http://10.8.5.1:4173','https://dulich.example','http://vinhloc.local:4173', 'http://[fd12::123]:4173'])('chấp nhận địa chỉ %s', origin => {
    expect(validatePhoneOrigin(origin)).toBe(origin)
  })
  it.each(['https://[::ffff:0.0.0.0]', 'https://[0:0:0:0:0:ffff:127.255.2.1]', 'https://[::ffff:7f00:1]'])('từ chối IP loopback hoặc wildcard dạng IPv6 %s', origin => {
    expect(validatePhoneOrigin(origin)).toBeNull()
    expect(resolvePhoneOrigin(origin,'http://10.0.0.5')).toBe('http://10.0.0.5')
  })
  it.each([
    ['http://[::ffff:192.168.1.2]', 'http://[::ffff:c0a8:102]'],
    ['http://172.15.255.255',null],['http://172.16.0.1','http://172.16.0.1'],
    ['http://172.31.255.254','http://172.31.255.254'],['http://172.32.0.1', null],
    ['http://[::ffff:8.8.8.8]',null],['https://127.vinhloc.example','https://127.vinhloc.example']
  ] as const)('phân biệt mạng LAN %s', (input,expected) => expect(validatePhoneOrigin(input)).toBe(expected))
  it('chỉ dùng địa chỉ người trình chiếu lưu khi mở bộ mã qua loopback', () => {
    saveManualPhoneOrigin('http://10.0.0.20:4173')
    expect(resolvePhoneOrigin('http://localhost:4173','http://10.0.0.11:4173')).toBe('http://10.0.0.20:4173')
    expect(resolvePhoneOrigin('http://10.0.0.8:4173')).toBe('http://10.0.0.8:4173')
    expect(resolvePhoneOrigin('https://vinhloc.example')).toBe('https://vinhloc.example')
  })
  it('xác thực địa chỉ trước khi ghi lẫn trước khi đọc', () => {
    const configured = 'https://vinhloc.example'
    expect(saveManualPhoneOrigin('https://a:pw@example.org')).toBeNull()
    expect(sessionStorage.length).toBe(0)
    saveManualPhoneOrigin('http://10.0.0.8:4173')
    sessionStorage.setItem(sessionStorage.key(0)!, 'https://[::ffff:127.0.0.8]')
    expect(resolvePhoneOrigin('http://localhost:4173',configured)).toBe(configured)
  })
  it('giữ địa chỉ bằng bộ nhớ khi trình duyệt chặn sessionStorage', () => {
    const configured = 'http://10.0.0.5:4173'
    const edited = 'http://10.0.0.8:4173'
    const denied = () => {throw new Error('blocked')}
    vi.spyOn(Storage.prototype,'getItem').mockImplementation(denied)
    vi.spyOn(Storage.prototype,'setItem').mockImplementation(denied)
    try {
      expect(resolvePhoneOrigin('http://localhost:4173',configured)).toBe(configured)
      saveManualPhoneOrigin(edited)
      expect(resolvePhoneOrigin('http://localhost:4173',configured)).toBe(edited)
      expect(resolvePhoneOrigin(configured)).toBe(configured)
    } finally {
      vi.restoreAllMocks()
      saveManualPhoneOrigin(configured)
      sessionStorage.clear()
    }
  })
})
