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
      className="m-auto w-[calc(100%-5rem)] max-w-83 rounded-modal bg-white p-6 text-ink backdrop:bg-black/45"
    >
      <h2 id={titleId} className="text-lg font-bold">{title}</h2>
      {description && <p className="mt-2 text-sm text-ink">{description}</p>}
      <div className="mt-5 flex gap-2">
        {cancelText && (
          <Button variant="secondary" onClick={onCancel ?? onClose}>
            {cancelText}
          </Button>
        )}
        <Button onClick={onConfirm}>{confirmText}</Button>
      </div>
    </dialog>
  )
}

export default Modal
