import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Shield, Mail, Phone, Calendar, Heart, BookOpen, 
  Bookmark, MessageSquare, TrendingUp, Eye, MapPin, Clock,
  Edit, Award, Star, X, Camera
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
  const [isLoadingRef, setIsLoadingRef] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    username: '',
    phoneNumber: '',
    profilePicture: ''
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      loadProfileData();
    }
  }, [user?.id]); // Only depend on user.id to prevent infinite loops

  const loadProfileData = async () => {
    // Prevent multiple simultaneous calls
    if (isLoadingRef) {
      return;
    }
    
    try {
      setIsLoading(true);
      setIsLoadingRef(true);
      // Load profile data first
      const profile = await authAPI.getProfile();
      
      // Ensure profile has required structure
      const profileWithDefaults = {
        ...profile,
        statistics: profile.statistics || {
          blogsWritten: 0,
          likesGiven: 0,
          likesReceived: 0,
          commentsPosted: 0,
          wishlistItems: 0
        }
      };
      
      setProfileData(profileWithDefaults);
      
      // Initialize edit form with current data
      setEditForm({
        username: profileWithDefaults.username || '',
        phoneNumber: profileWithDefaults.phoneNumber || '',
        profilePicture: profileWithDefaults.profilePicture || ''
      });
      
      // Load liked blogs with error handling
      try {
        const liked = await likesAPI.getUserLikedBlogs();
        setLikedBlogs(liked);
      } catch (error) {
        console.error('Failed to load liked blogs:', error);
        setLikedBlogs([]);
        toast.error('Could not load liked blogs');
      }
      
      // Load wishlist with error handling
      try {
        const wishlist = await wishlistAPI.getUserWishlistBlogs();
        setWishlistBlogs(wishlist);
      } catch (error) {
        console.error('Failed to load wishlist:', error);
        setWishlistBlogs([]);
        toast.error('Could not load wishlist');
      }
      
    } catch (error: any) {
      console.error('Failed to load profile:', error);
      handleApiError(error, 'Failed to load profile data');
    } finally {
      setIsLoading(false);
      setIsLoadingRef(false);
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Hero Header Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 25px 25px, white 2px, transparent 2px)`,
            backgroundSize: '50px 50px'
          }}></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            {/* Profile Avatar */}
            <div className="relative inline-block mb-6">
              {profileData?.profilePicture ? (
                <img
                  src={profileData.profilePicture}
                  alt={profileData.username}
                  className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-2xl"
                />
              ) : (
                <div className="w-32 h-32 bg-gradient-to-br from-white/20 to-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white text-5xl font-bold shadow-2xl border-4 border-white/30">
                  {profileData?.username.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-green-500 rounded-full border-4 border-white flex items-center justify-center shadow-lg">
                <div className="w-4 h-4 bg-white rounded-full"></div>
              </div>
            </div>

            <h1 className="text-4xl md:text-5xl font-black text-white mb-2">
              {profileData?.username}
            </h1>
            <p className="text-xl text-white/80 capitalize mb-4">{profileData?.role}</p>
            
            {profileData?.authProvider === 'google' && (
              <div className="inline-flex items-center px-4 py-2 bg-white/20 backdrop-blur-md rounded-full text-white font-medium">
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Google Account
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Sidebar - Quick Info */}
          <div className="lg:col-span-1 space-y-6">
            {/* User Info Card */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/80 backdrop-blur-md rounded-3xl shadow-xl p-6 border border-white/50"
            >
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-blue-500" />
                Account Info
              </h3>
              
              <div className="space-y-3">
                {profileData?.email && (
                  <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl">
                    <Mail className="h-4 w-4 text-blue-600" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-blue-600 font-medium uppercase tracking-wide">Email</p>
                      <p className="text-sm font-semibold text-gray-800 truncate">{profileData.email}</p>
                    </div>
                  </div>
                )}

                {profileData?.phoneNumber && (
                  <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl">
                    <Phone className="h-4 w-4 text-purple-600" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-purple-600 font-medium uppercase tracking-wide">Phone</p>
                      <p className="text-sm font-semibold text-gray-800">{profileData.phoneNumber}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl">
                  <Calendar className="h-4 w-4 text-green-600" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-green-600 font-medium uppercase tracking-wide">Joined</p>
                    <p className="text-sm font-semibold text-gray-800">
                      {profileData?.joinedDate && formatDistanceToNow(new Date(profileData.joinedDate), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Action Button */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <button 
                onClick={() => setIsEditModalOpen(true)}
                className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                <Edit className="h-5 w-5" />
                <span className="font-semibold">Edit Profile</span>
              </button>
            </motion.div>

          </div>

          {/* Statistics Cards */}
          <div className="lg:col-span-3">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-3xl p-6 text-white shadow-xl"
              >
                <div className="flex items-center justify-between mb-4">
                  <BookOpen className="h-8 w-8 text-white/80" />
                  <div className="text-right">
                    <p className="text-3xl font-black">{profileData?.statistics.blogsWritten || 0}</p>
                    <p className="text-blue-100 text-sm font-medium">Blogs Written</p>
                  </div>
                </div>
                <div className="h-2 bg-white/20 rounded-full">
                  <div className="h-2 bg-white/60 rounded-full w-3/4"></div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-gradient-to-br from-red-500 to-pink-600 rounded-3xl p-6 text-white shadow-xl"
              >
                <div className="flex items-center justify-between mb-4">
                  <Heart className="h-8 w-8 text-white/80" />
                  <div className="text-right">
                    <p className="text-3xl font-black">{profileData?.statistics.likesReceived || 0}</p>
                    <p className="text-red-100 text-sm font-medium">Likes Received</p>
                  </div>
                </div>
                <div className="h-2 bg-white/20 rounded-full">
                  <div className="h-2 bg-white/60 rounded-full w-2/3"></div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-3xl p-6 text-white shadow-xl"
              >
                <div className="flex items-center justify-between mb-4">
                  <MessageSquare className="h-8 w-8 text-white/80" />
                  <div className="text-right">
                    <p className="text-3xl font-black">{profileData?.statistics.commentsPosted || 0}</p>
                    <p className="text-green-100 text-sm font-medium">Comments</p>
                  </div>
                </div>
                <div className="h-2 bg-white/20 rounded-full">
                  <div className="h-2 bg-white/60 rounded-full w-1/2"></div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-3xl p-6 text-white shadow-xl"
              >
                <div className="flex items-center justify-between mb-4">
                  <Bookmark className="h-8 w-8 text-white/80" />
                  <div className="text-right">
                    <p className="text-3xl font-black">{profileData?.statistics.wishlistItems || 0}</p>
                    <p className="text-purple-100 text-sm font-medium">Saved Items</p>
                  </div>
                </div>
                <div className="h-2 bg-white/20 rounded-full">
                  <div className="h-2 bg-white/60 rounded-full w-4/5"></div>
                </div>
              </motion.div>
            </div>

            {/* Activity Tabs */}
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

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {isEditModalOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
              onClick={() => !isSaving && setIsEditModalOpen(false)}
            />

            {/* Modal */}
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 50 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 50 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="w-full max-w-2xl pointer-events-auto relative bg-white rounded-3xl shadow-2xl overflow-hidden"
              >
                {/* Close Button */}
                {!isSaving && (
                  <button
                    onClick={() => setIsEditModalOpen(false)}
                    className="absolute top-4 right-4 p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-all z-10 group"
                  >
                    <X className="h-6 w-6 text-gray-600 group-hover:text-gray-900 transition-colors" />
                  </button>
                )}

                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-6">
                  <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                    <Edit className="h-8 w-8" />
                    Edit Your Profile
                  </h2>
                  <p className="text-white/80 mt-2">Update your personal information</p>
                </div>

                {/* Form Content */}
                <div className="p-8 max-h-[60vh] overflow-y-auto">
                  <form onSubmit={async (e) => {
                    e.preventDefault();
                    setIsSaving(true);
                    try {
                      await authAPI.updateProfile(editForm);
                      toast.success('Profile updated successfully!');
                      await loadProfileData();
                      setIsEditModalOpen(false);
                    } catch (error: any) {
                      handleApiError(error, 'Failed to update profile');
                    } finally {
                      setIsSaving(false);
                    }
                  }} className="space-y-6">
                    {/* Profile Picture */}
                    <div className="space-y-2">
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        <Camera className="inline h-4 w-4 mr-2" />
                        Profile Picture URL
                      </label>
                      <input
                        type="text"
                        value={editForm.profilePicture}
                        onChange={(e) => setEditForm({ ...editForm, profilePicture: e.target.value })}
                        placeholder="https://example.com/your-photo.jpg"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                      {editForm.profilePicture && (
                        <div className="mt-3 flex justify-center">
                          <img
                            src={editForm.profilePicture}
                            alt="Preview"
                            className="w-24 h-24 rounded-full object-cover border-4 border-gray-200"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                            }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Username */}
                    <div className="space-y-2">
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        <User className="inline h-4 w-4 mr-2" />
                        Username
                      </label>
                      <input
                        type="text"
                        value={editForm.username}
                        onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>

                    {/* Phone Number */}
                    <div className="space-y-2">
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        <Phone className="inline h-4 w-4 mr-2" />
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={editForm.phoneNumber}
                        onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })}
                        placeholder="+1 (555) 123-4567"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>

                    {/* Email (Read Only) */}
                    <div className="space-y-2">
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        <Mail className="inline h-4 w-4 mr-2" />
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={profileData?.email || ''}
                        disabled
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-gray-50 text-gray-500 cursor-not-allowed"
                      />
                      <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-4 pt-6 border-t border-gray-200">
                      <motion.button
                        type="submit"
                        disabled={isSaving}
                        className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-4 rounded-xl font-semibold shadow-lg shadow-blue-500/50 hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        whileHover={!isSaving ? { scale: 1.02, y: -2 } : {}}
                        whileTap={!isSaving ? { scale: 0.98 } : {}}
                      >
                        {isSaving ? (
                          <>
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                            Saving...
                          </>
                        ) : (
                          <>
                            <Edit className="h-5 w-5" />
                            Save Changes
                          </>
                        )}
                      </motion.button>
                      {!isSaving && (
                        <motion.button
                          type="button"
                          onClick={() => setIsEditModalOpen(false)}
                          className="flex-1 bg-gray-100 text-gray-700 px-6 py-4 rounded-xl font-semibold hover:bg-gray-200 transition-all"
                          whileHover={{ scale: 1.02, y: -2 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          Cancel
                        </motion.button>
                      )}
                    </div>
                  </form>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProfilePage;
