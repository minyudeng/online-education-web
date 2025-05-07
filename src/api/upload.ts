import request from '@/utils/request'
import type { SectionAttachment } from '@/types/course'

/**
 * 文件业务类型枚举
 */
export enum FileBizType {
  // 课程封面
  COURSE_COVER = 'course_cover',
  // 课程视频
  COURSE_VIDEO = 'course_video',
  // 用户头像
  USER_AVATAR = 'user_avatar',
  // 教学资料
  COURSE_ATTACHMENT = 'course_attachment',
  // 作业附件
  ASSIGNED_ATTACHMENT = 'assignment_attachment',
  // 通用文件
  COMMON = 'common'
}

/**
 * 上传文件
 * @param file 文件对象
 * @param bizType 业务类型，默认为course
 * @returns 包含文件URL的对象
 */
export const uploadFile = (file: File, bizType: string = FileBizType.COMMON) => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('bizType', bizType)
  
  return request.post<{url: string}>('/file/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

/**
 * 上传用户头像
 * @param file 头像文件
 * @returns 包含文件URL的对象
 */
export const uploadAvatar = (file: File) => {
  const formData = new FormData()
  formData.append('avatar', file)
  
  return request.post<{url: string}>('/file/avatar/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

/**
 * 上传小节视频
 * @param sectionId 小节ID
 * @param file 视频文件
 * @param onProgress 上传进度回调函数
 * @returns 视频URL
 */
export const uploadSectionVideo = (file: File, onProgress?: (percentage: number) => void) => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('bizType', FileBizType.COURSE_VIDEO)
  return request.post<string>(`/file/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    onUploadProgress: progressEvent => {
      if (progressEvent.total && onProgress) {
        const percentage = Math.round((progressEvent.loaded * 100) / progressEvent.total)
        onProgress(percentage)
      }
    }
  })
}

/**
 * 上传小节附件
 * @param sectionId 小节ID
 * @param file 附件文件
 * @param onProgress 上传进度回调函数
 * @returns 附件信息
 */
export const uploadSectionAttachment = (file: File, onProgress?: (percentage: number) => void) => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('bizType', FileBizType.COURSE_ATTACHMENT)
  
  return request.post<SectionAttachment>(`/file/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    onUploadProgress: progressEvent => {
      if (progressEvent.total && onProgress) {
        const percentage = Math.round((progressEvent.loaded * 100) / progressEvent.total)
        onProgress(percentage)
      }
    }
  })
}