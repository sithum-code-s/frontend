import { useState, useEffect, useCallback } from 'react';
import { getPosts, createPost as createPostApi, toggleLikePost as toggleLikePostApi, deletePost as deletePostApi } from '../api/community.api';
import type { ICommunityPost } from '../types/community.types';
import type { CreatePostDto } from '../dtos/community.dtos';

interface UseCommunityPostsReturn {
  posts: ICommunityPost[];
  total: number;
  itemsPerPage: number;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  createPost: (data: CreatePostDto) => Promise<boolean>;
  toggleLike: (id: string) => Promise<void>;
  deletePost: (id: string) => Promise<boolean>;
}

export const useCommunityPosts = (currentPage = 1, itemsPerPage = 10): UseCommunityPostsReturn => {
  const [posts, setPosts] = useState<ICommunityPost[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getPosts({
        skip: (currentPage - 1) * itemsPerPage,
        take: itemsPerPage,
      });
      if (res.success) {
        setPosts(res.data);
        setTotal(res.total || 0);
      }
    } catch (err: unknown) {
      const apiMessage =
        typeof err === 'object' &&
        err !== null &&
        'response' in err &&
        typeof (err as { response?: { data?: { message?: string } } }).response?.data?.message === 'string'
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;

      const fallbackMessage = err instanceof Error ? err.message : 'Failed to fetch posts';
      setError(apiMessage || fallbackMessage);
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const createPost = async (data: CreatePostDto) => {
    try {
      const res = await createPostApi(data);
      if (res.success) {
        await fetchPosts();
        return true;
      }
      return false;
    } catch (err: unknown) {
      console.error("Failed to create post", err);
      return false;
    }
  };

  const toggleLike = async (id: string) => {
    try {
      // Optimistic update
      setPosts(prev => prev.map(p => {
        if (p.id === id) {
          const isLiked = p.likes && p.likes.length > 0;
          return {
            ...p,
            likes: isLiked ? [] : [{ id: 'fake-id' }], // local toggle
            _count: {
              ...p._count,
              likes: isLiked ? Math.max(0, p._count.likes - 1) : p._count.likes + 1
            }
          };
        }
        return p;
      }));

      const res = await toggleLikePostApi(id);
      
      // Update with real state from server if you wish (but optimistical is fine for now)
      if (res.success) {
        // we can fetch or just leave it optimistically set
      }
    } catch (err) {
      // Rollback logic could be placed here
      console.error("Failed to toggle like", err);
    }
  };

  const deletePost = async (id: string) => {
    try {
      const res = await deletePostApi(id);
      if (res.success) {
        await fetchPosts();
        return true;
      }
      return false;
    } catch (err: unknown) {
      console.error("Failed to delete post", err);
      return false;
    }
  };

  return {
    posts,
    total,
    itemsPerPage,
    loading,
    error,
    refetch: fetchPosts,
    createPost,
    toggleLike,
    deletePost,
  };
};
