import Modal from './Modal'

interface NetworkErrorModalProps {
  open: boolean
  onRetry: () => void
  onClose: () => void
}

/** 1-9 네트워크 오류. 저장·전송에 실패하면 어디서나 이 팝업을 쓴다 (정책 ERR-02) */
const NetworkErrorModal = ({ open, onRetry, onClose }: NetworkErrorModalProps) => (
  <Modal
    open={open}
    title="네트워크 연결을 확인해 주세요"
    description="요청을 처리하지 못했어요. 입력한 내용은 그대로 남아 있어요."
    cancelText="닫기"
    confirmText="다시 시도"
    onConfirm={() => {
      onClose()
      onRetry()
    }}
    onClose={onClose}
  />
)

export default NetworkErrorModal
