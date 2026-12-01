import type { CoverTermCounts } from '@/types/lessonChange'
import './cover-counts.css'

function times(count: number) {
  return String(count).padStart(2, '0') + '회'
}

export default function CoverCounts({ counts }: { counts?: CoverTermCounts | null }) {
  if (!counts) return null
  return (
    <div className="cover-counts" role="group" aria-label="보결 누적">
      <span>보결 누적</span>
      <strong>금학기 {times(counts.currentTerm)}</strong>
      <span>이전학기 {counts.previousTerm == null ? '이력 없음' : times(counts.previousTerm)}</span>
    </div>
  )
}
