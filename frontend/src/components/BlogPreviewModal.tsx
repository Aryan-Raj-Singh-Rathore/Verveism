import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, Calendar, User, Heart, MessageSquare, Eye } from 'lucide-react';
import { BlogSummary } from '../services/api';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { getImageUrl } from '../utils/imageUtils';

interface BlogPreviewModalProps {
  blog: BlogSummary | null;
  isOpen: boolean;
  onClose: () => void;
  navigate: (path: string) => void;
}

const BlogPreviewModal: React.FC<BlogPreviewModalProps> = ({ blog, isOpen, onClose }) => {
  if (!blog) return null;

  const handleViewFullDetails = () => {
    window.open(`http://localhost:3001/blog/${blog.id}`, '_blank');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 50 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="w-full max-w-4xl max-h-[90vh] overflow-hidden pointer-events-auto relative bg-white rounded-3xl shadow-2xl"
            >
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/90 hover:bg-white transition-all shadow-lg z-10 group"
              >
                <X className="h-6 w-6 text-gray-600 group-hover:text-gray-900 transition-colors" />
              </button>

              {/* Scrollable Content */}
              <div className="overflow-y-auto max-h-[90vh] custom-scrollbar">
                {/* Hero Image */}
                <div className="relative h-64 md:h-80 overflow-hidden">
                  <img
                    src={getImageUrl(blog.coverImageUrl)}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = 'https://via.placeholder.com/800x400?text=Image+Not+Available';
                    }}
                    alt={blog.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                  
                  {/* Category Badge */}
                  <div className="absolute top-4 left-4">
                    <span className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm font-semibold rounded-full shadow-lg">
                      {blog.category}
                    </span>
                  </div>

                  {/* Title Overlay */}
                  <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                    <motion.h2
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="text-3xl md:text-4xl font-bold text-white mb-2"
                    >
                      {blog.title}
                    </motion.h2>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 md:p-8">
                  {/* Meta Information */}
                  <div className="flex flex-wrap items-center gap-4 mb-6 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full flex items-center justify-center text-white font-semibold">
                        {blog.authorName.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium">{blog.authorName}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>{formatDistanceToNow(new Date(blog.createdAt), { addSuffix: true })}</span>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-6 mb-6 pb-6 border-b border-gray-200">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Eye className="h-5 w-5 text-blue-500" />
                      <span className="font-medium">{blog.views}</span>
                      <span className="text-sm">views</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Heart className="h-5 w-5 text-pink-500" />
                      <span className="font-medium">{blog.likesCount}</span>
                      <span className="text-sm">likes</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <MessageSquare className="h-5 w-5 text-purple-500" />
                      <span className="font-medium">{blog.commentsCount}</span>
                      <span className="text-sm">comments</span>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="mb-8">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Summary</h3>
                    <p className="text-gray-700 leading-relaxed text-lg">
                      {blog.summary}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-4">
                    <motion.button
                      onClick={handleViewFullDetails}
                      className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-4 rounded-xl font-semibold shadow-lg shadow-blue-500/50 hover:shadow-xl transition-all"
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <ExternalLink className="h-5 w-5" />
                      View Full Details
                    </motion.button>
                    <motion.button
                      onClick={onClose}
                      className="flex-1 bg-gray-100 text-gray-700 px-6 py-4 rounded-xl font-semibold hover:bg-gray-200 transition-all"
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Close
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default BlogPreviewModal;
