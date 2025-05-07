import request from '@/utils/request.ts'
import type {AssignmentDTO, AssignmentForStudentVO, AssignmentVO, SubmissionVO} from "@/types/assignment.ts"

// 创建作业
export const createAssignment = (assignment: AssignmentDTO) => {
  return request.post<number>('/course/assignment', assignment)
}

// 更新作业
export const updateAssignment = (id: number, assignment: AssignmentDTO) => {
  return request.put<boolean>(`/course/assignment/${id}`, assignment)
}

// 删除作业
export const deleteAssignment = (id: number) => {
  return request.delete<boolean>(`/course/assignment/${id}`)
}

// 获取作业详情
export const getAssignmentDetail = (id: number) => {
  return request.get<AssignmentVO>(`/course/assignment/${id}`)
}

// 获取教师的所有作业
export const getTeacherAssignments = (params: {
  status?: number,
  courseId?: number,
  keyword?: string
}) => {
  return request.get<AssignmentVO[]>('/course/assignment/list', params)
}

// 获取作业提交列表
export const getSubmissionsByAssignment = (assignmentId: number, status: string = 'all') => {
  return request.get<SubmissionVO[]>(`/course/assignment/${assignmentId}/submissions`, {
     status
  })
}

// 获取提交详情
export const getSubmissionDetail = (submissionId: number) => {
  return request.get<SubmissionVO>(`/course/assignment/submission/${submissionId}`)
}

// 提交作业
export interface SubmitAssignmentDTO {
  assignmentId: number
  userId: number
  content?: string
  attachmentIds?: string
}

export const submitAssignment = (data: SubmitAssignmentDTO) => {
  return request.post<number>('/course/assignment/submit', data)
}

// 批改作业
export interface GradeSubmissionDTO {
  id: number
  score: number
  feedback?: string
}

export const gradeSubmission = (data: GradeSubmissionDTO) => {
  return request.post<boolean>('/course/assignment/grade', data)
}

export const getStudentAssignment = (courseId: number, studentId: number) => {
  return request.get<AssignmentForStudentVO[]>(`/course/assignment`,
      {courseId, studentId})
}
