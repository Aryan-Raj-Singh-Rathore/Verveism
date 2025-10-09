import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { MapPin, Calendar, User, ArrowRight, Search, Filter, ArrowLeft, Eye, Heart, MessageCircle, TrendingUp, Clock, Sparkles } from 'lucide-react';
import { BlogSummary, blogsAPI, citiesAPI, City } from '../services/api';
import { formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router-dom';
import BlogPreviewModal from '../components/BlogPreviewModal';
import PlaceFeedbackForm from '../components/PlaceFeedbackForm';
import CityHeroCarousel from '../components/CityHeroCarousel';
import StarRating from '../components/StarRating';
import toast from 'react-hot-toast';
import { getImageUrl } from '../utils/imageUtils';

const CityPage: React.FC = () => {
  const { cityName } = useParams<{ cityName: string }>();
  const [cityBlogs, setCityBlogs] = useState<BlogSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cityNotFound, setCityNotFound] = useState(false);
  const [city, setCity] = useState<City | null>(null);
  const [showSuggestionForm, setShowSuggestionForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  useEffect(() => {
    const fetchCityData = async () => {
      if (!cityName) return;

      try {
        setIsLoading(true);
        setCityNotFound(false);

        // Get all cities and find the matching one
        const cities = await citiesAPI.getAll();
        const cityData = cities.find(c => c.name.toLowerCase() === cityName.toLowerCase());
        
        if (!cityData) {
          setCityNotFound(true);
          return;
        }

        setCity(cityData);

        const blogs = await blogsAPI.getBlogsByCity(cityData.id);
        setCityBlogs(blogs);

      } catch (error: any) {
        console.error('Failed to load city data', error);
        setCityNotFound(true);
        const errorMessage = error.response?.data?.message || 'City not found or failed to load city data.';
        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCityData();
  }, [cityName]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-lg font-semibold text-gray-700">Searching for {cityName}...</p>
        </div>
      </div>
    );
  }

  if (cityNotFound) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
        {/* Floating Back Button */}
        <div className="fixed top-6 left-6 z-50">
          <Link
            to="/"
            className="inline-flex items-center space-x-2 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 group hover:scale-105"
          >
            <ArrowLeft className="h-5 w-5 text-gray-700 group-hover:-translate-x-1 transition-transform" />
            <span className="text-gray-700 font-medium">Home</span>
          </Link>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          {/* Not Found Hero Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="w-32 h-32 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl"
            >
              <MapPin className="h-16 w-16 text-white" />
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="text-5xl md:text-6xl font-bold text-gray-900 mb-6"
            >
              City Not Found
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="text-xl md:text-2xl text-gray-600 mb-4"
            >
              We don't have any blogs for <span className="font-bold text-blue-600">{cityName || 'this city'}</span> yet.
            </motion.p>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="text-lg text-gray-500"
            >
              But you can help us by suggesting amazing places to visit!
            </motion.p>
          </motion.div>

          {/* Feedback Form for new cities */}
          {cityName && (
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              className="max-w-3xl mx-auto"
            >
              <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 border-2 border-blue-100">
                <div className="text-center mb-8">
                  <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Sparkles className="h-10 w-10 text-white" />
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
                    Suggest a Place in {cityName}
                  </h2>
                  <p className="text-gray-600 text-lg">
                    Know a great place in {cityName}? Help us expand our coverage by suggesting it!
                  </p>
                </div>
                <PlaceFeedbackForm 
                  cityName={cityName} 
                  onSubmit={() => {
                    toast.success('Thank you for your suggestion! We\'ll review it soon.');
                  }}
                />
              </div>
            </motion.div>
          )}
        </div>
      </div>
    );
  }

  // Filter blogs based on search query
  const filteredBlogs = searchQuery.trim()
    ? cityBlogs.filter(blog => 
        blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blog.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blog.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blog.subCategory.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blog.location.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : cityBlogs;

  // Sort blogs by date for latest stories
  const latestBlogs = [...filteredBlogs].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ).slice(0, 3);

  const popularBlogs = [...filteredBlogs].sort((a, b) => b.views - a.views).slice(0, 3);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Floating Back Button */}
      <div className="fixed top-6 left-6 z-50">
        <Link
          to="/"
          className="inline-flex items-center space-x-2 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 group hover:scale-105"
        >
          <ArrowLeft className="h-5 w-5 text-gray-700 group-hover:-translate-x-1 transition-transform" />
          <span className="text-gray-700 font-medium">Home</span>
        </Link>
      </div>

      {/* Full-Width Hero Carousel Section */}
      <div className="w-full">
        <CityHeroCarousel 
          images={city?.images || []} 
          cityName={city?.name || cityName || ''}
          onSearch={handleSearch}
        />
      </div>

      {/* Latest Stories Section */}
      {latestBlogs.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-12"
          >
            <div className="flex items-center gap-3 mb-4">
              <Sparkles className="h-8 w-8 text-yellow-500" />
              <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Latest Stories
              </h2>
            </div>
            <p className="text-gray-600 text-lg">Fresh experiences and discoveries from {city?.name}</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {latestBlogs.map((blog, index) => (
              <motion.div
                key={blog.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15, duration: 0.6 }}
                whileHover={{ y: -10 }}
              >
                <Link to={`/blog/${blog.id}`} className="block group h-full">
                  <div className="bg-white rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 h-full border-2 border-transparent hover:border-blue-200">
                    <div className="relative overflow-hidden aspect-video">
                      <img
                        src={getImageUrl(blog.coverImageUrl)}
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = 'https://via.placeholder.com/400x300?text=Image+Not+Available';
                        }}
                        alt={blog.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <div className="absolute top-4 right-4">
                        <span className="px-3 py-1 bg-gradient-to-r from-green-400 to-blue-500 text-white text-xs font-bold rounded-full shadow-lg flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          NEW
                        </span>
                      </div>
                      <div className="absolute top-4 left-4">
                        <span className="px-4 py-2 bg-white/90 backdrop-blur-sm text-gray-900 text-sm font-bold rounded-full shadow-lg">
                          {blog.category}
                        </span>
                      </div>
                    </div>
                    <div className="p-5">
                      <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                        {blog.title}
                      </h3>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{blog.summary}</p>
                      
                      {/* Rating */}
                      {blog.ratingsCount > 0 && (
                        <div className="mb-4">
                          <StarRating 
                            rating={blog.averageRating} 
                            size="sm"
                          />
                          <span className="text-xs text-gray-500 ml-1">({blog.ratingsCount})</span>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDistanceToNow(new Date(blog.createdAt), { addSuffix: true })}
                        </span>
                        <span className="flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {blog.views}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-500 pt-3 border-t border-gray-100">
                        <span className="flex items-center gap-1">
                          <Heart className="h-4 w-4 text-red-400" />
                          {blog.likesCount}
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageCircle className="h-4 w-4 text-blue-400" />
                          {blog.commentsCount}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Trending Section */}
      {popularBlogs.length > 0 && (
        <section className="bg-gradient-to-br from-blue-50 to-purple-50 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mb-12"
            >
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="h-8 w-8 text-orange-500" />
                <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-orange-500 to-pink-600 bg-clip-text text-transparent">
                  Trending Now
                </h2>
              </div>
              <p className="text-gray-600 text-lg">Most popular destinations in {city?.name}</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {popularBlogs.map((blog, index) => (
                <motion.div
                  key={blog.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15, duration: 0.6 }}
                  whileHover={{ scale: 1.05 }}
                >
                  <Link to={`/blog/${blog.id}`} className="block group">
                    <div className="bg-white rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 border-2 border-transparent hover:border-orange-200">
                      <div className="relative overflow-hidden aspect-video">
                        <img
                          src={getImageUrl(blog.coverImageUrl)}
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = 'https://via.placeholder.com/400x300?text=Image+Not+Available';
                          }}
                          alt={blog.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                        <div className="absolute top-4 right-4">
                          <span className="px-3 py-1 bg-gradient-to-r from-orange-400 to-red-500 text-white text-xs font-bold rounded-full shadow-lg flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            #{index + 1}
                          </span>
                        </div>
                        <div className="absolute bottom-4 left-4 right-4">
                          <h3 className="text-white font-bold text-lg mb-2 line-clamp-2 drop-shadow-lg">
                            {blog.title}
                          </h3>
                          
                          {/* Rating with white stars for dark background */}
                          {blog.ratingsCount > 0 && (
                            <div className="mb-2">
                              <div className="flex items-center gap-1">
                                <div className="flex items-center">
                                  {[...Array(5)].map((_, i) => {
                                    const isFilled = i < Math.floor(blog.averageRating);
                                    const isHalf = i === Math.floor(blog.averageRating) && blog.averageRating % 1 >= 0.5;
                                    return (
                                      <svg key={i} className={`h-4 w-4 ${isFilled ? 'text-yellow-400 fill-yellow-400' : isHalf ? 'text-yellow-400' : 'text-white/40 fill-white/40'}`} viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                                      </svg>
                                    );
                                  })}
                                </div>
                                <span className="text-sm font-semibold text-white ml-1">
                                  {blog.averageRating.toFixed(1)} ({blog.ratingsCount})
                                </span>
                              </div>
                            </div>
                          )}

                          <div className="flex items-center gap-4 text-white/90 text-sm">
                            <span className="flex items-center gap-1">
                              <Eye className="h-4 w-4" />
                              {blog.views}
                            </span>
                            <span className="flex items-center gap-1">
                              <Heart className="h-4 w-4" />
                              {blog.likesCount}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* All Places Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            {searchQuery ? 'Search Results' : 'All Places to Visit'}
          </h2>
          <p className="text-gray-600 text-lg">
            {searchQuery 
              ? `Found ${filteredBlogs.length} result${filteredBlogs.length !== 1 ? 's' : ''} for "${searchQuery}"`
              : `${cityBlogs.length} amazing places to discover`
            }
          </p>
        </motion.div>

        {filteredBlogs.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center py-20 bg-white rounded-3xl shadow-xl"
          >
            <div className="max-w-md mx-auto">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="h-10 w-10 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                {searchQuery ? 'No results found' : 'No places yet'}
              </h3>
              <p className="text-gray-500 text-lg mb-2">
                {searchQuery 
                  ? `No blogs match "${searchQuery}". Try different keywords.`
                  : 'No blogs available for this city yet'
                }
              </p>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
                >
                  Clear Search
                </button>
              )}
              {!searchQuery && <p className="text-gray-400">Be the first to share a story!</p>}
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredBlogs.map((blog, index) => (
              <motion.div
                key={blog.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ delay: (index % 9) * 0.1, duration: 0.6 }}
                whileHover={{ y: -8 }}
              >
                <Link to={`/blog/${blog.id}`} className="block group h-full">
                  <div className="bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 h-full">
                    <div className="relative overflow-hidden aspect-video">
                      <img
                        src={getImageUrl(blog.coverImageUrl)}
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = 'https://via.placeholder.com/400x300?text=Image+Not+Available';
                        }}
                        alt={blog.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <div className="absolute top-4 left-4">
                        <span className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm font-bold rounded-full shadow-lg">
                          {blog.category}
                        </span>
                      </div>
                    </div>
                    <div className="p-6">
                      <h2 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                        {blog.title}
                      </h2>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-3">{blog.summary}</p>
                      
                      {/* Rating */}
                      {blog.ratingsCount > 0 && (
                        <div className="mb-3">
                          <StarRating 
                            rating={blog.averageRating} 
                            size="sm"
                          />
                          <span className="text-xs text-gray-500 ml-1">({blog.ratingsCount})</span>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          {blog.cityName}
                        </span>
                        <span>{formatDistanceToNow(new Date(blog.createdAt), { addSuffix: true })}</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500 pt-3 border-t border-gray-100">
                        <span className="flex items-center gap-1">
                          <Eye className="h-4 w-4" />
                          {blog.views}
                        </span>
                        <span className="flex items-center gap-1">
                          <Heart className="h-4 w-4" />
                          {blog.likesCount}
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageCircle className="h-4 w-4" />
                          {blog.commentsCount}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}

        {/* Suggestion Button and Form for existing cities */}
        {cityName && (
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mt-20 max-w-3xl mx-auto"
          >
            {!showSuggestionForm ? (
              <div className="text-center">
                <motion.button
                  onClick={() => setShowSuggestionForm(true)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-lg font-bold rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 group"
                >
                  <Sparkles className="h-6 w-6 group-hover:rotate-12 transition-transform" />
                  <span>Suggest a Place</span>
                  <ArrowRight className="h-6 w-6 group-hover:translate-x-1 transition-transform" />
                </motion.button>
                <p className="text-gray-500 mt-4">Know a hidden gem? Share it with us!</p>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
              >
                <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-3xl shadow-2xl p-8 md:p-12 border-2 border-blue-100">
                  <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Sparkles className="h-8 w-8 text-white" />
                    </div>
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                      Know a Hidden Gem?
                    </h2>
                    <p className="text-gray-600 text-lg mb-4">
                      Help us discover more amazing places in {city?.name || cityName}!
                    </p>
                    <button
                      onClick={() => setShowSuggestionForm(false)}
                      className="text-gray-500 hover:text-gray-700 text-sm underline transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                  <PlaceFeedbackForm 
                    cityName={cityName} 
                    onSubmit={() => {
                      toast.success('Thank you for your suggestion! We\'ll review it soon.');
                      setShowSuggestionForm(false);
                    }}
                  />
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default CityPage;
