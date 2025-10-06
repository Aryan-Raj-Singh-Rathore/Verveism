import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Eye, Heart, MessageCircle, Calendar, User, Search, BookOpen, Film, Utensils, Gamepad2, Globe } from 'lucide-react';
import { BlogSummary, blogsAPI, citiesAPI, City } from '../services/api';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import CityHeroCarousel from '../components/CityHeroCarousel';
import BlogPreviewModal from '../components/BlogPreviewModal';

const categoryIcons: { [key: string]: React.ElementType } = {
  Tech: BookOpen,
  Entertainment: Film,
  Food: Utensils,
  Gaming: Gamepad2,
  Travel: Globe,
};

const CityBlogs: React.FC = () => {
  const { cityId } = useParams<{ cityId: string }>();
  const [blogs, setBlogs] = useState<BlogSummary[]>([]);
  const [city, setCity] = useState<City | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedBlog, setSelectedBlog] = useState<BlogSummary | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    if (cityId) {
      fetchBlogs();
      fetchCityInfo();
    }
  }, [cityId]); // fetchBlogs and fetchCityInfo are stable

  const fetchBlogs = async () => {
    if (!cityId) return;
    
    try {
      const data = await blogsAPI.getBlogsByCity(parseInt(cityId));
      const sortedBlogs = data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setBlogs(sortedBlogs);
      
      // Extract unique categories
      const uniqueCategories = Array.from(new Set(data.map(blog => blog.category)));
      setCategories(uniqueCategories);
    } catch (error) {
      toast.error('Failed to fetch blogs');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCityInfo = async () => {
    try {
      const cities = await citiesAPI.getAll();
      console.log('All cities:', cities);
      const currentCity = cities.find(c => c.id === parseInt(cityId!));
      console.log('Current city:', currentCity);
      console.log('City images:', currentCity?.images);
      setCity(currentCity || null);
    } catch (error) {
      console.error('Failed to fetch city info:', error);
    }
  };

  const filteredBlogs = blogs.filter(blog =>
    blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    blog.summary.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const latestBlogs = blogs.slice(0, 2);

  const blogsByCategory = React.useMemo(() => {
    const grouped: { [key: string]: BlogSummary[] } = {};
    filteredBlogs.forEach(blog => {
      if (!grouped[blog.category]) {
        grouped[blog.category] = [];
      }
      grouped[blog.category].push(blog);
    });
    return grouped;
  }, [filteredBlogs]);

  const handleBlogClick = (blog: BlogSummary) => {
    setSelectedBlog(blog);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedBlog(null);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5
      }
    }
  };

  return (
    <div className="min-h-screen">
      {/* Back Button */}
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors group"
        >
          <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Cities</span>
        </Link>
      </div>

      {/* Hero Carousel */}
      {city && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <CityHeroCarousel 
            images={city.images || []} 
            cityName={city.name}
            autoPlayInterval={5000}
          />
        </motion.div>
      )}

      {/* Search Bar */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="max-w-2xl mx-auto mb-12"
      >
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Search blogs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white/80 backdrop-blur-lg border border-white/20 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-700 placeholder-gray-500 shadow-lg"
          />
        </div>
      </motion.div>

      {/* Latest Posts Section */}
      {latestBlogs.length > 0 && (
        <section className="mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <h2 className="text-4xl font-bold text-gray-800 mb-2">Latest from {city?.name}</h2>
            <p className="text-gray-600">Fresh stories from this city</p>
          </motion.div>

          <div className={`grid ${latestBlogs.length === 1 ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'} gap-8 mb-12`}>
            {latestBlogs.map((blog, index) => (
              <motion.div
                key={blog.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.2, duration: 0.5 }}
              >
                <div
                  onClick={() => handleBlogClick(blog)}
                  className="block group cursor-pointer"
                >
                  <div className="relative h-96 rounded-3xl overflow-hidden shadow-2xl">
                    <img
                      src={blog.coverImageUrl}
                      alt={blog.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
                    
                    {/* Badges */}
                    <div className="absolute top-6 left-6 flex gap-3">
                      <span className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm font-bold rounded-full shadow-lg">
                        {blog.category}
                      </span>
                      <span className="px-4 py-2 bg-red-500 text-white text-sm font-bold rounded-full shadow-lg animate-pulse">
                        NEW
                      </span>
                    </div>

                    {/* Content */}
                    <div className="absolute bottom-0 left-0 right-0 p-8">
                      <h3 className="text-3xl font-bold text-white mb-3 group-hover:text-blue-300 transition-colors">
                        {blog.title}
                      </h3>
                      <p className="text-gray-200 text-lg mb-4 line-clamp-2">
                        {blog.summary}
                      </p>
                      <div className="flex items-center justify-between text-white/90">
                        <div className="flex items-center gap-3">
                          <span className="w-10 h-10 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full flex items-center justify-center text-white font-bold">
                            {blog.authorName.charAt(0).toUpperCase()}
                          </span>
                          <span className="font-medium">{blog.authorName}</span>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="flex items-center gap-1">
                            <Eye className="h-4 w-4 text-blue-300" />
                            {blog.views}
                          </span>
                          <span className="flex items-center gap-1">
                            <Heart className="h-4 w-4 text-pink-300" />
                            {blog.likesCount}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Category Filter Buttons */}
      {categories.length > 0 && (
        <section className="mb-16">
          <motion.h2
            className="text-2xl font-bold text-gray-800 mb-6 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Browse by Category
          </motion.h2>
          <div className="flex flex-wrap gap-3 mb-8">
            <motion.button
              onClick={() => setSelectedCategory(null)}
              className={`px-6 py-3 rounded-full font-semibold transition-all duration-300 ${
                !selectedCategory
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/50'
                  : 'bg-white text-gray-700 hover:bg-gray-100 hover:shadow-md'
              }`}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
            >
              All ({filteredBlogs.length})
            </motion.button>
            {categories.map((category) => {
              const Icon = categoryIcons[category] || BookOpen;
              const count = filteredBlogs.filter(blog => blog.category === category).length;
              return (
                <motion.button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all duration-300 ${
                    selectedCategory === category
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/50'
                      : 'bg-white text-gray-700 hover:bg-gray-100 hover:shadow-md'
                  }`}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Icon className="h-5 w-5" />
                  {category} ({count})
                </motion.button>
              );
            })}
          </div>
        </section>
      )}

      {/* Blogs Grid */}
      {!selectedCategory ? (
        // Show blogs grouped by category
        categories.map((category, catIndex) => {
          const Icon = categoryIcons[category] || BookOpen;
          const categoryBlogs = blogsByCategory[category] || [];
          
          return (
            <div key={category} className="mb-20">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: catIndex * 0.1 }}
                className="flex items-center gap-4 mb-8"
              >
                <div className="p-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl">
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold text-gray-800">{category}</h2>
                  <p className="text-gray-600">{categoryBlogs.length} stories</p>
                </div>
              </motion.div>

              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-4 md:px-0"
              >
                {categoryBlogs.map((blog) => (
                  <motion.div
                    key={blog.id}
                    variants={itemVariants}
                    whileHover={{ scale: 1.02, y: -5 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div
                      onClick={() => handleBlogClick(blog)}
                      className="block bg-white/60 backdrop-blur-sm rounded-2xl overflow-hidden border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 group h-full cursor-pointer"
                    >
                      <div className="flex flex-col h-full">
                        {blog.coverImageUrl && (
                          <div className="w-full h-48 overflow-hidden">
                            <img 
                              src={blog.coverImageUrl} 
                              alt={blog.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        )}
                        
                        <div className="p-6 flex flex-col flex-grow">
                          <h3 className="text-xl font-semibold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors line-clamp-2">
                            {blog.title}
                          </h3>
                        
                          <div className="mb-4">
                            <span className="inline-block bg-blue-100 text-blue-800 text-xs font-semibold mr-2 px-2.5 py-0.5 rounded-full">
                              {blog.category}
                            </span>
                          </div>
                          <p className="text-gray-600 mb-4 flex-grow line-clamp-3">
                            {blog.summary}
                          </p>

                          <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                            <div className="flex items-center space-x-1">
                              <User className="h-4 w-4" />
                              <span>{blog.authorName}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Calendar className="h-4 w-4" />
                              <span>{formatDistanceToNow(new Date(blog.createdAt), { addSuffix: true })}</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                            <div className="flex items-center space-x-4 text-sm text-gray-500">
                              <div className="flex items-center space-x-1">
                                <Eye className="h-4 w-4" />
                                <span>{blog.views}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Heart className="h-4 w-4" />
                                <span>{blog.likesCount}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <MessageCircle className="h-4 w-4" />
                                <span>{blog.commentsCount}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          );
        })
      ) : (
        // Show filtered blogs for selected category
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-4 md:px-0"
        >
          {filteredBlogs.length > 0 ? (
            filteredBlogs.map((blog) => (
              <motion.div
                key={blog.id}
                variants={itemVariants}
                whileHover={{ scale: 1.02, y: -5 }}
                whileTap={{ scale: 0.98 }}
              >
                <div
                  onClick={() => handleBlogClick(blog)}
                  className="block bg-white/60 backdrop-blur-sm rounded-2xl overflow-hidden border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 group h-full cursor-pointer"
                >
                  <div className="flex flex-col h-full">
                    {/* Cover Image */}
                    {blog.coverImageUrl && (
                      <div className="w-full h-48 overflow-hidden">
                        <img 
                          src={blog.coverImageUrl} 
                          alt={blog.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    
                    <div className="p-6 flex flex-col flex-grow">
                      <h3 className="text-xl font-semibold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors line-clamp-2">
                        {blog.title}
                      </h3>
                    
                    <div className="mb-4">
                      <span className="inline-block bg-blue-100 text-blue-800 text-xs font-semibold mr-2 px-2.5 py-0.5 rounded-full">
                        {blog.category}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-4 flex-grow line-clamp-3">
                      {blog.summary}
                    </p>

                    <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                      <div className="flex items-center space-x-1">
                        <User className="h-4 w-4" />
                        <span>{blog.authorName}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDistanceToNow(new Date(blog.createdAt), { addSuffix: true })}</span>
                      </div>
                    </div>

                      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Eye className="h-4 w-4" />
                            <span>{blog.views}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Heart className="h-4 w-4" />
                            <span>{blog.likesCount}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <MessageCircle className="h-4 w-4" />
                            <span>{blog.commentsCount}</span>
                          </div>
                        </div>
                        <div className="text-blue-600 text-sm font-medium group-hover:text-blue-700 transition-colors">
                          Read More →
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-full text-center py-12"
            >
              <div className="text-gray-500 mb-4">
                <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                {searchTerm ? (
                  <>
                    <p className="text-lg">No blogs found matching "{searchTerm}"</p>
                    <p className="text-sm">Try a different search term</p>
                  </>
                ) : (
                  <>
                    <p className="text-lg">No blogs available for this city yet</p>
                    <p className="text-sm">Be the first to share a story!</p>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Blog Preview Modal */}
      <BlogPreviewModal
        blog={selectedBlog}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default CityBlogs;
