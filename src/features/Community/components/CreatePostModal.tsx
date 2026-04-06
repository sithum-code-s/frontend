import React, { useMemo, useState } from 'react';
import type { CreatePostDto } from '../dtos/community.dtos';
import { uploadCommunityImageToStorage } from '../utils/community-image-upload';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreatePostDto) => Promise<boolean>;
}

const CreatePostModal: React.FC<CreatePostModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [content, setContent] = useState('');
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const mediaPreview = useMemo(() => mediaUrls, [mediaUrls]);

  if (!isOpen) return null;

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const selectedFiles = Array.from(files).slice(0, 6 - mediaUrls.length);
    if (selectedFiles.length === 0) return;

    setUploading(true);
    setUploadError(null);

    try {
      const uploadedUrls: string[] = [];
      for (const file of selectedFiles) {
        const url = await uploadCommunityImageToStorage(file, 'community-post');
        uploadedUrls.push(url);
      }

      setMediaUrls((prev) => [...prev, ...uploadedUrls]);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Failed to upload image.');
    } finally {
      setUploading(false);
    }
  };

  const removeMedia = (index: number) => {
    setMediaUrls((prev) => prev.filter((_, itemIndex) => itemIndex !== index));
  };

  const resetForm = () => {
    setContent('');
    setMediaUrls([]);
    setUploadError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || uploading) return;

    setLoading(true);
    const success = await onSubmit({
      content,
      mediaUrls: mediaUrls.length > 0 ? mediaUrls : undefined,
    });
    setLoading(false);
    
    if (success) {
      resetForm();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-[#0e2a47] text-white">
          <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif" }} className="text-xl font-bold">
            Create a Post
          </h2>
          <button onClick={onClose} className="text-white/70 hover:text-white transition-colors" disabled={loading}>
            <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your travel experiences, questions, or deals..."
            className="w-full h-32 p-4 text-[#0e2a47] bg-[#fdf6e9]/50 rounded-xl border border-[#e2dfd7] focus:outline-none focus:ring-2 focus:ring-[#2dd4af]/50 focus:border-[#2dd4af] resize-none text-sm placeholder:text-[#8b919d]"
            disabled={loading}
          />

          <div className="mt-4 space-y-3">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-[#0e2a47] bg-[#f0fdf9] border border-[#2dd4af]/20 cursor-pointer hover:bg-[#e4fbf5] transition-all">
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              Add photos
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                multiple
                className="hidden"
                disabled={loading || uploading || mediaUrls.length >= 6}
                onChange={(e) => {
                  void handleFilesSelected(e.target.files);
                  e.currentTarget.value = '';
                }}
              />
            </label>

            {uploadError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {uploadError}
              </div>
            )}

            {mediaPreview.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {mediaPreview.map((url, index) => (
                  <div key={`${url}-${index}`} className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-square">
                    <img
                      src={url}
                      alt={`Selected media ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeMedia(index)}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center text-xs hover:bg-black/80 transition-colors"
                      disabled={loading || uploading}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
            {uploading && (
              <p className="text-xs font-semibold text-[#0e2a47]">Uploading images...</p>
            )}
          </div>
          
          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl text-[13px] font-bold text-[#0e2a47] hover:bg-black/5 transition-colors"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!content.trim() || loading}
              className="px-5 py-2 bg-[#2dd4af] hover:bg-[#25b898] text-[#0e2a47] rounded-xl font-bold text-[13px] shadow-lg transition-all shadow-[#2dd4af]/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? 'Posting...' : 'Post'}
              {!loading && (
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                </svg>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePostModal;
