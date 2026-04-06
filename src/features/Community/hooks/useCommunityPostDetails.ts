import { useState, useEffect, useCallback } from 'react';
import { getPostById, getCommentsForPost, createComment as createCommentApi, toggleLikePost, toggleLikeComment } from '../api/community.api';
import type { ICommunityPost, ICommunityComment } from '../types/community.types';
import type { CreateCommentDto } from '../dtos/community.dtos';

interface UseCommunityPostDetailsReturn {
  post: ICommunityPost | null;
  comments: ICommunityComment[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
  createComment: (data: CreateCommentDto) => Promise<boolean>;
  likePost: () => Promise<void>;
  likeComment: (commentId: string) => Promise<void>;
}

export const useCommunityPostDetails = (postId: string | undefined): UseCommunityPostDetailsReturn => {
  const [post, setPost] = useState<ICommunityPost | null>(null);
  const [comments, setComments] = useState<ICommunityComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetails = useCallback(async () => {
    if (!postId) return;
    try {
      setLoading(true);
      setError(null);
      
      const [postRes, commentsRes] = await Promise.all([
        getPostById(postId),
        getCommentsForPost(postId)
      ]);

      if (postRes.success) {
        setPost(postRes.data);
      }
      if (commentsRes.success) {
        setComments(commentsRes.data);
      }
    } catch (err: unknown) {
      const error = err as any;
      setError(error.response?.data?.message || error.message || 'Failed to fetch post details');
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const createComment = async (data: CreateCommentDto) => {
    if (!postId) return false;
    try {
      const res = await createCommentApi(postId, data);
      if (res.success) {
        setComments(prev => [res.data, ...prev]);
        if (post) {
          setPost({
            ...post,
            _count: { ...post._count, comments: post._count.comments + 1 }
          });
        }
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to create comment", err);
      return false;
    }
  };

  const likePost = async () => {
    if (!postId || !post) return;
    try {
      const isLiked = post.likes && post.likes.length > 0;
      setPost({
        ...post,
        likes: isLiked ? [] : [{ id: 'fake-id' }],
        _count: {
          ...post._count,
          likes: isLiked ? Math.max(0, post._count.likes - 1) : post._count.likes + 1
        }
      });
      await toggleLikePost(postId);
    } catch (err) {
      console.error("Failed to toggle like", err);
    }
  };

  const likeComment = async (commentId: string) => {
    try {
      setComments(prev => prev.map(c => {
        if (c.id === commentId) {
          const isLiked = c.likes && c.likes.length > 0;
          return {
            ...c,
            likes: isLiked ? [] : [{ id: 'fake-id' }],
            _count: {
              ...c._count,
              likes: isLiked ? Math.max(0, c._count.likes - 1) : c._count.likes + 1
            }
          };
        }
        return c;
      }));
      await toggleLikeComment(commentId);
    } catch (err) {
      console.error("Failed to like comment", err);
    }
  };

  return { post, comments, loading, error, refetch: fetchDetails, createComment, likePost, likeComment };
};
