export enum Role {
  USER = 'user',
  AUTHOR = 'author',
  ADMIN = 'admin',
  SUPER_ADMIN = 'super_admin',
}

export enum PostStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: Role[];
  avatar?: string; // ✅ YENİ
  bio?: string; // ✅ YENİ
  createdAt: string;
  updatedAt: string;
}
export enum ReactionType {
  LIKE = 'like',
  DISLIKE = 'dislike',
}

export enum ReactionTargetType {
  POST = 'post',
  COMMENT = 'comment',
}

export interface Reaction {
  id: string;
  type: ReactionType;
  targetType: ReactionTargetType;
  targetId: string;
  userId: string;
  createdAt: string;
}

export interface ReactionStats {
  likes: number;
  dislikes: number;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  excerpt?: string;
  featuredImage?: string;
  status: PostStatus;
  tags?: string[];
  viewCount: number;
  likeCount: number; // ✅ YENİ
  dislikeCount: number; // ✅ YENİ
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
  author: User;
  authorId: string;
}

export interface Comment {
  id: string;
  content: string;
  likeCount: number; // ✅ YENİ
  dislikeCount: number; // ✅ YENİ
  isEdited: boolean;
  postId: string;
  userId: string;
  parentId?: string;
  createdAt: string;
  updatedAt: string;
  user: User;
  post?: Post; // ✅ Post əlavə edin
  replies?: Comment[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  access_token: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}