import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, MapPin, FileText, BarChart3, Eye, Settings, ChevronDown, ChevronUp, MessageSquare } from 'lucide-react';
import { BlogSummary, blogsAPI, citiesAPI, City, BlogCreateRequest, authAPI, placeFeedbackAPI, PlaceFeedbackDto, UserSuggestionDto } from '../services/api';
import BlogEditor from '../components/admin/BlogEditor';
import BlogManagement from '../components/admin/BlogManagement';
import CityImageManager from '../components/admin/CityImageManager';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getImageUrl } from '../utils/imageUtils';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState<BlogSummary[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingBlog, setEditingBlog] = useState<BlogSummary | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newCityName, setNewCityName] = useState('');
  const [isCreatingCity, setIsCreatingCity] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'blogs' | 'cities' | 'feedback'>('overview');
  const [expandedCityId, setExpandedCityId] = useState<number | null>(null);
  const [pendingFeedback, setPendingFeedback] = useState<PlaceFeedbackDto[]>([]);
  const [approvedFeedback, setApprovedFeedback] = useState<UserSuggestionDto[]>([]);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState<PlaceFeedbackDto | UserSuggestionDto | null>(null);

  const fetchFeedbackData = async () => {
    try {
      setFeedbackLoading(true);
      const [pending, approved] = await Promise.all([
        placeFeedbackAPI.getPendingFeedback(),
        placeFeedbackAPI.getApprovedFeedback()
      ]);
      setPendingFeedback(pending);
      setApprovedFeedback(approved);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to load feedback data. Please refresh the page.';
      toast.error(errorMessage);
    } finally {
      setFeedbackLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'feedback') {
      fetchFeedbackData();
    }
  }, [activeTab]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const citiesData = await citiesAPI.getAll();
      setCities(citiesData);
      
      // Fetch blogs from all cities
      const allBlogs: BlogSummary[] = [];
      for (const city of citiesData) {
        try {
          const cityBlogs = await blogsAPI.getBlogsByCity(city.id);
          allBlogs.push(...cityBlogs);
        } catch (error) {
          console.error(`Failed to fetch blogs for city ${city.name}`);
        }
      }
      setBlogs(allBlogs);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to load dashboard data. Please refresh the page.';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCityName.trim()) return;

    setIsCreatingCity(true);
    try {
      await citiesAPI.create(newCityName.trim());
      setNewCityName('');
      toast.success('City created successfully');
      await fetchData();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to create city. Please try again.';
      toast.error(errorMessage);
    } finally {
      setIsCreatingCity(false);
    }
  };

  const handleSaveBlog = async (data: BlogCreateRequest) => {
    setIsSubmitting(true);
    try {
      if (editingBlog) {
        await blogsAPI.updateBlog(editingBlog.id, data);
        toast.success('Blog updated successfully');
      } else {
        await blogsAPI.createBlog(data);
        toast.success('Blog created successfully');
      }

      resetForm();
      await fetchData();
    } catch (error: any) {
      if (error.response && error.response.status === 400) {
        const errors = error.response.data.errors;
        if (errors) {
          Object.keys(errors).forEach((key) => {
            const messages = errors[key];
            messages.forEach((message: string) => toast.error(message));
          });
        } else {
          toast.error('An unknown validation error occurred.');
        }
      } else {
        console.error('Blog save error:', error.response || error);
        toast.error(editingBlog ? 'Failed to update blog' : 'Failed to create blog');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (blog: BlogSummary) => {
    setEditingBlog(blog);
    setShowCreateForm(true);
  };

  const handleView = (blogId: number) => {
    navigate(`/blog/${blogId}`);
  };

  const handleDelete = async (blogId: number) => {
    if (!window.confirm('Are you sure you want to delete this blog?')) {
      return;
    }

    try {
      await blogsAPI.deleteBlog(blogId);
      toast.success('Blog deleted successfully');
      await fetchData();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to delete blog. Please try again.';
      toast.error(errorMessage);
    }
  };

  const handleApproval = async (id: number, isApproved: boolean) => {
    try {
      await placeFeedbackAPI.approveFeedback(id, { isApproved, adminNotes: '' });
      toast.success(`Feedback ${isApproved ? 'approved' : 'rejected'} successfully`);
      
      // Immediately remove from pending list
      setPendingFeedback(prev => prev.filter(f => f.id !== id));
      
      // Close modal if open
      if (selectedFeedback && 'id' in selectedFeedback && selectedFeedback.id === id) {
        setSelectedFeedback(null);
      }
      
      // Refresh data to get updated lists
      fetchFeedbackData();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to update feedback. Please try again.';
      toast.error(errorMessage);
    }
  };

  const resetForm = () => {
    setEditingBlog(null);
    setShowCreateForm(false);
  };

  const stats = {
    totalBlogs: blogs.length,
    totalCities: cities.length,
    totalViews: blogs.reduce((sum, blog) => sum + blog.views, 0),
    totalLikes: blogs.reduce((sum, blog) => sum + blog.likesCount, 0),
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage your blog content and cities</p>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-8">
          <nav className="flex space-x-1 bg-white/60 backdrop-blur-sm rounded-2xl p-1 border border-white/20 shadow-lg">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'blogs', label: 'Blog Posts', icon: FileText },
              { id: 'cities', label: 'Cities', icon: MapPin },
              { id: 'feedback', label: 'Feedback', icon: MessageSquare },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                }`}
              >
                <tab.icon className="h-5 w-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Blogs</p>
                      <p className="text-3xl font-bold text-gray-900">{stats.totalBlogs}</p>
                    </div>
                    <FileText className="h-8 w-8 text-blue-500" />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 }}
                  className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Cities</p>
                      <p className="text-3xl font-bold text-gray-900">{stats.totalCities}</p>
                    </div>
                    <MapPin className="h-8 w-8 text-green-500" />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 }}
                  className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Views</p>
                      <p className="text-3xl font-bold text-gray-900">{stats.totalViews.toLocaleString()}</p>
                    </div>
                    <Eye className="h-8 w-8 text-purple-500" />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Likes</p>
                      <p className="text-3xl font-bold text-gray-900">{stats.totalLikes}</p>
                    </div>
                    <BarChart3 className="h-8 w-8 text-red-500" />
                  </div>
                </motion.div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Debugging</h3>
                <button
                  onClick={async () => {
                    try {
                      const data = await authAPI.whoami();
                      console.log('WhoAmI Response:', data);
                      toast.success('Check the console for WhoAmI response.');
                    } catch (error) {
                      console.error('WhoAmI Error:', error);
                      toast.error('Failed to get WhoAmI response.');
                    }
                  }}
                  className="px-6 py-3 bg-yellow-500 text-white rounded-lg"
                >
                  Check WhoAmI
                </button>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="flex flex-wrap gap-4">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowCreateForm(true)}
                    className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all shadow-lg"
                  >
                    <Plus className="h-5 w-5" />
                    <span>Create New Blog</span>
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setActiveTab('blogs')}
                    className="flex items-center space-x-2 px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
                  >
                    <FileText className="h-5 w-5" />
                    <span>Manage Blogs</span>
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setActiveTab('cities')}
                    className="flex items-center space-x-2 px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
                  >
                    <MapPin className="h-5 w-5" />
                    <span>Manage Cities</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'blogs' && (
            <motion.div
              key="blogs"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Blog Management</h2>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowCreateForm(true)}
                  className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all shadow-lg"
                >
                  <Plus className="h-5 w-5" />
                  <span>Create New Blog</span>
                </motion.button>
              </div>

              <BlogManagement
                blogs={blogs}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onView={handleView}
              />
            </motion.div>
          )}

          {activeTab === 'cities' && (
            <motion.div
              key="cities"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold text-gray-900">City Management</h2>
              
              {/* Add New City */}
              <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New City</h3>
                <form onSubmit={handleCreateCity} className="flex gap-4">
                  <input
                    type="text"
                    value={newCityName}
                    onChange={(e) => setNewCityName(e.target.value)}
                    placeholder="Enter city name"
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    type="submit"
                    disabled={isCreatingCity || !newCityName.trim()}
                    className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isCreatingCity ? 'Adding...' : 'Add City'}
                  </motion.button>
                </form>
              </div>

              {/* Cities List */}
              <div className="space-y-4">
                {cities.map((city) => (
                  <div key={city.id} className="bg-white/60 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg overflow-hidden">
                    {/* City Header */}
                    <div 
                      className="px-6 py-4 flex items-center justify-between cursor-pointer hover:bg-white/20 transition-colors"
                      onClick={() => setExpandedCityId(expandedCityId === city.id ? null : city.id)}
                    >
                      <div className="flex items-center space-x-3">
                        <MapPin className="h-5 w-5 text-blue-500" />
                        <div>
                          <span className="font-medium text-gray-900">{city.name}</span>
                          <div className="text-sm text-gray-500">
                            {blogs.filter(blog => blog.cityName === city.name).length} blogs • {city.images?.length || 0} images
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <motion.div
                          animate={{ rotate: expandedCityId === city.id ? 180 : 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          {expandedCityId === city.id ? (
                            <ChevronUp className="h-5 w-5 text-gray-500" />
                          ) : (
                            <ChevronDown className="h-5 w-5 text-gray-500" />
                          )}
                        </motion.div>
                      </div>
                    </div>

                    {/* City Images Manager */}
                    <AnimatePresence>
                      {expandedCityId === city.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="border-t border-gray-200 px-6 py-4"
                        >
                          <h4 className="text-md font-semibold text-gray-900 mb-4">Manage Images</h4>
                          <CityImageManager 
                            city={city} 
                            onUpdate={fetchData}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'feedback' && (
            <motion.div
              key="feedback"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold text-gray-900">Feedback Management</h2>

              {/* Feedback Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Pending</p>
                      <p className="text-3xl font-bold text-gray-900">{pendingFeedback.length}</p>
                    </div>
                    <MessageSquare className="h-8 w-8 text-orange-500" />
                  </div>
                </div>

                <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Approved</p>
                      <p className="text-3xl font-bold text-gray-900">{approvedFeedback.length}</p>
                    </div>
                    <MessageSquare className="h-8 w-8 text-green-500" />
                  </div>
                </div>

                <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total</p>
                      <p className="text-3xl font-bold text-gray-900">{pendingFeedback.length + approvedFeedback.length}</p>
                    </div>
                    <MessageSquare className="h-8 w-8 text-blue-500" />
                  </div>
                </div>
              </div>

              {/* Feedback Lists */}
              {feedbackLoading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
                </div>
              ) : (
                <>
                  {/* Pending Feedback */}
                  <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Pending Review ({pendingFeedback.length})</h3>
                    {pendingFeedback.length === 0 ? (
                      <p className="text-gray-500 text-center py-8">No pending feedback to review</p>
                    ) : (
                      <div className="space-y-4">
                        {pendingFeedback.slice(0, 5).map((feedback) => (
                          <div 
                            key={feedback.id} 
                            className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                            onClick={() => setSelectedFeedback(feedback)}
                          >
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <h4 className="font-semibold text-gray-900">{feedback.placeName}</h4>
                                <p className="text-sm text-gray-600">{feedback.city} • {feedback.category}</p>
                                <p className="text-sm text-gray-700 mt-1">{feedback.description.substring(0, 100)}...</p>
                                <p className="text-xs text-gray-500 mt-2">By {feedback.submittedBy} • {new Date(feedback.submittedDate).toLocaleDateString()}</p>
                              </div>
                              <div className="flex gap-2 ml-4" onClick={(e) => e.stopPropagation()}>
                                <button
                                  onClick={() => handleApproval(feedback.id, true)}
                                  className="px-3 py-1 bg-green-500 text-white text-sm rounded hover:bg-green-600"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleApproval(feedback.id, false)}
                                  className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
                                >
                                  Reject
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Approved Feedback */}
                  <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Recently Approved ({approvedFeedback.length})</h3>
                    {approvedFeedback.length === 0 ? (
                      <p className="text-gray-500 text-center py-8">No approved feedback yet</p>
                    ) : (
                      <div className="space-y-4">
                        {approvedFeedback.slice(0, 5).map((feedback) => (
                          <div 
                            key={feedback.id} 
                            className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                            onClick={() => setSelectedFeedback(feedback)}
                          >
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <h4 className="font-semibold text-gray-900">{feedback.placeName}</h4>
                                <p className="text-sm text-gray-600">{feedback.city} • {feedback.category}</p>
                                <p className="text-sm text-gray-700 mt-1">{feedback.description.substring(0, 100)}...</p>
                                <p className="text-xs text-gray-500 mt-2">By {feedback.submittedBy} • Approved {new Date(feedback.submittedDate).toLocaleDateString()}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Blog Editor Modal */}
        <AnimatePresence>
          {showCreateForm && (
            <BlogEditor
              cities={cities}
              editingBlog={editingBlog}
              onSave={handleSaveBlog}
              onCancel={resetForm}
              isSubmitting={isSubmitting}
            />
          )}
        </AnimatePresence>

        {/* Feedback Preview Modal */}
        <AnimatePresence>
          {selectedFeedback && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedFeedback(null);
              }}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex justify-between items-start mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">{selectedFeedback.placeName}</h2>
                  <button
                    onClick={() => setSelectedFeedback(null)}
                    className="text-gray-400 hover:text-gray-600 text-2xl"
                  >
                    ×
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-600">City</p>
                    <p className="text-gray-900">{selectedFeedback.city}</p>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-gray-600">Category</p>
                    <p className="text-gray-900">{selectedFeedback.category}</p>
                  </div>

                  {selectedFeedback.subCategory && (
                    <div>
                      <p className="text-sm font-semibold text-gray-600">Sub-Category</p>
                      <p className="text-gray-900">{selectedFeedback.subCategory}</p>
                    </div>
                  )}

                  <div>
                    <p className="text-sm font-semibold text-gray-600">Description</p>
                    <p className="text-gray-900 whitespace-pre-wrap">{selectedFeedback.description}</p>
                  </div>

                  {selectedFeedback.location && (
                    <div>
                      <p className="text-sm font-semibold text-gray-600">Location</p>
                      <p className="text-gray-900">{selectedFeedback.location}</p>
                    </div>
                  )}

                  {selectedFeedback.images && selectedFeedback.images.length > 0 && (
                    <div>
                      <p className="text-sm font-semibold text-gray-600 mb-2">Images ({selectedFeedback.images.length})</p>
                      <div className="grid grid-cols-2 gap-4">
                        {selectedFeedback.images.map((img, idx) => (
                          <div key={idx} className="relative">
                            <img
                              src={getImageUrl(img)}
                              alt={`${selectedFeedback.placeName} ${idx + 1}`}
                              className="w-full h-48 object-cover rounded-lg border border-gray-200"
                              onError={(e) => {
                                console.error('Image failed to load:', img);
                                (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=Image+Not+Found';
                              }}
                            />
                            <p className="text-xs text-gray-500 mt-1 truncate" title={img}>{img}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <p className="text-sm font-semibold text-gray-600">Submitted By</p>
                    <p className="text-gray-900">{selectedFeedback.submittedBy}</p>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-gray-600">Submitted Date</p>
                    <p className="text-gray-900">{new Date(selectedFeedback.submittedDate).toLocaleString()}</p>
                  </div>

                  {'isApproved' in selectedFeedback && !selectedFeedback.isApproved && (
                    <div className="flex gap-4 pt-4 border-t">
                      <button
                        onClick={() => {
                          handleApproval(selectedFeedback.id, true);
                          setSelectedFeedback(null);
                        }}
                        className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 font-semibold"
                      >
                        approve
                      </button>
                      <button
                        onClick={() => {
                          handleApproval(selectedFeedback.id, false);
                          setSelectedFeedback(null);
                        }}
                        className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 font-semibold"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default AdminDashboard;
