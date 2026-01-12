// 艾宾浩斯复习间隔（小时）
export const REVIEW_INTERVALS = [0.33, 24, 48, 96, 168, 360, 720]

export function getNextReviewText(nextReview: string): string {
  const now = new Date()
  const next = new Date(nextReview)
  const diff = next.getTime() - now.getTime()

  if (diff <= 0) return '🔔 需要复习'

  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(hours / 24)

  if (days > 0) return `⏰ ${days}天后复习`
  if (hours > 0) return `⏰ ${hours}小时后复习`
  return `⏰ ${Math.floor(diff / (1000 * 60))}分钟后复习`
}

export function calculateNextReview(level: number): string {
  const interval = level < REVIEW_INTERVALS.length 
    ? REVIEW_INTERVALS[level] 
    : REVIEW_INTERVALS[REVIEW_INTERVALS.length - 1]
  const nextReview = new Date()
  nextReview.setTime(nextReview.getTime() + interval * 60 * 60 * 1000)
  return nextReview.toISOString()
}
