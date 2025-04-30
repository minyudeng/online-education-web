import request from '@/utils/request'
import type {createCourse, CourseDetails, CoursePageVO, CourseChapter, CourseSection, CourseSectionDetails, SectionAttachment} from "@/types/course"

// 创建课程
export const createCourseApi = (course: createCourse) => {
  return request.post<number>('/course', course)
}

// 获取课程列表
export const getCourseList = (params: {
  current: number;
  size: number;
  categoryId?: number;
  keyword?: string;
  teacherId?: number;
  status?: number;
}) => {
  return request.get<{
    records: CoursePageVO[];
    total: number;
    size: number;
    current: number;
  }>('/course/list', params)
}

// 获取课程详情
export const getCourseDetail = (id: number) => {
  return request.get<CourseDetails>(`/course/${id}`)
}

// 更新课程
export const updateCourse = (course: FormData) => {
  return request.put<boolean>(`/course`, course)
}

// 删除课程
export const deleteCourse = (id: number) => {
  return request.delete<boolean>(`/course/${id}`)
}

// 发布课程
export const publishCourse = (id: number) => {
  return request.put<boolean>(`/course/${id}/publish`)
}

// 下架课程
export const offlineCourse = (id: number) => {
  return request.put<boolean>(`/course/${id}/offline`)
}

// 获取课程数据
export const getCourseData = (id: number) => {
  return request.get<number>(`/course/courseData/${id}`)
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

// 获取小节详情
export const getSectionDetail = (sectionId: number) => {
  return request.get<CourseSectionDetails>(`/course/section/${sectionId}`)
}

// 更新小节
export const updateSection = (section: CourseSection) => {
  return request.put<boolean>(`/course/section`, section)
}

// 删除小节
export const removeSection = (sectionId: number) => {
  return request.delete<boolean>(`/course/section/${sectionId}`)
}

// 上传小节视频
export const uploadSectionVideo = (sectionId: number, file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post<string>(`/course/section/${sectionId}/video`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 上传小节附件
export const uploadSectionAttachment = (sectionId: number, file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post<SectionAttachment>(`/course/section/${sectionId}/attachment`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 删除小节附件
export const deleteSectionAttachment = (attachmentId: number) => {
  return request.delete<boolean>(`/course/section/attachment/${attachmentId}`)
}
