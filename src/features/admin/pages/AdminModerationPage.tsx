import React, { useEffect, useState } from "react";
import { AdminPageShell, AdminCard, Badge, AdminActionButton, AdminConfirmModal } from "../components/AdminUI";
import { deleteCommunityComment, deleteCommunityPost } from "../api/adminApi";
import { getPosts, getCommentsForPost } from "../../Community/api/community.api";
import type { ICommunityPost, ICommunityComment } from "../../Community/types/community.types";

const AdminModerationSkeleton: React.FC = () => (
  <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
    <AdminCard className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="h-6 w-40 rounded bg-slate-200 animate-pulse" />
        <div className="h-6 w-20 rounded-full bg-slate-200 animate-pulse" />
      </div>
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="border border-slate-200 rounded-xl p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="h-4 w-28 rounded bg-slate-200 animate-pulse" />
                <div className="mt-2 h-3 w-full max-w-md rounded bg-slate-200 animate-pulse" />
                <div className="mt-2 h-3 w-5/6 rounded bg-slate-200 animate-pulse" />
                <div className="mt-3 flex gap-2">
                  <div className="h-5 w-16 rounded-full bg-slate-200 animate-pulse" />
                  <div className="h-5 w-14 rounded-full bg-slate-200 animate-pulse" />
                </div>
              </div>
              <div className="h-8 w-20 rounded-lg bg-slate-200 animate-pulse" />
            </div>
            <div className="mt-3 h-4 w-28 rounded bg-slate-200 animate-pulse" />
          </div>
        ))}
      </div>
    </AdminCard>

    <AdminCard className="p-6">
      <div className="h-6 w-56 rounded bg-slate-200 animate-pulse" />
      <div className="mt-2 h-4 w-72 rounded bg-slate-200 animate-pulse" />
      <div className="mt-4 space-y-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="h-4 w-24 rounded bg-slate-200 animate-pulse" />
              <div className="mt-2 h-3 w-full max-w-sm rounded bg-slate-200 animate-pulse" />
            </div>
            <div className="h-8 w-20 rounded-lg bg-slate-200 animate-pulse" />
          </div>
        ))}
      </div>
    </AdminCard>
  </div>
);

const AdminModerationPage: React.FC = () => {
  const [posts, setPosts] = useState<ICommunityPost[]>([]);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [selectedPostComments, setSelectedPostComments] = useState<ICommunityComment[]>([]);
  const [confirmDeletePost, setConfirmDeletePost] = useState<{ id: string; name: string } | null>(null);
  const [confirmDeleteComment, setConfirmDeleteComment] = useState<{ id: string; name: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getPosts({ skip: 0, take: 12 });
      if (res.success) setPosts(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load moderation data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const loadComments = async (postId: string) => {
    setSelectedPostId(postId);
    const res = await getCommentsForPost(postId, { skip: 0, take: 20 });
    if (res.success) setSelectedPostComments(res.data);
  };

  const removePost = async (id: string) => {
    await deleteCommunityPost(id);
    setPosts((prev) => prev.filter((post) => post.id !== id));

    // If deleted post is currently selected, clear stale comments immediately.
    if (selectedPostId === id) {
      setSelectedPostId(null);
      setSelectedPostComments([]);
    }
  };

  const removeComment = async (id: string) => {
    await deleteCommunityComment(id);
    setSelectedPostComments((prev) => prev.filter((comment) => comment.id !== id));
  };

  return (
    <AdminPageShell title="Moderation" subtitle="Remove abusive posts and comments from the community feed">
      {loading && <AdminModerationSkeleton />}
      {error && !loading && <AdminCard className="p-4 text-rose-600">{error}</AdminCard>}

      {!loading && !error && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <AdminCard className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Recent Posts</h2>
              <Badge tone="indigo">{posts.length} items</Badge>
            </div>
            <div className="space-y-3 max-h-175 overflow-auto pr-1">
              {posts.map((post) => (
                <div key={post.id} className="border border-slate-200 rounded-xl p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-slate-900">{post.user.name}</div>
                      <div className="text-xs text-slate-500 mt-1">{post.content}</div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {post.category && <Badge tone="green">{post.category}</Badge>}
                        {post.tags?.slice(0, 3).map((tag) => (
                          <Badge key={tag} tone="gray">#{tag}</Badge>
                        ))}
                      </div>
                    </div>
                    <AdminActionButton onClick={() => setConfirmDeletePost({ id: post.id, name: post.user.name })} variant="danger">Delete</AdminActionButton>
                  </div>
                  <button onClick={() => loadComments(post.id)} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-800 hover:underline transition-colors">
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14" />
                      <path d="M13 5l7 7-7 7" />
                    </svg>
                    View comments
                  </button>
                </div>
              ))}
            </div>
          </AdminCard>

          <div className="space-y-6">
            <AdminCard className="p-6">
              <h2 className="text-lg font-bold text-slate-900">Comments for selected post</h2>
              <p className="mt-1 text-sm text-slate-500">Click a post on the left to load its comments.</p>
              <div className="mt-4 space-y-3 max-h-80 overflow-auto pr-1">
                {selectedPostComments.map((comment) => (
                  <div key={comment.id} className="border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-slate-900">{comment.user.name}</div>
                      <div className="text-xs text-slate-500 mt-1">{comment.content}</div>
                    </div>
                    <AdminActionButton onClick={() => setConfirmDeleteComment({ id: comment.id, name: comment.user.name })} variant="danger">Delete</AdminActionButton>
                  </div>
                ))}
                {!selectedPostComments.length && (
                  <div className="text-sm text-slate-500">No comments loaded yet.</div>
                )}
              </div>
            </AdminCard>
          </div>
        </div>
      )}

      <AdminConfirmModal
        isOpen={!!confirmDeletePost}
        title="Delete Community Post"
        message={confirmDeletePost ? `Are you sure you want to delete the post by ${confirmDeletePost.name}? This will also remove related comments and media.` : ""}
        confirmLabel="Delete Post"
        tone="danger"
        onConfirm={async () => {
          if (!confirmDeletePost) return;
          await removePost(confirmDeletePost.id);
          setConfirmDeletePost(null);
        }}
        onCancel={() => setConfirmDeletePost(null)}
      />

      <AdminConfirmModal
        isOpen={!!confirmDeleteComment}
        title="Delete Comment"
        message={confirmDeleteComment ? `Are you sure you want to delete the comment by ${confirmDeleteComment.name}?` : ""}
        confirmLabel="Delete Comment"
        tone="danger"
        onConfirm={async () => {
          if (!confirmDeleteComment) return;
          await removeComment(confirmDeleteComment.id);
          setConfirmDeleteComment(null);
        }}
        onCancel={() => setConfirmDeleteComment(null)}
      />
    </AdminPageShell>
  );
};

export default AdminModerationPage;
