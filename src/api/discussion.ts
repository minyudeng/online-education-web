import request from '@/utils/request'
import type {DiscussionItem, PageResult, ReplyItem} from "@/types/discussion.ts";

const BASE_URL = "/course/discussion"

export const getDiscussions = (params:{
    pageNum: number,
    pageSize: number,
    courseId: number,
    status?: number,
    keyword?: string,
}) => {
    return request.get<PageResult<DiscussionItem>>(BASE_URL+"/list", params)
}

// 创建新讨论
export const createDiscussion = (data: {
    courseId: number;
    userId: number;
    title: string;
    content: string;
}) => {
    return request.post<any>(BASE_URL, data)
}

export const viewDiscussion = (params: {
    discussionId: number;
    userId?: number;
}) => {
    return request.post<Boolean>(BASE_URL+"/view", undefined, {params})
}

export const likeDiscussion = (params: {
    discussionId: number;
    userId?: number;
}) => {
    return request.post<Boolean>(BASE_URL+"/like", undefined, {params})
}

// 获取讨论回复
export const getDiscussionReplies = (params: {
    discussionId: number;
    pageNum?: number;
    pageSize?: number;
}) => {
    return request.get<PageResult<ReplyItem>>(BASE_URL+"/replies", params)
}

// 回复讨论
export const replyDiscussion = (params: {
    discussionId: number;
    userId: number;
    replyId?: number;
    content: string;
}) => {
    return request.post<Boolean>(BASE_URL+"/reply", undefined, {params})
}

// 将讨论标记为已解决
export const resolveDiscussion = (discussionId: number) => {
    return request.put<Boolean>(BASE_URL+"/resolved", undefined, {params: {discussionId}})
}