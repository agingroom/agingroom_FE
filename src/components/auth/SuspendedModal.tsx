import type { Suspension } from '../../api/auth'
import { INQUIRY_FORM_URL } from '../../constants/links'
import { Modal } from '../common'

const formatDate = (iso: string) => {
  const [year, month, day] = new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Asia/Seoul' }).split('-')
  return `${year}.${month}.${day}`
}

interface SuspendedModalProps {
  /** null이면 숨긴다 */
  suspension: Suspension | null
  onClose: () => void
}

/** 1-8 이용 제한 계정 */
const SuspendedModal = ({ suspension, onClose }: SuspendedModalProps) => {
  const period = suspension?.suspendedUntil ? `${formatDate(suspension.suspendedUntil)}까지 ` : ''

  return (
    <Modal
      open={suspension !== null}
      title="이용이 제한된 계정이에요"
      description={
        suspension
          ? `운영 정책 위반(${suspension.suspensionReason})으로 ${period}서비스를 이용할 수 없어요.`
          : undefined
      }
      cancelText="문의하기"
      confirmText="확인"
      onCancel={() => {
        window.open(INQUIRY_FORM_URL, '_blank', 'noopener,noreferrer')
        onClose()
      }}
      onConfirm={onClose}
      onClose={onClose}
    />
  )
}

export default SuspendedModal
