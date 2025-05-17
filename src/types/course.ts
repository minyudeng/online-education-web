export enum courseStatusEnum{
    DRAFT= 0,
    PENDING_REVIEW = 1,
    PUBLISHED = 2,
    OFFLINE = 3,
}

export interface createCourse {
    title: string
    description: string
    price?: number
    coverUrl?: string
    categoryId?: number
    teacherId?: number
    level?: number
}

export interface CourseDetails {
    id: number
    title?: string
    description?: string
    coverUrl?: string
    price?: number
    status?: number
    teacherId?: number
    teacherName?: string
    categoryId?: number
    learningCount?: number
    duration?: number
    level?: number
}

export interface CoursePageVO {
    id: number
    title: string
    description: string
    coverUrl: string
    price: number
    status: number
    teacherId?: number
    teacherName: string
    categoryId?: number
    categoryName: string
    learningCount: number
    duration?: number
    level?: number
    avgRating?: number
    reviewCount?: number
    chapterCount?: number
    sectionCount?: number
    createTime: string
    updateTime?: string
}
// 课程章节
export interface CourseChapter{
    id?: number
    courseId: number
    title?: string
    description?: string
    sort?: number
    sections?:[]
}
// 课程小节
export interface CourseSection {
    id?: number
    courseId: number
    chapterId: number
    title: string
    description?: string
    url?: string
    duration?: number
    isFree?: number
    resourceType?: number
    sort?: number
}

// 课程小节详情
export interface CourseSectionDetails extends CourseSection {
    courseName: string
    chapterTitle: string
    videoUrl?: string
    videoThumbnail?: string
    attachments?: SectionAttachment[]
    transcript?: string
    lastUpdated?: string
}

// 小节附件
export interface SectionAttachment {
    id?: number
    sectionId?: number
    name: string
    fileType: string
    size: string
    url: string
}

/**
 * 课程卡片视图对象
 */
export interface CourseCardVO {
  id: number
  title: string
  description: string
  coverUrl: string
  price: number
  categoryId: number
  level: number
  learningCount: number
  avgRating: number
  teacherName: string
  createTime: string
}

/**
 * 课程展示视图对象 - 与后端保持一致
 * 包含一些前端特有字段
 */
export interface CourseShowVO {
  // 后端原始字段
  id: number
  title: string
  description: string
  coverUrl: string
  price: number
  status?: number // 课程状态：0-草稿，1-审核中, 2-已发布，3-已下架
  teacherId: number
  categoryId: number
  learningCount: number
  duration?: number // 课程总时长(分钟)
  level: number // 难度级别：1-入门，2-初级，3-中级，4-高级
  categoryName: string
  createTime: string
  isEnrollment?: boolean // 是否已经选课/报名
}

/**
 * 教师信息视图对象
 */
export interface TeacherVO {
  userId: number;
  name: string;
  title: number;
  introduction?: string;
  avatar?: string;
  rating?: number;
  experience?: number;
  expertise?: string;
  courseCount?: number;
  studentCount?: number;
}

/**
 * 课程评价视图对象
 */
export interface CourseReviewVO {
  id: number;
  courseId: number;
  userId: number;
  userName: string;
  userAvatar: string;
  content: string;
  rating: number;
  status: string | number;
  createTime?: string;
}