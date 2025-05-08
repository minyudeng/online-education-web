// 定义接口返回数据类型
export interface DiscussionItem {
    id: number;
    courseId: number;
    userId: number;
    title: string;
    content: string;
    viewCount: number;
    likeCount: number;
    repliesCount: number;
    isResolved: number;
    createTime: string;
    nickName: string;
    avatarUrl: string;
    isLiked: boolean; // 用户是否点赞（前端状态）
    isTeacher?: boolean; // 是否为教师发布的讨论
}

export interface PageResult<T> {
    list: T[];
    total: number;
    pageNum: number;
    pageSize: number;
    pages: number;
}

// 讨论回复类型定义
export interface ReplyItem {
    id: number;
    discussionId: number;
    parentId?: number;
    userId: number;
    content: string;
    createTime: string;
    nickName: string;
    userAvatar: string;
    nestedReplies?: ReplyItem[];
    // 前端UI需要的额外字段
    showNestedReplies?: boolean;
    isTeacher?: number;
    avatarUrl?: string; // 兼容前端组件使用
    replyToName?: string; // 被回复人的名称，用于嵌套回复展示
}