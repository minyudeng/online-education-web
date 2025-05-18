import request from '@/utils/request'
import type {createCourse, CourseDetails, CoursePageVO, CourseChapter, CourseSection, CourseSectionDetails, SectionAttachment, CourseCardVO, CourseShowVO, CourseReviewVO} from "@/types/course.ts"
import type {PageResult} from "@/types/discussion.ts";

// 创建课程
export const createCourseApi = (course: createCourse) => {
  return request.post<number>('/course', course)
}

// 获取课程列表
export const getCourseList = (params: {
  current: number,
  size: number,
  categoryId?: number,
  keyword?: string,
  teacherId?: number,
  status?: number
}) => {
  return request.get<{list: CoursePageVO[], total: number}>('/course/list', params)
}

// 更新课程
export const updateCourse = (course: CourseDetails) => {
  return request.put<boolean>(`/course`, course)
}

//获取课程数据
export const getCourse = (id: number) => {
  return request.get(`/course/${id}`)
}

// 删除课程
export const deleteCourse = (id: number) => {
  return request.delete<boolean>(`/course/${id}`)
}

// 获取课程数据
export const getCourseData = (id: number) => {
  return request.get(`/course/courseData/${id}`)
}

// 创建章节
export const createChapter = (chapter: CourseChapter) => {
  return request.post<CourseChapter>(`/course/chapter`, chapter)
}

// 更新章节
export const updateChapter = (chapter: CourseChapter) => {
  return request.put<boolean>(`/course/chapter/${chapter.id}`, chapter)
}

// 删除小节
export const removeChapter = (id: number) => {
  return request.delete<number>(`/course/chapter/${id}`)
}

// 创建小节
export const createSection = (section: CourseSection) => {
  return request.post<CourseSection>(`/course/section`, section)
}

// 删除小节
export const deleteSectionVideo = (id: number) => {
  return request.delete(`/course/section/video/${id}`)
}

// 获取小节详情
export const getSectionDetail = (sectionId: number) => {
  return request.get<CourseSectionDetails>(`/course/section/${sectionId}`)
}

// 更新小节
export const updateSection = (section: CourseSection) => {
  return request.put<boolean>(`/course/section/${section.id}`, section)
}

// 更新小节URL
export const updateSectionUrl = (section: CourseSection) => {
  return request.put<boolean>(`/course/section/url`, section)
}

// 删除小节
export const removeSection = (sectionId: number) => {
  return request.delete<boolean>(`/course/section/${sectionId}`)
}

// 创建小节附件
export const createSectionAttachment = (attachment: SectionAttachment) => {
  return request.post<SectionAttachment>('/course/attachment', attachment)
}

// 删除小节附件
export const deleteSectionAttachment = (attachmentId: number) => {
  return request.delete<boolean>(`/course/attachment/${attachmentId}`)
}

// 判断学生是否选课
export const isEnrollment = (courseId: number, userId: number) => {
  return request.get<boolean>('/course/is_enrollment', {courseId, userId})
}

// 获取课程卡片列表
export const getCourseCardList = (params: {
  current: number,
  size: number,
  categoryId?: number,
  keyword?: string,
  level?: number,
  sortBy?: string
}) => {
  return request.get<PageResult<CourseCardVO>>('/course/card-list', params)
}

// 获取课程展示数据
export const getCourseShow = (courseId: number) => {
  return request.get<CourseShowVO>(`/course/course-show?courseId=${courseId}`)
}

// 获取教师信息
export const getTeacherInfo = (id: number) => {
  return request.get(`/course/teacher/info/${id}`)
}

// 报名课程
export const enrollCourse = (courseId: number) => {
  return request.post(`/course/enrollment/${courseId}`)
}

// 获取学习进度
export const getProgress = (courseId: number, sectionId: number) => {
  return request.get(`/course/progress/get?courseId=${courseId}&sectionId=${sectionId}`)
}

// 保存学习进度
export const saveProgress = (progress: {
  courseId: number,
  sectionId: number,
  lastPosition: number,
  progress: number,
  status: number
}) => {
  return request.post('/course/progress/save', progress)
}

// 标记小节为已完成
export const markSectionCompleted = (courseId: number, sectionId: number) => {
  return request.post(`/course/progress/complete?courseId=${courseId}&sectionId=${sectionId}`)
}

// 计算课程总体进度
export const calculateCourseProgress = (courseId: number) => {
  return request.get(`/course/progress/calculate?courseId=${courseId}`)
}

export const getRecommendCourseCardList = () => {
  return request.get<CourseCardVO[]>(`/course/recommend/card-list`)
}

/**
 * 获取课程学生列表
 * @param courseId 课程ID
 */
export function getCourseStudents(courseId: number) {
  return request.get(`/course/students/${courseId}`)
}

/**
 * 获取课程评价列表
 * @param courseId 课程ID
 * @param params 分页参数
 */
export function getCourseReviews(
  courseId: number, 
  params?: { current?: number; size?: number }
) {
  return request.get<{
    records: CourseReviewVO[],
    total: number,
    size: number,
    current: number,
    pages: number
  }>(`/course/review/list/${courseId}`, params)
}

/**
 * 提交课程评价
 * @param data 评价数据
 */
export function submitCourseReview(data: {
  courseId: number,
  rating: number,
  content: string
}) {
  return request.post('/course/review', data)
}
