// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { expect, it } from 'vitest'
import StampReceipt from '@/features/check-in/StampReceipt'
import { routePlaces } from '@/shared/lib/catalog'

it('bỏ qua lần chạm lặp tại nút nhận dấu, cho mở ngay ở vị trí mới và trả focus khi quay lại', async () => {
  const place = routePlaces[0]
  const stamp = { placeId: place.id, number: 1, createdAt: '2026-12-13T12:00:00Z' }
  const repeated = new MouseEvent('click', { bubbles: true, detail: 1, clientX: 160, clientY: 430 })
  const lastTap = { x: 159, y: 428, time: repeated.timeStamp - 100 }
  const router = createMemoryRouter([{
    path: '/',
    element: <StampReceipt place={place} stamp={stamp} fresh session={false} lastTap={lastTap} />,
  }])
  render(<RouterProvider router={router} />)
  const trigger = screen.getByRole('button', { name: 'Thêm ảnh của bạn' })
  fireEvent(trigger, repeated)
  expect(router.state.location.state).toBeNull()
  fireEvent.click(trigger, { detail: 1, clientX: 160, clientY: 380 })
  await screen.findByRole('dialog')
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Tư Hiền' } })
  await act(() => router.navigate(-1))
  await waitFor(() => expect(trigger).toHaveFocus())
  expect(screen.queryByRole('dialog')).toBeNull()
  fireEvent.click(trigger)
  expect(await screen.findByRole('textbox')).toHaveValue('')
})
