// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { captionLines, centerCrop, postcardFilename, renderPostcard } from './renderPostcard'

describe('bố cục ảnh kỷ niệm', () => {
  it('cắt chính giữa ảnh ngang, ảnh dọc và giữ nguyên ảnh đúng tỷ lệ', () => {
    expect(centerCrop(1600, 900)).toEqual([546.875, 0, 506.25, 900])
    expect(centerCrop(900, 2000)).toEqual([0, 200, 900, 1600])
    expect(centerCrop(1080, 1920)).toEqual([0, 0, 1080, 1920])
  })

  const width = (s: string) => Array.from(s).length
  it('in tiếng Việt và gom các khoảng trắng, bỏ lời nhắn trống', () => {
    expect(captionLines('  ', 10, width)).toEqual([])
    expect(captionLines('Nắng   nhẹ trên\nđầm', 9, width)).toEqual(['Nắng nhẹ', 'trên đầm'])
  })
  it('giới hạn hai dòng khi lời nhắn dài, kể cả từ không có khoảng trắng', () => {
    expect(captionLines('một hai ba bốn năm sáu bảy', 8, width)).toEqual(['một hai', 'ba bốn…'])
    const lines = captionLines('m'.repeat(80), 9, width)
    expect(lines).toHaveLength(2)
    expect(lines[1]).toBe('m'.repeat(8) + '…')
  })
  it('đặt tên ảnh theo tên ngắn và số dấu thực tế', () => {
    expect(postcardFilename('Tư Hiền', 1)).toBe('dau-chan-tu-hien-01.jpg')
    expect(postcardFilename('Đình làng Diêm Trường', 101)).toBe('dau-chan-dinh-lang-diem-truong-101.jpg')
  })
})

describe('xuất JPEG', () => {
  afterEach(() => vi.restoreAllMocks())
  const image = {naturalWidth:1600, naturalHeight:900} as HTMLImageElement
  it('xuất đúng 1080 × 1920 và vẽ tem của khách lên vùng an toàn', async () => {
    let dimensions: number[] = []
    const ctx = {
      drawImage: vi.fn(), fillText: vi.fn(), fillRect: vi.fn(), beginPath: vi.fn(),
      roundRect: vi.fn(), fill: vi.fn(), measureText: (s:string) => ({ width: s.length * 15 }),
      createLinearGradient: () => ({addColorStop: vi.fn()}),
    }
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function(this:HTMLCanvasElement) {
      dimensions = [this.width, this.height]
      return ctx as unknown as CanvasRenderingContext2D
    })
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((cb, type) => cb(new Blob(['jpeg'], {type})))
    const file = await renderPostcard(image, {placeName:'Tư Hiền', stampNumber:2}, 'Bình yên')
    expect(file.type).toBe('image/jpeg')
    expect(dimensions).toEqual([1080,1920])
    expect(ctx.drawImage).toHaveBeenCalledWith(image, 546.875, 0, 506.25, 900, 0, 0, 1080, 1920)
    expect(ctx.fillText.mock.calls.map(call => call[0])).toEqual(expect.arrayContaining(['Tư Hiền · Dấu #02', 'Bình yên']))
  })
  it('báo lỗi khi trình duyệt không dựng được Canvas', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    await expect(renderPostcard(image, {placeName:'Tư Hiền', stampNumber:1}, '')).rejects.toThrow()
  })
})
