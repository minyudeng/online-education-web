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
}

export interface PageResult<T> {
    list: T[];
    total: number;
    pageNum: number;
    pageSize: number;
    pages: number;
}