import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { BlogSummary, blogsAPI, citiesAPI } from '../services/api';
import { MapPin, Eye, Heart, MessageCircle, Filter, X, ChevronDown } from 'lucide-react';
import { getImageUrl } from '../utils/imageUtils';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

const AllCategoriesPage: React.FC = () => {
  const { category } = useParams<{ category?: string }>();
  const navigate = useNavigate();
  const [allBlogs, setAllBlogs] = useState<BlogSummary[]>([]);
  const [filteredBlogs, setFilteredBlogs] = useState<BlogSummary[]>([]);
  const [blogsByCategory, setBlogsByCategory] = useState<Record<string, BlogSummary[]>>({});
  const [selectedCategory, setSelectedCategory] = useState<string>(category || 'All');
  const [selectedSubCategories, setSelectedSubCategories] = useState<string[]>([]);
  const [availableSubCategories, setAvailableSubCategories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(typeof window !== 'undefined' && window.innerWidth >= 1024);

  useEffect(() => {
    fetchAllBlogs();
  }, []);

  useEffect(() => {
    if (category) {
      setSelectedCategory(category);
    }
  }, [category]);

  useEffect(() => {
    applyFilters();
  }, [selectedCategory, selectedSubCategories, allBlogs]);

  const fetchAllBlogs = async () => {
    try {
      setIsLoading(true);
      const cities = await citiesAPI.getAll();
      const allCityBlogs = await Promise.all(
        cities.map(city => blogsAPI.getBlogsByCity(city.id))
      );
      
      const blogs = allCityBlogs.flat();
      setAllBlogs(blogs);

      // Group by category
      const grouped = blogs.reduce((acc, blog) => {
        if (!acc[blog.category]) {
          acc[blog.category] = [];
        }
        acc[blog.category].push(blog);
        return acc;
      }, {} as Record<string, BlogSummary[]>);

      setBlogsByCategory(grouped);
    } catch (error) {
      console.error('Failed to fetch blogs:', error);
      toast.error('Failed to load blogs. Please refresh the page.');
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = allBlogs;

    // Filter by category
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(blog => blog.category === selectedCategory);
    }

    // Get available subcategories for selected category
    const subCatsSet = new Set(filtered.map(blog => blog.subCategory).filter(Boolean));
    const subCats = Array.from(subCatsSet);
    setAvailableSubCategories(subCats);

    // Filter by subcategories
    if (selectedSubCategories.length > 0) {
      filtered = filtered.filter(blog => selectedSubCategories.includes(blog.subCategory));
    }

    setFilteredBlogs(filtered);
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setSelectedSubCategories([]);
    if (cat !== 'All') {
      navigate(`/categories/${cat}`);
    } else {
      navigate('/categories');
    }
  };

  const toggleSubCategory = (subCat: string) => {
    setSelectedSubCategories(prev =>
      prev.includes(subCat)
        ? prev.filter(s => s !== subCat)
        : [...prev, subCat]
    );
  };

  const clearFilters = () => {
    setSelectedSubCategories([]);
  };

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, string> = {
      'Food': '🍽️',
      'Hotels': '🏨',
      'Tourism': '🗺️',
      'Shopping': '🛍️',
      'Entertainment': '🎭',
      'Travel': '✈️',
      'Lifestyle': '🌟',
      'Sports': '⚽',
      'Health': '💪'
    };
    return icons[category] || '📍';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-6"></div>
          <p className="text-xl text-gray-600 font-medium">Loading categories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center justify-between"
          >
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                Browse by Category
              </h1>
              <p className="text-xl text-white/90">
                Explore {filteredBlogs.length} amazing places across all categories
              </p>
            </div>
            
            {/* Desktop Filters Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="hidden lg:flex items-center gap-2 px-6 py-3 bg-white/10 backdrop-blur-md border-2 border-white/30 rounded-xl font-semibold hover:bg-white/20 transition-colors"
            >
              <Filter className="h-5 w-5" />
              {showFilters ? 'Hide Filters' : 'Show Filters'}
              {selectedSubCategories.length > 0 && (
                <span className="px-2 py-0.5 bg-white text-blue-600 text-xs rounded-full font-bold">
                  {selectedSubCategories.length}
                </span>
              )}
            </button>
          </motion.div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
            <button
              onClick={() => handleCategoryChange('All')}
              className={`flex-shrink-0 px-6 py-2.5 rounded-full font-semibold transition-all ${
                selectedCategory === 'All'
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Categories
            </button>
            {Object.keys(blogsByCategory).map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`flex-shrink-0 flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold transition-all ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span>{getCategoryIcon(cat)}</span>
                <span>{cat}</span>
                <span className="text-xs opacity-75">({blogsByCategory[cat].length})</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Blogs Grid */}
          <div className="flex-1">
            {/* Mobile Filter Button */}
            <div className="lg:hidden mb-6">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white border-2 border-gray-200 rounded-xl font-semibold hover:border-blue-500 transition-colors"
              >
                <Filter className="h-5 w-5" />
                Filters
                {selectedSubCategories.length > 0 && (
                  <span className="px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full">
                    {selectedSubCategories.length}
                  </span>
                )}
              </button>
            </div>

            {filteredBlogs.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
                  <MapPin className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">No Places Found</h3>
                <p className="text-gray-600 text-lg mb-6">Try adjusting your filters</p>
                <button
                  onClick={clearFilters}
                  className="px-6 py-3 bg-blue-600 text-white rounded-full font-semibold hover:bg-blue-700 transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
                  {filteredBlogs.map((blog, index) => (
                    <motion.div
                      key={blog.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ delay: index * 0.05, duration: 0.4 }}
                      whileHover={{ y: -8, scale: 1.02 }}
                      className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300"
                    >
                      <Link to={`/blog/${blog.id}`} className="block h-full">
                        <div className="relative aspect-[4/3] overflow-hidden">
                          <img
                            src={getImageUrl(blog.coverImageUrl)}
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = 'https://via.placeholder.com/400x300?text=Image+Not+Available';
                            }}
                            alt={blog.title}
                            className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                          />
                          <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-bold shadow-lg">
                            {blog.category}
                          </div>
                          {blog.subCategory && (
                            <div className="absolute top-3 right-3 bg-blue-600 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg">
                              {blog.subCategory}
                            </div>
                          )}
                        </div>
                        <div className="p-5">
                          <h3 className="font-bold text-lg mb-2 line-clamp-2 hover:text-blue-600 transition-colors">
                            {blog.title}
                          </h3>
                          <p className="text-sm text-gray-600 mb-3 line-clamp-2">{blog.summary}</p>
                          <div className="flex items-center justify-between text-sm mb-2">
                            <span className="font-semibold text-gray-800 flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {blog.cityName}
                            </span>
                            {blog.ratingsCount > 0 && (
                              <span className="text-yellow-500 font-bold flex items-center gap-1">
                                ★ {blog.averageRating.toFixed(1)}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-xs text-gray-500 pt-3 border-t border-gray-100">
                            <span className="flex items-center gap-1">
                              <Eye className="h-3 w-3" />
                              {blog.views}
                            </span>
                            <span className="flex items-center gap-1">
                              <Heart className="h-3 w-3" />
                              {blog.likesCount}
                            </span>
                            <span className="flex items-center gap-1">
                              <MessageCircle className="h-3 w-3" />
                              {blog.commentsCount}
                            </span>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Filters Sidebar */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="lg:w-80 flex-shrink-0"
              >
                <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <Filter className="h-5 w-5" />
                      Filters
                    </h3>
                    {selectedSubCategories.length > 0 && (
                      <button
                        onClick={clearFilters}
                        className="text-sm text-blue-600 hover:text-blue-700 font-semibold"
                      >
                        Clear All
                      </button>
                    )}
                  </div>

                  {/* Subcategories Filter */}
                  {availableSubCategories.length > 0 && (
                    <div className="mb-6">
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center justify-between">
                        Subcategories
                        <span className="text-xs text-gray-500">
                          ({availableSubCategories.length})
                        </span>
                      </h4>
                      <div className="space-y-2 max-h-96 overflow-y-auto">
                        {availableSubCategories.map((subCat) => (
                          <label
                            key={subCat}
                            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                          >
                            <input
                              type="checkbox"
                              checked={selectedSubCategories.includes(subCat)}
                              onChange={() => toggleSubCategory(subCat)}
                              className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700 flex-1">{subCat}</span>
                            <span className="text-xs text-gray-500">
                              ({allBlogs.filter(b => b.subCategory === subCat && (selectedCategory === 'All' || b.category === selectedCategory)).length})
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Active Filters */}
                  {selectedSubCategories.length > 0 && (
                    <div className="pt-4 border-t border-gray-200">
                      <h4 className="font-semibold text-gray-900 mb-3 text-sm">Active Filters</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedSubCategories.map((subCat) => (
                          <button
                            key={subCat}
                            onClick={() => toggleSubCategory(subCat)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold hover:bg-blue-200 transition-colors"
                          >
                            {subCat}
                            <X className="h-3 w-3" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default AllCategoriesPage;
