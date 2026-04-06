import React, { useState, useEffect } from 'react';
import type { ICommunityPost, ICommunityComment } from '../types/community.types';
import { getCommentsForPost, createComment as createCommentApi, toggleLikeComment, deleteComment as deleteCommentApi, updatePost as updatePostApi, updateComment as updateCommentApi } from '../api/community.api';
import { useAuth } from '../../../context/useAuth';
import { formatLocalDate } from '../../../lib/date-utils';
import { uploadCommunityImageToStorage } from '../utils/community-image-upload';
import { PostMediaGallery } from './PostMediaGallery';
import { UserConfirmModal } from '../../../components/UserUI';

// Simple timeAgo formatter
const formatTimeAgo = (dateStr: string) => {
  const date = new Date(dateStr);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) return `Just now`;
  
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d ago`;
  
  return formatLocalDate(dateStr);
};

const formatCategoryLabel = (category: string) =>
  category
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const formatTagLabel = (tag: string) =>
  tag
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const getCategoryBadgeClasses = (category: string) => {
  switch (category) {
    case "DIVING":
      return "border-sky-300/40 bg-linear-to-r from-sky-100 to-cyan-100 text-sky-800";
    case "FOOD":
      return "border-amber-300/40 bg-linear-to-r from-amber-100 to-orange-100 text-amber-800";
    case "ROMANTIC":
      return "border-rose-300/40 bg-linear-to-r from-rose-100 to-pink-100 text-rose-800";
    case "ADVENTURE":
      return "border-orange-300/40 bg-linear-to-r from-orange-100 to-yellow-100 text-orange-800";
    case "LUXURY":
      return "border-violet-300/40 bg-linear-to-r from-violet-100 to-purple-100 text-violet-800";
    case "BUDGET":
      return "border-emerald-300/40 bg-linear-to-r from-emerald-100 to-lime-100 text-emerald-800";
    case "FAMILY":
      return "border-blue-300/40 bg-linear-to-r from-blue-100 to-indigo-100 text-blue-800";
    case "WILDLIFE":
      return "border-green-300/40 bg-linear-to-r from-green-100 to-teal-100 text-green-800";
    case "CULTURE":
      return "border-fuchsia-300/40 bg-linear-to-r from-fuchsia-100 to-pink-100 text-fuchsia-800";
    default:
      return "border-[#2dd4af]/25 bg-linear-to-r from-[#2dd4af]/20 to-[#7cebd2]/20 text-[#0f766e]";
  }
};

interface PostItemProps {
  post: ICommunityPost;
  onToggleLike: (id: string) => void;
  onDeletePost?: (id: string) => void;
}

const PostItem: React.FC<PostItemProps> = ({ post: initialPost, onToggleLike, onDeletePost }) => {
  const { user } = useAuth();
  const [post, setPost] = useState(initialPost);
  const [isExpanded, setIsExpanded] = useState(false);
  const [comments, setComments] = useState<ICommunityComment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [commentMediaUrls, setCommentMediaUrls] = useState<string[]>([]);
  const [commentMediaLoading, setCommentMediaLoading] = useState(false);
  const [commentMediaError, setCommentMediaError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Edit modal states
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editPostContent, setEditPostContent] = useState('');
  const [editPostMedia, setEditPostMedia] = useState<string[]>([]);
  const [editPostLoading, setEditPostLoading] = useState(false);
  
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editCommentContent, setEditCommentContent] = useState('');
  const [editCommentMedia, setEditCommentMedia] = useState<string[]>([]);
  const [editCommentLoading, setEditCommentLoading] = useState(false);
  const [deletePrompt, setDeletePrompt] = useState<{
    type: 'post' | 'comment';
    id: string;
    title: string;
    message: string;
  } | null>(null);
  const [deletePromptBusy, setDeletePromptBusy] = useState(false);

  // Sync prop changes (like toggling likes from parent) to local state, 
  // but be careful not to overwrite the local comments count if it updated
  useEffect(() => {
    setPost((prev: ICommunityPost) => ({
      ...initialPost,
      _count: {
        ...initialPost._count,
        comments: prev._count.comments > initialPost._count.comments ? prev._count.comments : initialPost._count.comments
      }
    }));
  }, [initialPost]);

  const handleExpand = async () => {
    setIsExpanded(!isExpanded);
    if (!isExpanded && comments.length === 0) {
      setLoadingComments(true);
      try {
        const res = await getCommentsForPost(post.id);
        if (res.success) {
          setComments(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingComments(false);
      }
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || commentMediaLoading) return;
    
    setIsSubmitting(true);
    try {
      const res = await createCommentApi(post.id, {
        content: newComment,
        mediaUrls: commentMediaUrls.length > 0 ? commentMediaUrls : undefined,
      });
      if (res.success) {
        setComments((prev: ICommunityComment[]) => [res.data, ...prev]);
        setNewComment('');
        setCommentMediaUrls([]);
        setCommentMediaError(null);
        setPost((prev: ICommunityPost) => ({
          ...prev,
          _count: {
            ...prev._count,
            comments: prev._count.comments + 1
          }
        }));
      }
    } catch (err) {
      console.error(err);
    }
    setIsSubmitting(false);
  };

  const handleCommentMediaSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const selectedFiles = Array.from(files).slice(0, 4 - commentMediaUrls.length);
    if (selectedFiles.length === 0) return;

    setCommentMediaLoading(true);
    setCommentMediaError(null);

    try {
      const uploadedUrls: string[] = [];
      for (const file of selectedFiles) {
        const url = await uploadCommunityImageToStorage(file, 'community-comment');
        uploadedUrls.push(url);
      }

      setCommentMediaUrls((prev) => [...prev, ...uploadedUrls]);
    } catch (error) {
      setCommentMediaError(error instanceof Error ? error.message : 'Failed to upload image.');
    } finally {
      setCommentMediaLoading(false);
    }
  };

  const removeCommentMedia = (index: number) => {
    setCommentMediaUrls((prev) => prev.filter((_, itemIndex) => itemIndex !== index));
  };

  const likeComment = async (commentId: string) => {
    try {
      setComments((prev: ICommunityComment[]) => prev.map((c: ICommunityComment) => {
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
      console.error(err);
    }
  };

  const handleDeletePost = async () => {
    setDeletePrompt({
      type: 'post',
      id: post.id,
      title: 'Delete Post',
      message: 'Are you sure you want to delete this post? This will also remove related comments and media.',
    });
  };

  const handleDeleteComment = async (commentId: string) => {
    setDeletePrompt({
      type: 'comment',
      id: commentId,
      title: 'Delete Comment',
      message: 'Are you sure you want to delete this reply?',
    });
  };

  const confirmDelete = async () => {
    if (!deletePrompt) return;

    setDeletePromptBusy(true);
    try {
      if (deletePrompt.type === 'post') {
        if (onDeletePost) {
          await onDeletePost(deletePrompt.id);
        }
      } else {
        const res = await deleteCommentApi(deletePrompt.id);
        if (res.success) {
          setComments((prev: ICommunityComment[]) => prev.filter((c: ICommunityComment) => c.id !== deletePrompt.id));
          setPost((prev: ICommunityPost) => ({
            ...prev,
            _count: {
              ...prev._count,
              comments: Math.max(0, prev._count.comments - 1)
            }
          }));
        }
      }
    } catch (err) {
      console.error(`Failed to delete ${deletePrompt.type}`, err);
    } finally {
      setDeletePromptBusy(false);
      setDeletePrompt(null);
    }
  };

  const startEditPost = () => {
    setEditPostContent(post.content);
    setEditPostMedia(post.media?.map((m) => m.url) || []);
    setEditingPostId(post.id);
  };

  const handleSaveEditPost = async () => {
    if (!editPostContent.trim()) return;
    setEditPostLoading(true);
    try {
      const res = await updatePostApi(post.id, {
        content: editPostContent,
        mediaUrls: editPostMedia.length > 0 ? editPostMedia : []
      });
      if (res.success) {
        setPost(res.data);
        setEditingPostId(null);
      }
    } catch (err) {
      console.error("Failed to update post", err);
    }
    setEditPostLoading(false);
  };

  const handleCancelEditPost = () => {
    setEditingPostId(null);
    setEditPostContent('');
    setEditPostMedia([]);
  };

  const addMediaToEditPost = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const selectedFiles = Array.from(files).slice(0, 6 - editPostMedia.length);
    setEditPostLoading(true);
    try {
      for (const file of selectedFiles) {
        const url = await uploadCommunityImageToStorage(file, 'community-post');
        setEditPostMedia((prev) => [...prev, url]);
      }
    } catch (error) {
      console.error("Failed to upload image", error);
    }
    setEditPostLoading(false);
  };

  const removeEditPostMedia = (index: number) => {
    setEditPostMedia((prev) => prev.filter((_, i) => i !== index));
  };

  const startEditComment = (comment: ICommunityComment) => {
    setEditCommentContent(comment.content);
    setEditCommentMedia(comment.media?.map((m) => m.url) || []);
    setEditingCommentId(comment.id);
  };

  const handleSaveEditComment = async () => {
    if (!editCommentContent.trim() || !editingCommentId) return;
    setEditCommentLoading(true);
    try {
      const res = await updateCommentApi(editingCommentId, {
        content: editCommentContent,
        mediaUrls: editCommentMedia.length > 0 ? editCommentMedia : []
      });
      if (res.success) {
        setComments((prev) =>
          prev.map((c) => (c.id === editingCommentId ? res.data : c))
        );
        setEditingCommentId(null);
      }
    } catch (err) {
      console.error("Failed to update comment", err);
    }
    setEditCommentLoading(false);
  };

  const handleCancelEditComment = () => {
    setEditingCommentId(null);
    setEditCommentContent('');
    setEditCommentMedia([]);
  };

  const addMediaToEditComment = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const selectedFiles = Array.from(files).slice(0, 4 - editCommentMedia.length);
    setEditCommentLoading(true);
    try {
      for (const file of selectedFiles) {
        const url = await uploadCommunityImageToStorage(file, 'community-comment');
        setEditCommentMedia((prev) => [...prev, url]);
      }
    } catch (error) {
      console.error("Failed to upload image", error);
    }
    setEditCommentLoading(false);
  };

  const removeEditCommentMedia = (index: number) => {
    setEditCommentMedia((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="flex flex-col bg-white rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-black/5 overflow-hidden w-full group transition-all duration-300">
      <UserConfirmModal
        isOpen={!!deletePrompt}
        title={deletePrompt?.title || ''}
        message={deletePrompt?.message || ''}
        confirmLabel={deletePrompt?.type === 'post' ? 'Delete Post' : 'Delete Comment'}
        cancelLabel="Cancel"
        busy={deletePromptBusy}
        tone="danger"
        onConfirm={confirmDelete}
        onCancel={() => {
          if (!deletePromptBusy) setDeletePrompt(null);
        }}
      />
      <div className="p-4 md:p-5">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-linear-to-br from-[#ffd9d9] to-[#ffb3b3] flex items-center justify-center text-[#ff4c4c] font-bold text-lg shrink-0 uppercase">
              {post.user.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center justify-start gap-2 mb-1">
                <span style={{ fontFamily: "'Playfair Display', Georgia, serif" }} className="text-lg md:text-xl font-extrabold text-[#0e2a47] leading-tight group-hover:text-[#2dd4af] transition-colors duration-300">
                  {post.user.name}
                </span>
                <span className="text-[12px] text-slate-500 font-medium flex items-center gap-1">• {formatTimeAgo(post.createdAt)}</span>
              </div>
              <span className="inline-flex px-2 py-1 rounded-lg border text-[10px] font-bold items-center gap-1 border-[#2dd4af]/20 bg-[#2dd4af]/10 text-[#2dd4af]">
                <svg viewBox="0 0 24 24" className="w-3 h-3 text-[#2dd4af]" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                COMMUNITY POST
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {user?.id === post.userId && (
              <>
                <button 
                  onClick={startEditPost}
                  className="text-[#8b919d] hover:text-[#2dd4af] transition-colors p-1.5 rounded-full hover:bg-[#2dd4af]/5"
                  title="Edit post"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
                <button 
                  onClick={handleDeletePost}
                  className="text-[#8b919d] hover:text-[#ff4c4c] transition-colors p-1.5 rounded-full hover:bg-[#ff4c4c]/5"
                  title="Delete post"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </>
            )}
            <button className="text-[#8b919d] hover:text-[#0e2a47] transition-colors p-1">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="1"></circle>
                <circle cx="19" cy="12" r="1"></circle>
                <circle cx="5" cy="12" r="1"></circle>
              </svg>
            </button>
          </div>
        </div>

        <div onClick={handleExpand} className="cursor-pointer">
          {(post.category || (post.tags && post.tags.length > 0)) && (
            <div className="mb-3">
              <div className="inline-flex items-center gap-1 rounded-full bg-[#0e2a47]/6 text-[#0e2a47]/70 px-2 py-0.5 text-[10px] font-semibold tracking-wide mb-2">
                <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3l2.6 5.4L20 9.2l-4 3.8.9 5.5L12 16l-4.9 2.5.9-5.5-4-3.8 5.4-.8L12 3z"></path>
                </svg>
                AI Picks
              </div>

              <div className="flex flex-wrap items-center gap-2">
              {post.category && (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide border ${getCategoryBadgeClasses(post.category)}`}
                  title="AI-detected category"
                >
                  <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7"></path>
                    <path d="M12 3l2.5 5 5.5.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.5-.8L12 3z"></path>
                  </svg>
                  {formatCategoryLabel(post.category)}
                </span>
              )}

              {post.tags?.slice(0, 5).map((tag: string) => (
                <span
                  key={tag}
                  className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-semibold border border-[#0e2a47]/10 bg-white text-[#0e2a47]/80 shadow-[0_1px_0_rgba(14,42,71,0.05)]"
                  title="AI-suggested tag"
                >
                  #{formatTagLabel(tag)}
                </span>
              ))}
              </div>
            </div>
          )}

          <p className="text-[12px] md:text-[13px] text-slate-600 mb-4 mt-1.5 whitespace-pre-line leading-relaxed hover:text-[#0e2a47] transition-colors">
            {post.content}
          </p>

          <PostMediaGallery media={post.media} />
        </div>

        {/* Edit Post Modal */}
        {editingPostId === post.id && (
          <div className="bg-[#f9f7f2] border-t border-[#e2dfd7] p-4 md:p-5 animate-in slide-in-from-top-2 fade-in duration-200">
            <h3 className="text-[#0e2a47] font-bold mb-3 text-sm">Edit Post</h3>
            <textarea
              value={editPostContent}
              onChange={(e) => setEditPostContent(e.target.value)}
              className="w-full h-24 p-3 text-[#0e2a47] bg-white rounded-xl border border-[#e2dfd7] focus:outline-none focus:ring-2 focus:ring-[#2dd4af]/50 focus:border-[#2dd4af] resize-none text-sm placeholder:text-[#8b919d] mb-3"
              placeholder="Edit your post..."
            />

            {editPostMedia.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mb-3">
                {editPostMedia.map((url, index) => (
                  <div key={`${url}-${index}`} className="relative aspect-square rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                    <img src={url} alt={`Edit post media ${index + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeEditPostMedia(index)}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white text-xs flex items-center justify-center hover:bg-black/80"
                      disabled={editPostLoading}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            {editPostMedia.length < 6 && (
              <label className="inline-flex items-center gap-2 w-fit px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0e2a47] bg-[#f0fdf9] border border-[#2dd4af]/20 cursor-pointer hover:bg-[#e4fbf5] transition-all mb-3">
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
                Add images
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                  multiple
                  className="hidden"
                  disabled={editPostLoading}
                  onChange={(e) => void addMediaToEditPost(e.target.files)}
                />
              </label>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={handleCancelEditPost}
                disabled={editPostLoading}
                className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-[#0e2a47] rounded-lg font-bold text-[12px] transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEditPost}
                disabled={!editPostContent.trim() || editPostLoading}
                className="px-4 py-1.5 bg-[#2dd4af] hover:bg-[#25b898] text-[#0e2a47] rounded-lg font-bold text-[12px] shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {editPostLoading ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center gap-6 pt-4 border-t border-slate-100 mt-auto">
          <button 
            onClick={() => onToggleLike(post.id)}
            className={`flex items-center gap-2 cursor-pointer transition-colors group/btn ${post.likes && post.likes.length > 0 ? 'text-[#ff4c4c]' : 'text-[#8b919d] hover:text-[#ff4c4c]'}`}
          >
            <svg 
              viewBox="0 0 24 24" 
              className={`w-5 h-5 group-hover/btn:fill-[#ff4c4c]/10 transition-colors ${post.likes && post.likes.length > 0 ? 'fill-[#ff4c4c]' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
            <span className="text-sm font-semibold">{post._count?.likes > 0 ? post._count.likes : 'Like'}</span>
          </button>

          <button 
            onClick={handleExpand}
            className={`flex items-center gap-2 cursor-pointer transition-colors group/btn ${isExpanded ? 'text-[#2dd4af]' : 'text-[#8b919d] hover:text-[#2dd4af]'}`}
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 group-hover/btn:fill-[#2dd4af]/10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            <span className="text-sm font-semibold">{post._count?.comments > 0 ? post._count.comments : 'Comment'}</span>
          </button>
        </div>
      </div>

      {/* Expandable Comments Section */}
      {isExpanded && (
        <div className="bg-[#fdf6e9]/40 border-t border-black/5 p-4 md:p-5 animate-in slide-in-from-top-4 fade-in duration-300">
          {/* New Comment Input */}
          <form onSubmit={handleCommentSubmit} className="flex gap-3 mb-6">
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold text-xs shrink-0 self-start mt-1">
              ME
            </div>
            <div className="flex-1 flex flex-col gap-2">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a reply..."
                className="w-full min-h-15 p-3 text-[#0e2a47] bg-white rounded-xl border border-[#e2dfd7] focus:outline-none focus:ring-2 focus:ring-[#2dd4af]/50 focus:border-[#2dd4af] resize-none text-[13px] shadow-inner placeholder:text-[#8b919d]"
                disabled={isSubmitting}
              />

              <div className="flex flex-col gap-3">
                <label className="inline-flex items-center gap-2 w-fit px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0e2a47] bg-[#f0fdf9] border border-[#2dd4af]/20 cursor-pointer hover:bg-[#e4fbf5] transition-all">
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                  Add image
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    multiple
                    className="hidden"
                    disabled={isSubmitting || commentMediaLoading || commentMediaUrls.length >= 4}
                    onChange={(e) => {
                      void handleCommentMediaSelect(e.target.files);
                      e.currentTarget.value = '';
                    }}
                  />
                </label>

                {commentMediaError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                    {commentMediaError}
                  </div>
                )}

                {commentMediaUrls.length > 0 && (
                  <div className="grid grid-cols-2 gap-2">
                    {commentMediaUrls.map((url, index) => (
                      <div key={`${url}-${index}`} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                        <img src={url} alt={`Comment media ${index + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeCommentMedia(index)}
                          className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 text-white text-xs flex items-center justify-center hover:bg-black/80"
                          disabled={isSubmitting || commentMediaLoading}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {commentMediaLoading && (
                  <p className="text-[11px] font-semibold text-[#0e2a47]">Uploading image...</p>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!newComment.trim() || isSubmitting || commentMediaLoading}
                  className="px-4 py-1.5 bg-[#2dd4af] hover:bg-[#25b898] text-[#0e2a47] rounded-lg font-bold text-[12px] shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Posting...' : 'Reply'}
                </button>
              </div>
            </div>
          </form>

          {/* Comments List */}
          <div className="flex flex-col gap-4 max-h-100 overflow-y-auto pr-2 custom-scrollbar">
            {loadingComments ? (
              <div className="flex justify-center p-4">
                <div className="w-5 h-5 rounded-full border-2 border-[#2dd4af] border-t-transparent animate-spin"></div>
              </div>
            ) : comments.length === 0 ? (
              <div className="text-center text-slate-500 text-[13px] py-4">
                No replies yet. Be the first to join the conversation!
              </div>
            ) : (
              comments.map((comment: ICommunityComment) => (
                <div key={comment.id}>
                  {editingCommentId === comment.id ? (
                    <div className="bg-[#f9f7f2] rounded-xl border border-[#e2dfd7] p-4 animate-in slide-in-from-y-1 fade-in duration-200">
                      <h4 className="text-[#0e2a47] font-bold mb-2 text-xs">Edit Reply</h4>
                      <textarea
                        value={editCommentContent}
                        onChange={(e) => setEditCommentContent(e.target.value)}
                        className="w-full h-20 p-3 text-[#0e2a47] bg-white rounded-lg border border-[#e2dfd7] focus:outline-none focus:ring-2 focus:ring-[#2dd4af]/50 focus:border-[#2dd4af] resize-none text-[12px] placeholder:text-[#8b919d] mb-2"
                        placeholder="Edit your reply..."
                      />

                      {editCommentMedia.length > 0 && (
                        <div className="grid grid-cols-2 gap-2 mb-2">
                          {editCommentMedia.map((url, index) => (
                            <div key={`${url}-${index}`} className="relative aspect-square rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                              <img src={url} alt={`Edit comment media ${index + 1}`} className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() => removeEditCommentMedia(index)}
                                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white text-xs flex items-center justify-center hover:bg-black/80"
                                disabled={editCommentLoading}
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {editCommentMedia.length < 4 && (
                        <label className="inline-flex items-center gap-1 w-fit px-2 py-1 rounded text-xs font-semibold text-[#0e2a47] bg-[#f0fdf9] border border-[#2dd4af]/20 cursor-pointer hover:bg-[#e4fbf5] transition-all mb-2">
                          <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                            <circle cx="8.5" cy="8.5" r="1.5" />
                            <polyline points="21 15 16 10 5 21" />
                          </svg>
                          Image
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                            multiple
                            className="hidden"
                            disabled={editCommentLoading}
                            onChange={(e) => void addMediaToEditComment(e.target.files)}
                          />
                        </label>
                      )}

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={handleCancelEditComment}
                          disabled={editCommentLoading}
                          className="px-3 py-1 bg-slate-200 hover:bg-slate-300 text-[#0e2a47] rounded text-[10px] font-bold transition-all disabled:opacity-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveEditComment}
                          disabled={!editCommentContent.trim() || editCommentLoading}
                          className="px-3 py-1 bg-[#2dd4af] hover:bg-[#25b898] text-[#0e2a47] rounded text-[10px] font-bold transition-all disabled:opacity-50"
                        >
                          {editCommentLoading ? 'Saving...' : 'Save'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-black/5 p-4 flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-xs shrink-0 uppercase">
                        {comment.user.name.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-[#0e2a47] text-[13px]">{comment.user.name}</span>
                          <span className="text-[11px] text-slate-500 font-medium">• {formatTimeAgo(comment.createdAt)}</span>
                        </div>
                        <p className="text-[13px] text-slate-700 whitespace-pre-line leading-relaxed mb-2">
                          {comment.content}
                        </p>

                        <PostMediaGallery media={comment.media} />
                        
                        <div className="flex items-center gap-2 mt-2">
                          <button 
                            onClick={() => likeComment(comment.id)}
                            className={`flex items-center gap-1.5 text-sm font-semibold transition-colors group/btn ${comment.likes && comment.likes.length > 0 ? 'text-[#ff4c4c]' : 'text-[#8b919d] hover:text-[#ff4c4c]'}`}
                          >
                            <svg 
                              viewBox="0 0 24 24" 
                              className={`w-5 h-5 transition-colors ${comment.likes && comment.likes.length > 0 ? 'fill-[#ff4c4c]' : 'group-hover/btn:fill-[#ff4c4c]/10'}`} 
                              fill="none" 
                              stroke="currentColor" 
                              strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                            </svg>
                            {comment._count?.likes > 0 ? comment._count.likes : 'Like'}
                          </button>
                          {user?.id === comment.userId && (
                            <>
                              <button 
                                onClick={() => startEditComment(comment)}
                                className="text-[#8b919d] hover:text-[#2dd4af] transition-colors font-semibold text-sm px-2"
                              >
                                Edit
                              </button>
                              <button 
                                onClick={() => handleDeleteComment(comment.id)}
                                className="text-[#8b919d] hover:text-[#ff4c4c] transition-colors font-semibold text-sm px-2"
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="flex justify-center mt-3 pt-3 border-t border-[#e2dfd7]/50">
            <button 
              onClick={handleExpand}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/5 text-slate-600 hover:bg-black/10 hover:text-[#0e2a47] font-bold text-[11px] transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="18 15 12 9 6 15"></polyline>
              </svg>
              Hide Comments
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostItem;
