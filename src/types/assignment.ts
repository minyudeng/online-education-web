/**
 * 作业数据传输对象
 */
export interface AssignmentDTO {
  id?: number;
  courseId: number;
  sectionId?: number;
  title: string;
  description: string;
  startTime?: string;
  deadline: string;
  totalScore?: number;
}

/**
 * 作业视图对象
 */
export interface AssignmentVO {
  id: number;
  courseId: number;
  courseName: string;
  sectionId?: number;
  title: string;
  description: string;
  startTime: string;
  dueDate: string;
  status: number;
  statusText: string;
  totalScore: number;
  submissions: number;
  pending: number;
  graded: number;
}

/**
 * 作业提交视图对象
 */
export interface SubmissionVO {
  id: number;
  assignmentId: number;
  assignment: string;
  course: string;
  userId: number;
  student: string;
  content?: string;
  attachmentIds?: string;
  score?: number;
  feedback?: string;
  status: string;
  submittedAt: string;
  gradedAt?: string;
} 