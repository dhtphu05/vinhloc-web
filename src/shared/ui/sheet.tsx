// Adapted from shadcn/ui's new-york Sheet (MIT), using its Radix dependency directly.
import type { ComponentProps } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

export const Sheet = Dialog.Root
export const SheetTrigger = Dialog.Trigger
export const SheetClose = Dialog.Close
export const SheetTitle = Dialog.Title
export const SheetDescription = Dialog.Description

type SheetProps = ComponentProps<typeof Dialog.Content> & {
  side?: 'top' | 'bottom' | 'left' | 'right'
  showCloseButton?: boolean
}
export function SheetContent({ children, className, side = 'right', showCloseButton = true, ...props }: SheetProps) {
  const positions = {
    right:'inset-y-0 right-0 w-[min(86vw,24rem)]',
    left:'inset-y-0 left-0 w-[min(86vw,24rem)]',
    top:'inset-x-0 top-0', bottom:'inset-x-0 bottom-0'
  }
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-black/35" />
      <Dialog.Content data-slot="sheet-content" className={cn(
        'fixed z-50 overflow-y-auto bg-background p-6 shadow-lg', positions[side], className
      )} {...props}>
        {children}
        {showCloseButton && <Dialog.Close className="absolute right-3 top-3 grid size-11 place-items-center rounded-xl" aria-label="Đóng"><X size={20} aria-hidden="true" /></Dialog.Close>}
      </Dialog.Content>
    </Dialog.Portal>
  )
}
