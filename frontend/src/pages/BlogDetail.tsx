import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { blogsAPI, commentsAPI, likesAPI, ratingsAPI, BlogDetails, Comment, CommentCreateRequest } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { format, formatDistanceToNow } from 'date-fns';
import { User, Calendar, Heart, MessageSquare, MapPin, Phone, Mail, DollarSign, Tag, ArrowLeft, Eye, ExternalLink, Send, Trash2, MessageCircle, Bookmark } from 'lucide-react';
import toast from 'react-hot-toast';
import { getImageUrl } from '../utils/imageUtils';
import ShareButton from '../components/ShareButton';
import StarRating from '../components/StarRating';
import InteractiveStarRating from '../components/InteractiveStarRating';

const BlogDetail: React.FC = () => {
  const { blogId } = useParams<{ blogId: string }>();
  const { user, isAuthenticated } = useAuth();
  const [blog, setBlog] = useState<BlogDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [showRedirectModal, setShowRedirectModal] = useState(false);
  const [userRating, setUserRating] = useState<number>(0);
  const [averageRating, setAverageRating] = useState<number>(0);
  const [ratingsCount, setRatingsCount] = useState<number>(0);

  useEffect(() => {
    if (blogId) {
      fetchBlog();
    }
  }, [blogId]); // fetchBlog is stable, no need to include it

  const fetchBlog = async () => {
    if (!blogId) return;
    
    try {
      const data = await blogsAPI.getBlogDetails(parseInt(blogId));
      setBlog(data);
      setLikesCount(data.likesCount);
      setAverageRating(data.averageRating || 0);
      setRatingsCount(data.ratingsCount || 0);
      
      // Check if blog is wishlisted and liked
      if (isAuthenticated) {
        try {
          // const wishlisted = await wishlistAPI.check(parseInt(blogId));
          const wishlisted = false; // Placeholder until wishlistAPI is implemented
          setIsWishlisted(wishlisted);
          
          // const liked = await likesAPI.check(parseInt(blogId));
          const liked = false; // Placeholder until likesAPI.check is implemented
          console.log('Initial like status:', liked);
          setIsLiked(liked);

          // Get user's rating
          const userRatingData = await ratingsAPI.getUserRating(parseInt(blogId));
          setUserRating(userRatingData?.stars || 0);
        } catch (error: any) {
          console.error('Failed to check wishlist/like/rating status:', error);
          console.error('Error response:', error.response?.data);
        }
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to load blog details. The blog may have been deleted.';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated || !blogId) {
      toast.error('Please login to like posts');
      return;
    }

    try {
      console.log('Toggling like for blog:', blogId);
      const result = await likesAPI.toggle(parseInt(blogId));
      console.log('Toggle result:', result);
      setIsLiked(result.isLiked);
      setLikesCount(prev => result.isLiked ? prev + 1 : prev - 1);
      toast.success(result.message);
    } catch (error: any) {
      console.error('Like toggle error:', error);
      console.error('Error response:', error.response?.data);
      toast.error(error.response?.data?.message || 'Failed to update like');
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated || !blogId) {
      toast.error('Please login to add to wishlist');
      return;
    }

    try {
      // const result = await wishlistAPI.toggle(parseInt(blogId));
      const result = { isWishlisted: !isWishlisted, message: 'Wishlist updated' }; // Placeholder
      setIsWishlisted(result.isWishlisted);
      toast.success(result.message);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to update wishlist. Please try again.';
      toast.error(errorMessage);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated || !blogId) {
      toast.error('Please login to comment');
      return;
    }

    if (!newComment.trim()) {
      toast.error('Please enter a comment');
      return;
    }

    setIsSubmittingComment(true);

    try {
      const commentData: CommentCreateRequest = {
        content: newComment.trim(),
        blogId: parseInt(blogId)
      };

      await commentsAPI.create(commentData);
      setNewComment('');
      toast.success('Comment added successfully');
      
      // Refresh blog to get updated comments
      await fetchBlog();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to post comment. Please try again.';
      toast.error(errorMessage);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) {
      return;
    }

    try {
      await commentsAPI.delete(commentId);
      toast.success('Comment deleted successfully');
      
      // Refresh blog to get updated comments
      await fetchBlog();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to delete comment. Please try again.';
      toast.error(errorMessage);
    }
  };

  const handleRating = async (stars: number) => {
    if (!isAuthenticated || !blogId) {
      toast.error('Please login to rate');
      return;
    }

    try {
      const result = await ratingsAPI.submitRating(parseInt(blogId), stars);
      setUserRating(stars);
      setAverageRating(result.averageRating);
      setRatingsCount(result.ratingsCount);
      toast.success(result.message || 'Rating submitted successfully');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to submit rating. Please try again.';
      toast.error(errorMessage);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Blog not found</h2>
          <Link to="/" className="text-blue-600 hover:text-blue-700">
            Return to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      {/* Hero Section with Cover Image */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative min-h-[60vh] flex items-center justify-center overflow-hidden"
      >
        {blog.coverImageUrl ? (
          <>
            <motion.div
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.5 }}
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: `url(${getImageUrl(blog.coverImageUrl)})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-purple-600 via-pink-600 to-red-600" />
        )}
        
        {/* Back Button */}
        <div className="absolute top-8 left-4 sm:left-8 z-10">
          <Link
            to="/"
            className="inline-flex items-center space-x-2 text-white hover:text-gray-200 transition-colors group bg-black/30 backdrop-blur-md px-4 py-2 rounded-full"
          >
            <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
            <span>Back</span>
          </Link>
        </div>

        {/* Title Content - Centered */}
        <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-7xl mx-auto text-center">
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-4 sm:mb-6">
                <span className="px-3 sm:px-4 py-1 sm:py-1.5 bg-red-600 text-white rounded-full text-xs sm:text-sm font-semibold shadow-lg">
                  {blog.category}
                </span>
                <span className="px-3 sm:px-4 py-1 sm:py-1.5 bg-white/20 backdrop-blur-md text-white rounded-full text-xs sm:text-sm shadow-lg">
                  {blog.subCategory}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-white mb-4 sm:mb-6 drop-shadow-2xl leading-tight">
                {blog.title}
              </h1>
              <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-white/90 text-sm sm:text-base md:text-lg">
                <div className="flex items-center space-x-2">
                  <User className="h-5 w-5" />
                  <span className="font-medium">{blog.authorName}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5" />
                  <span>{formatDistanceToNow(new Date(blog.createdAt), { addSuffix: true })}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Eye className="h-5 w-5" />
                  <span>{blog.views} views</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Left Column - Summary Section */}
          <div className="lg:col-span-2 space-y-8">
            {/* Summary Card */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-3xl shadow-2xl p-8 md:p-12"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Summary
              </h2>
              <div className="text-lg text-gray-700 leading-relaxed mb-6">
                <p className="line-clamp-2">
                  {blog.summary || 'No summary available.'}
                </p>
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowRedirectModal(true)}
                className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg font-semibold"
              >
                <span>Read More</span>
                <ExternalLink className="h-5 w-5" />
              </motion.button>
            </motion.div>

            {/* Comments Section */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-3xl shadow-2xl p-8"
            >
              <h3 className="text-2xl font-bold text-gray-900 mb-6">
                Comments ({blog.comments.length})
              </h3>

              {/* Add Comment Form */}
              {isAuthenticated ? (
                <form onSubmit={handleCommentSubmit} className="mb-8">
                  <div className="flex space-x-4">
                    <div className="flex-1">
                      <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Share your thoughts..."
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                      />
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      type="submit"
                      disabled={isSubmittingComment || !newComment.trim()}
                      className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50 flex items-center space-x-2"
                    >
                      {isSubmittingComment ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          <span>Post</span>
                        </>
                      )}
                    </motion.button>
                  </div>
                </form>
              ) : (
                <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-blue-800">
                    <Link to="/login" className="font-medium hover:underline">
                      Login
                    </Link>{' '}
                    to join the conversation
                  </p>
                </div>
              )}

              {/* Comments List */}
              <div className="space-y-4">
                <AnimatePresence>
                  {blog.comments.map((comment, index) => (
                    <motion.div
                      key={comment.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: index * 0.05 }}
                      className="bg-gray-50 rounded-2xl p-6"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                            <User className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{comment.userName}</p>
                            <p className="text-sm text-gray-500">
                              {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                        
                        {user?.username === comment.userName && (
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleDeleteComment(comment.id)}
                            className="text-red-500 hover:text-red-700 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </motion.button>
                        )}
                      </div>
                      
                      <p className="text-gray-700 whitespace-pre-wrap">{comment.content}</p>
                    </motion.div>
                  ))}
                </AnimatePresence>
                
                {blog.comments.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <MessageCircle className="h-16 w-16 mx-auto mb-4 opacity-30" />
                    <p className="text-lg">No comments yet. Be the first to share your thoughts!</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Right Sidebar - Info Cards */}
          <div className="lg:col-span-1 space-y-6">
            {/* Quick Actions Card */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-3xl shadow-2xl p-6 sticky top-8"
            >
              <div className="mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h3>
                <div className="flex items-center justify-center gap-3">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleLike}
                    className={`p-3 rounded-full shadow-lg transition-all ${
                      isLiked
                        ? 'bg-gradient-to-r from-pink-500 to-red-500 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                    title={isLiked ? 'Unlike' : 'Like'}
                  >
                    <Heart className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
                  </motion.button>
                  
                  <ShareButton
                    url={window.location.href}
                    title={blog.title}
                    description={blog.summary}
                    className=""
                    iconOnly={true}
                  />
                  
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleWishlist}
                    className={`p-3 rounded-full shadow-lg transition-all ${
                      isWishlisted
                        ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                    title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                  >
                    <Bookmark className={`h-5 w-5 ${isWishlisted ? 'fill-current' : ''}`} />
                  </motion.button>
                </div>
              </div>

              {/* View Full Details Button */}
              <a
                href={`http://localhost:3001/blog/${blogId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block mb-4"
              >
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full flex items-center justify-center space-x-3 px-6 py-4 rounded-2xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg hover:from-purple-600 hover:to-indigo-700 transition-all"
                >
                  <ExternalLink className="h-5 w-5" />
                  <span className="text-lg font-semibold">View Full Details</span>
                </motion.button>
              </a>

              {/* Like Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleLike}
                className={`w-full flex items-center justify-center space-x-3 px-6 py-4 rounded-2xl transition-all mb-4 ${
                  isLiked
                    ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Heart className={`h-6 w-6 ${isLiked ? 'fill-current' : ''}`} />
                <span className="text-lg font-semibold">{likesCount} Likes</span>
              </motion.button>

              {/* Rating Section */}
              <div className="mb-8">
                <div className="text-center mb-4">
                  <p className="text-sm text-gray-600 mb-2">Rate this place</p>
                  <InteractiveStarRating
                    currentRating={userRating}
                    onRate={handleRating}
                    isAuthenticated={isAuthenticated}
                    size="lg"
                  />
                </div>
                
                {/* Average Rating Display */}
                {ratingsCount > 0 && (
                  <div className="text-center pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <StarRating 
                        rating={averageRating} 
                        size="md"
                        showValue={true}
                      />
                    </div>
                    <p className="text-sm text-gray-500">
                      Based on {ratingsCount} rating{ratingsCount !== 1 ? 's' : ''}
                    </p>
                  </div>
                )}
                
                {ratingsCount === 0 && (
                  <div className="text-center pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-500">No ratings yet. Be the first to rate!</p>
                  </div>
                )}
              </div>

              {/* Location */}
              <div className="space-y-4">
                <div className="flex items-start space-x-3 p-4 bg-blue-50 rounded-2xl">
                  <MapPin className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Location</p>
                    <p className="text-sm text-gray-600">{blog.location}</p>
                  </div>
                </div>

                {/* Phone */}
                {blog.phoneNumber && (
                  <div className="flex items-start space-x-3 p-4 bg-green-50 rounded-2xl">
                    <Phone className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Phone</p>
                      <a href={`tel:${blog.phoneNumber}`} className="text-sm text-green-600 hover:underline">
                        {blog.phoneNumber}
                      </a>
                    </div>
                  </div>
                )}

                {/* Email */}
                {blog.email && (
                  <div className="flex items-start space-x-3 p-4 bg-purple-50 rounded-2xl">
                    <Mail className="h-5 w-5 text-purple-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Email</p>
                      <a href={`mailto:${blog.email}`} className="text-sm text-purple-600 hover:underline break-all">
                        {blog.email}
                      </a>
                    </div>
                  </div>
                )}

                {/* Price */}
                {blog.price && (
                  <div className="flex items-start space-x-3 p-4 bg-yellow-50 rounded-2xl">
                    <DollarSign className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Price</p>
                      <p className="text-lg font-bold text-yellow-600">${blog.price.toFixed(2)}</p>
                    </div>
                  </div>
                )}

                {/* Category Badge */}
                <div className="flex items-center justify-center space-x-2 p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl">
                  <Tag className="h-5 w-5 text-white" />
                  <span className="text-white font-semibold">{blog.subCategory}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Redirect Modal */}
      <AnimatePresence>
        {showRedirectModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowRedirectModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 md:p-10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center">
                <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-6">
                  <ExternalLink className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
                  View Full Details
                </h3>
                <p className="text-gray-600 text-base md:text-lg mb-8 leading-relaxed">
                  To see the complete information including images, full content, and reviews, visit our detailed blog page.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowRedirectModal(false)}
                    className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all font-semibold"
                  >
                    Cancel
                  </motion.button>
                  <motion.a
                    href={`http://localhost:3001/blog/${blogId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg font-semibold flex items-center justify-center gap-2"
                  >
                    <span>Go to Full Details</span>
                    <ExternalLink className="h-5 w-5" />
                  </motion.a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BlogDetail;
