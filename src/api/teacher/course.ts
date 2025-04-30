import request from '@/utils/request'
import type {createCourse, CourseDetails, CoursePageVO, CourseChapter} from "@/types/course"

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
export const updateCourse = (id: number, course: FormData) => {
  return request.put<boolean>(`/course/${id}`, course)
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
