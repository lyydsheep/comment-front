// 评论数据结构
export interface Comment {
  module: number;
  resourceId: string;
  commentId: number;
  userId: string;
  username: string;
  avatar: string;
  content: string;
  level: number;
  likeCount: number;
  replyCount: number;
  replyComments: Comment[];
  createTime: Date;
}

// 创建评论请求
export interface CreateCommentRequest {
  module: number;
  resourceId: string;
  userId: string;
  username: string;
  avatar: string;
  content: string;
  parentCommentId: number;
  level: number;
  rootCommentId: number;
}

// 获取评论请求
export interface GetCommentRequest {
  module: number;
  resourceId: string;
  maxDepth: number;
  page: number;
  pageSize: number;
  sortType: 'LIKE_COUNT_DESC' | 'CREATE_TIME_DESC';
}

// 获取评论响应
export interface CommentTree {
  comments: Comment[];
}

// 删除评论请求
export interface DeleteCommentRequest {
  module: number;
  resourceId: string;
  commentId: number;
  userId: string;
}

// 删除评论响应
export interface DeleteResponse {
  success: boolean;
}