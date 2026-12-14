import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import JourneyPage from '@/pages/JourneyPage'
import { journeyKey } from '@/shared/lib/experience'
import { rememberWelcome } from './demoMemory'
import { journeyStore } from './useJourney'

beforeEach(() => {
  const values = new Map<string,string>()
  vi.stubGlobal('localStorage', {
    getItem:(key:string) => values.get(key) ?? null,
    setItem:(key:string,value:string) => values.set(key,value),
    removeItem:vi.fn((key:string) => values.delete(key)),
  })
})

function openReset() {
  fireEvent.click(screen.getByRole('button',{name:'Làm lại demo'}))
  return within(screen.getByRole('alertdialog'))
}

it('mở lại điểm vừa ghé khi chưa nhận dấu', () => {
  rememberWelcome('P05')
  render(<MemoryRouter><JourneyPage /></MemoryRouter>)
  expect(screen.getByRole('link',{name:/Vừa ghé.*Đình làng Diêm Trường/})).toHaveAttribute('href','/q/dinh-diem-truong')
  expect(screen.getByText('0/3 điểm')).toBeVisible()
})

it('chỉ xóa sau xác nhận, cập nhật ngay màn hành trình', async () => {
  rememberWelcome('P02')
  await journeyStore.collect('P02')
  render(<MemoryRouter><JourneyPage /></MemoryRouter>)
  expect(screen.getByText('Vừa ghé')).toBeVisible()
  const cancel = openReset().getByRole('button',{name:'Hủy'})
  expect(cancel).toHaveFocus()
  fireEvent.click(cancel)
  expect(screen.getByText('1/3 điểm')).toBeVisible()
  fireEvent.click(openReset().getByRole('button',{name:'Xóa và làm lại'}))
  expect(await screen.findByText('0/3 điểm')).toBeVisible()
  expect(localStorage.getItem(journeyKey)).toBeNull()
  expect(screen.queryByText('Vừa ghé')).toBeNull()
})

it('báo lỗi khi không xóa được bản lưu hỏng và cho thử lại', async () => {
  localStorage.setItem(journeyKey,'broken')
  vi.mocked(localStorage.removeItem).mockImplementationOnce(() => {throw new Error('blocked')})
  render(<MemoryRouter><JourneyPage /></MemoryRouter>)
  const dialog = openReset()
  expect(dialog.getByText(/chưa đọc được/i)).toBeVisible()
  const confirm = dialog.getByRole('button',{name:'Xóa và làm lại'})
  fireEvent.click(confirm)
  expect(await dialog.findByRole('alert')).toBeVisible()
  expect(localStorage.getItem(journeyKey)).toBe('broken')
  fireEvent.click(confirm)
  expect(await screen.findByText('0/3 điểm')).toBeVisible()
})
