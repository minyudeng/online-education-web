export interface createCourse {
    title: string
    description: string
    price: number
    coverUrl?: string
    categoryId?: number
    teacherId?: number
    level?: number
    status?: number
}

export interface CourseDetails {
    id: number
    title: string
    description: string
    coverUrl: string
    price: number
    status: number
    teacherId: number
    teacherName: string
    categoryId: number
    learningCount: number
    duration: number
    level: number
    createTime: string
    updateTime: string
}

export interface CoursePageVO {
    id: number
    title: string
    description: string
    coverUrl: string
    price: number
    status: number
    teacherName: string
    categoryName: string
    learningCount: number
    createTime: string
}