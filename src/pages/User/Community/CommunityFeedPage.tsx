import React, { useState } from 'react';
import { useCommunityPosts } from '../../../features/Community/hooks/useCommunityPosts';
import CreatePostModal from '../../../features/Community/components/CreatePostModal';
import PostItem from '../../../features/Community/components/PostItem';
import type { ICommunityPost } from '../../../features/Community/types/community.types';
import Pagination from '../../../components/Pagination';
import { UserCommunityFeedSkeleton } from '../../../components/UserUI';

const POSTS_PER_PAGE = 5;

const CommunityFeedPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  
  const { posts, total, loading, createPost, toggleLike, deletePost } = useCommunityPosts(currentPage, POSTS_PER_PAGE);

  // Can now filter by category in the future
  const displayPosts = posts;

  return (
    <div className="min-h-screen bg-[#fdf6e9] pt-0 animate-in fade-in duration-500 font-sans">
      {/* Hero Section */}
      <div className="relative pt-16 pb-6 md:pt-24 md:pb-8 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/images/hero4.png"
            alt="Explore travel deals"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-r from-[#0e2a47]/90 via-[#0e2a47]/65 to-[#0e2a47]/35" />
        </div>

        <div className="max-w-6xl mx-auto px-6 relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="font-['Playfair_Display',Georgia,serif] text-[1.8rem] md:text-[2.6rem] font-light text-white/90 mb-3 tracking-wide">
              Community <em className="text-[#2dd4af] font-['Cormorant_Garamond',Georgia,serif] italic font-semibold">Hub</em>
            </h1>
            <p className="text-sm md:text-base text-white/80 font-light">
              Connect, share, and discover with fellow travelers around the globe
            </p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#2dd4af] hover:bg-[#25b898] text-[#0e2a47] font-semibold text-[13px] rounded-full shadow-lg transition-all shadow-[#2dd4af]/20 hover:-translate-y-0.5 shrink-0"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9"></path>
              <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
            </svg>
            Write a post
          </button>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Posts List or Loading State */}
        {loading && !displayPosts.length ? (
          <UserCommunityFeedSkeleton count={3} />
        ) : displayPosts.length > 0 ? (
          <>
            <div className="space-y-4">
              {displayPosts.map((post: ICommunityPost) => (
                <PostItem key={post.id} post={post} onToggleLike={toggleLike} onDeletePost={deletePost} />
              ))}
            </div>

            <Pagination
              currentPage={currentPage}
              totalItems={total}
              itemsPerPage={POSTS_PER_PAGE}
              onPageChange={setCurrentPage}
              loading={loading}
            />
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-[#8b919d] font-medium">No posts yet. Be the first to share!</p>
          </div>
        )}
      </div>

      {/* Create Post Modal */}
      <CreatePostModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSubmit={createPost} />
    </div>
  );
};

export default CommunityFeedPage;
