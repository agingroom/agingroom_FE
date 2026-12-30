import { useEffect, useId, useRef } from 'react'
import Button from './Button'

interface ModalProps {
  open: boolean
  title: string
  description?: string
  confirmText: string
  onConfirm: () => void
  /** 없으면 확인 버튼만 보여준다 */
  cancelText?: string
  /** 왼쪽 버튼을 눌렀을 때. 없으면 onClose를 실행한다 */
  onCancel?: () => void
  /** ESC로 닫을 때 */
  onClose: () => void
}

const Modal = ({ open, title, description, confirmText, onConfirm, cancelText, onCancel, onClose }: ModalProps) => {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      className="m-auto w-[calc(100%-5rem)] max-w-83 rounded-modal bg-white px-6 pt-6 pb-5 text-ink backdrop:bg-black/45"
    >
      <h2 id={titleId} className="text-lg/5.25 font-bold">{title}</h2>
      {description && <p className="mt-3 text-sm/4.25 text-ink-sub">{description}</p>}
      <div className="mt-5 flex gap-2">
        {cancelText && (
          <Button variant="secondary" className="rounded-[20px]!" onClick={onCancel ?? onClose}>
            {cancelText}
          </Button>
        )}
        <Button className="rounded-[20px]!" onClick={onConfirm}>{confirmText}</Button>
      </div>
    </dialog>
  )
}

export default Modal
