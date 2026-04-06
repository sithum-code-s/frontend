import type { PostCategory, PostTag } from "../enums/community.enum";

export interface IUserAuthor {
  id: string;
  name: string;
}

export interface ICommunityMedia {
  id: string;
  url: string;
}

export interface ICommunityPost {
  id: string;
  userId: string;
  content: string;
  category: PostCategory | null;
  tags: PostTag[];
  createdAt: string;
  updatedAt: string;
  user: IUserAuthor;
  media?: ICommunityMedia[];
  _count: {
    likes: number;
    comments: number;
  };
  likes?: { id: string }[]; // Returned conditionally if the current user has liked it
}

export interface ICommunityComment {
  id: string;
  postId: string;
  userId: string;
  parentId: string | null;
  content: string;
  createdAt: string;
  user: IUserAuthor;
  media?: ICommunityMedia[];
  _count: {
    likes: number;
    replies: number;
  };
  likes?: { id: string }[];
}

export interface IPaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
}
