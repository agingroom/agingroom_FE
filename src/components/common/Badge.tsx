type BadgeType = 'guide' | 'album' | 'reviewing' | 'needsFix' | 'beforeWear'

const BADGE: Record<BadgeType, { label: string; style: string }> = {
  guide: { label: '가이드 촬영', style: 'bg-point text-white' },
  album: { label: '앨범 사진', style: 'bg-primary text-ink' },
  reviewing: { label: '정보 검토 중', style: 'bg-success text-ink' },
  needsFix: { label: '수정 필요', style: 'border border-error bg-white text-error' },
  beforeWear: { label: '착용 전', style: 'bg-line text-ink' },
}

const Badge = ({ type }: { type: BadgeType }) => (
  <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold ${BADGE[type].style}`}>
    {BADGE[type].label}
  </span>
)

export default Badge
