/**
 * 学习相关类型定义
 */

/**
 * 学习进度
 */
export interface LearningProgress {
  id?: number
  userId?: number
  courseId: number
  sectionId: number
  progress: number
  status: number // 0-未开始，1-学习中，2-已完成
  lastPosition: number
  updateTime?: string
  createTime?: string
}

/**
 * 课程学习统计
 */
export interface CourseLearningStats {
  id?: number
  courseId: number
  userId?: number
  totalSections: number
  completedSections: number
  totalDuration: number
  learnedDuration: number
  overallProgress: number
  lastLearnTime?: string
  updateTime?: string
}

/**
 * 小节状态
 */
export enum SectionStatus {
  NOT_STARTED = 0,
  IN_PROGRESS = 1,
  COMPLETED = 2
} 