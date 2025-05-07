import request from '@/utils/request'
import type {DiscussionItem, PageResult} from "@/types/discussion.ts";

const BASH_URL = "/course/discussion"

export const getDiscussions = (params:{
    pageNum: number,
    pageSize: number,
    courseId: number,
    status?: number,
    keyword?: string,
}) => {
    return request.get<PageResult<DiscussionItem>>(BASH_URL+"/list", params)
}

// 创建新讨论
export const createDiscussion = (data: {
    courseId: number;
    userId: number;
    title: string;
    content: string;
}) => {
    return request.post<any>(BASH_URL, data)
}