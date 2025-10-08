import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Shield, Mail, Phone, Calendar, Heart, BookOpen, 
  Bookmark, MessageSquare, TrendingUp, Eye, MapPin, Clock,
  Edit, Settings, Award, Star
} from 'lucide-react';
import { authAPI, likesAPI, wishlistAPI } from '../services/api';
import { formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { handleApiError } from '../utils/errorHandler';

interface ProfileData {
  id: number;
  username: string;
  email: string;
  phoneNumber?: string;
  role: string;
  profilePicture?: string;
  authProvider: string;
  joinedDate: string;
  statistics: {
    blogsWritten: number;
    likesGiven: number;
    likesReceived: number;
    commentsPosted: number;
    wishlistItems: number;
  };
}

interface BlogItem {
  id: number;
  title: string;
  summary: string;
  category: string;
  coverImageUrl?: string;
  views: number;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  cityName: string;
  authorName: string;
}

const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [likedBlogs, setLikedBlogs] = useState<BlogItem[]>([]);
  const [wishlistBlogs, setWishlistBlogs] = useState<BlogItem[]>([]);
  const [activeTab, setActiveTab] = useState<'liked' | 'wishlist'>('liked');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadProfileData();
    }
  }, [user]);

  const loadProfileData = async () => {
    try {
      setIsLoading(true);
      const [profile, liked, wishlist] = await Promise.all([
        authAPI.getProfile(),
        likesAPI.getUserLikedBlogs(),
        wishlistAPI.getUserWishlistBlogs()
      ]);
      
      setProfileData(profile);
      setLikedBlogs(liked);
      setWishlistBlogs(wishlist);
    } catch (error: any) {
      handleApiError(error, 'Failed to load profile data');
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center p-8 bg-white rounded-2xl shadow-lg"
        >
          <User className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <p className="text-xl text-gray-600">You must be logged in to view this page.</p>
          <Link 
            to="/login" 
            className="mt-4 inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Login
          </Link>
        </motion.div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-lg font-semibold text-gray-700">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-2">My Profile</h1>
          <p className="text-gray-600">Manage your account and view your activity</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - User Details */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-3xl shadow-xl p-8 mb-6"
            >
              {/* Profile Avatar */}
              <div className="text-center mb-6">
                <div className="relative inline-block">
                  {profileData?.profilePicture ? (
                    <img
                      src={profileData.profilePicture}
                      alt={profileData.username}
                      className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                    />
                  ) : (
                    <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                      {profileData?.username.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 rounded-full border-4 border-white flex items-center justify-center">
                    <div className="w-3 h-3 bg-white rounded-full"></div>
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mt-4">{profileData?.username}</h2>
                <p className="text-gray-600 capitalize">{profileData?.role}</p>
                {profileData?.authProvider === 'google' && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 mt-2">
                    <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24">
                      <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Google Account
                  </span>
                )}
              </div>

              {/* User Details */}
              <div className="space-y-4">
                <div className="flex items-center p-3 bg-gray-50 rounded-xl">
                  <User className="h-5 w-5 text-blue-500 mr-3" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Username</p>
                    <p className="font-semibold text-gray-800">{profileData?.username}</p>
                  </div>
                </div>

                {profileData?.email && (
                  <div className="flex items-center p-3 bg-gray-50 rounded-xl">
                    <Mail className="h-5 w-5 text-green-500 mr-3" />
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Email</p>
                      <p className="font-semibold text-gray-800">{profileData.email}</p>
                    </div>
                  </div>
                )}

                {profileData?.phoneNumber && (
                  <div className="flex items-center p-3 bg-gray-50 rounded-xl">
                    <Phone className="h-5 w-5 text-purple-500 mr-3" />
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Phone</p>
                      <p className="font-semibold text-gray-800">{profileData.phoneNumber}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center p-3 bg-gray-50 rounded-xl">
                  <Shield className="h-5 w-5 text-orange-500 mr-3" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Role</p>
                    <p className="font-semibold text-gray-800 capitalize">{profileData?.role}</p>
                  </div>
                </div>

                <div className="flex items-center p-3 bg-gray-50 rounded-xl">
                  <Calendar className="h-5 w-5 text-pink-500 mr-3" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Member Since</p>
                    <p className="font-semibold text-gray-800">
                      {profileData?.joinedDate && formatDistanceToNow(new Date(profileData.joinedDate), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 space-y-3">
                <button className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105">
                  <Edit className="h-4 w-4" />
                  Edit Profile
                </button>
                <button className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-gray-200 text-gray-700 rounded-xl hover:border-gray-300 hover:bg-gray-50 transition-all duration-300">
                  <Settings className="h-4 w-4" />
                  Settings
                </button>
              </div>
            </motion.div>

            {/* Statistics Card */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-3xl shadow-xl p-6"
            >
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-500" />
                Activity Stats
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
                  <BookOpen className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-blue-600">{profileData?.statistics.blogsWritten || 0}</p>
                  <p className="text-xs text-blue-600 font-medium">Blogs Written</p>
                </div>
                
                <div className="text-center p-4 bg-gradient-to-br from-red-50 to-red-100 rounded-xl">
                  <Heart className="h-6 w-6 text-red-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-red-600">{profileData?.statistics.likesReceived || 0}</p>
                  <p className="text-xs text-red-600 font-medium">Likes Received</p>
                </div>
                
                <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
                  <MessageSquare className="h-6 w-6 text-green-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-green-600">{profileData?.statistics.commentsPosted || 0}</p>
                  <p className="text-xs text-green-600 font-medium">Comments</p>
                </div>
                
                <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl">
                  <Bookmark className="h-6 w-6 text-purple-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-purple-600">{profileData?.statistics.wishlistItems || 0}</p>
                  <p className="text-xs text-purple-600 font-medium">Saved</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column - Activity Cards */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-3xl shadow-xl p-8"
            >
              {/* Tab Navigation */}
              <div className="flex space-x-1 bg-gray-100 rounded-xl p-1 mb-6">
                <button
                  onClick={() => setActiveTab('liked')}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all duration-300 ${
                    activeTab === 'liked'
                      ? 'bg-white text-red-600 shadow-md'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${activeTab === 'liked' ? 'fill-current' : ''}`} />
                  Liked Blogs ({likedBlogs.length})
                </button>
                <button
                  onClick={() => setActiveTab('wishlist')}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all duration-300 ${
                    activeTab === 'wishlist'
                      ? 'bg-white text-purple-600 shadow-md'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${activeTab === 'wishlist' ? 'fill-current' : ''}`} />
                  Wishlist ({wishlistBlogs.length})
                </button>
              </div>

              {/* Tab Content */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {activeTab === 'liked' ? (
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <Heart className="h-6 w-6 text-red-500 fill-current" />
                        Blogs You've Liked
                      </h3>
                      
                      {likedBlogs.length === 0 ? (
                        <div className="text-center py-12">
                          <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                          <p className="text-xl text-gray-500 mb-2">No liked blogs yet</p>
                          <p className="text-gray-400">Start exploring and like blogs you enjoy!</p>
                        </div>
                      ) : (
                        <div className="grid gap-6">
                          {likedBlogs.map((blog, index) => (
                            <motion.div
                              key={blog.id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.1 }}
                            >
                              <Link
                                to={`/blog/${blog.id}`}
                                className="block group"
                              >
                                <div className="flex gap-4 p-4 border border-gray-200 rounded-xl hover:border-red-300 hover:shadow-lg transition-all duration-300">
                                  {blog.coverImageUrl && (
                                    <img
                                      src={blog.coverImageUrl}
                                      alt={blog.title}
                                      className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                                    />
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <h4 className="font-semibold text-gray-900 group-hover:text-red-600 transition-colors line-clamp-2">
                                      {blog.title}
                                    </h4>
                                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                      {blog.summary}
                                    </p>
                                    <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                                      <span className="flex items-center gap-1">
                                        <MapPin className="h-3 w-3" />
                                        {blog.cityName}
                                      </span>
                                      <span className="flex items-center gap-1">
                                        <Eye className="h-3 w-3" />
                                        {blog.views}
                                      </span>
                                      <span className="flex items-center gap-1">
                                        <Heart className="h-3 w-3" />
                                        {blog.likesCount}
                                      </span>
                                      <span className="flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        {formatDistanceToNow(new Date(blog.createdAt), { addSuffix: true })}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </Link>
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <Bookmark className="h-6 w-6 text-purple-500 fill-current" />
                        Your Wishlist
                      </h3>
                      
                      {wishlistBlogs.length === 0 ? (
                        <div className="text-center py-12">
                          <Bookmark className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                          <p className="text-xl text-gray-500 mb-2">Your wishlist is empty</p>
                          <p className="text-gray-400">Save blogs to read later!</p>
                        </div>
                      ) : (
                        <div className="grid gap-6">
                          {wishlistBlogs.map((blog, index) => (
                            <motion.div
                              key={blog.id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.1 }}
                            >
                              <Link
                                to={`/blog/${blog.id}`}
                                className="block group"
                              >
                                <div className="flex gap-4 p-4 border border-gray-200 rounded-xl hover:border-purple-300 hover:shadow-lg transition-all duration-300">
                                  {blog.coverImageUrl && (
                                    <img
                                      src={blog.coverImageUrl}
                                      alt={blog.title}
                                      className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                                    />
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <h4 className="font-semibold text-gray-900 group-hover:text-purple-600 transition-colors line-clamp-2">
                                      {blog.title}
                                    </h4>
                                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                      {blog.summary}
                                    </p>
                                    <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                                      <span className="flex items-center gap-1">
                                        <MapPin className="h-3 w-3" />
                                        {blog.cityName}
                                      </span>
                                      <span className="flex items-center gap-1">
                                        <Eye className="h-3 w-3" />
                                        {blog.views}
                                      </span>
                                      <span className="flex items-center gap-1">
                                        <Heart className="h-3 w-3" />
                                        {blog.likesCount}
                                      </span>
                                      <span className="flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        {formatDistanceToNow(new Date(blog.createdAt), { addSuffix: true })}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </Link>
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
