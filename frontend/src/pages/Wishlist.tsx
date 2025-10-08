import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, MapPin, Calendar, User, Trash2, ExternalLink, Bookmark, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { BlogSummary, blogsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { getImageUrl } from '../utils/imageUtils';

const Wishlist: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [wishlistedBlogs, setWishlistedBlogs] = useState<BlogSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      fetchWishlist();
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  const fetchWishlist = async () => {
    setIsLoading(true);
    try {
      // Get all wishlisted blog IDs
      // const wishlistIds = await wishlistAPI.getUserWishlist();
      const wishlistIds: number[] = []; // Placeholder until wishlistAPI is implemented
      
      // Fetch details for each wishlisted blog
      const blogPromises = wishlistIds.map(async (blogId: number) => {
        try {
          const blog = await blogsAPI.getBlogDetails(blogId);
          return {
            id: blog.id,
            title: blog.title,
            summary: blog.content.substring(0, 150) + '...',
            category: blog.category,
            subCategory: blog.subCategory,
            location: blog.location,
            phoneNumber: blog.phoneNumber,
            email: blog.email,
            price: blog.price,
            coverImageUrl: blog.coverImageUrl,
            views: blog.views,
            likesCount: blog.likesCount,
            commentsCount: blog.comments.length,
            createdAt: blog.createdAt,
            cityName: blog.cityName,
            authorName: blog.authorName,
          } as BlogSummary;
        } catch (error) {
          console.error(`Failed to fetch blog ${blogId}`);
          return null;
        }
      });

      const blogs = await Promise.all(blogPromises);
      setWishlistedBlogs(blogs.filter((blog: any) => blog !== null) as BlogSummary[]);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to load your wishlist. Please try again.';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveFromWishlist = async (blogId: number) => {
    try {
      // await wishlistAPI.toggle(blogId);
      // Placeholder implementation
      setWishlistedBlogs(prev => prev.filter(blog => blog.id !== blogId));
      toast.success('Removed from wishlist');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to remove from wishlist. Please try again.';
      toast.error(errorMessage);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
        <div className="text-center">
          <Bookmark className="h-24 w-24 mx-auto mb-4 text-gray-400" />
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Login Required</h2>
          <p className="text-gray-600 mb-6">Please login to view your wishlist</p>
          <Link
            to="/login"
            className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Login
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="flex items-center space-x-3 mb-4">
            <Bookmark className="h-10 w-10 text-yellow-600" />
            <h1 className="text-4xl font-bold text-gray-900">My Wishlist</h1>
          </div>
          <p className="text-gray-600 text-lg">
            {wishlistedBlogs.length} {wishlistedBlogs.length === 1 ? 'blog' : 'blogs'} saved
          </p>
        </motion.div>

        {/* Wishlist Grid */}
        {wishlistedBlogs.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <Bookmark className="h-32 w-32 mx-auto mb-6 text-gray-300" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Your wishlist is empty</h2>
            <p className="text-gray-600 mb-8">Start exploring and save your favorite blogs!</p>
            <Link
              to="/"
              className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors inline-block"
            >
              Explore Blogs
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {wishlistedBlogs.map((blog, index) => (
              <motion.div
                key={blog.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all group"
              >
                <Link to={`/blog/${blog.id}`} className="block">
                  <div className="relative">
                    {blog.coverImageUrl && (
                      <img
                        src={getImageUrl(blog.coverImageUrl)}
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = 'https://via.placeholder.com/400x300?text=Image+Not+Available';
                        }}
                        alt={blog.title}
                        className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    )}
                    <div className="absolute top-3 left-3 bg-white px-3 py-1 rounded-full text-sm font-semibold">
                      {blog.category}
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-red-600 transition-colors">
                      {blog.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{blog.summary}</p>
                    
                    <div className="flex items-center space-x-2 text-sm text-gray-500 mb-4">
                      <MapPin className="h-4 w-4" />
                      <span className="line-clamp-1">{blog.location}</span>
                    </div>

                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-1">
                          <Eye className="h-4 w-4" />
                          <span>{blog.views}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Heart className="h-4 w-4" />
                          <span>{blog.likesCount}</span>
                        </div>
                      </div>
                      {blog.price && (
                        <span className="font-bold text-yellow-600">${blog.price.toFixed(2)}</span>
                      )}
                    </div>
                  </div>
                </Link>
                
                {/* Remove Button */}
                <div className="px-6 pb-6">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleRemoveFromWishlist(blog.id)}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Remove from Wishlist</span>
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
