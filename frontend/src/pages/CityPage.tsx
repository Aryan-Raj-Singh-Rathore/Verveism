import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Calendar, User, ArrowRight, Search, Filter, ArrowLeft, Eye, Heart, MessageCircle } from 'lucide-react';
import { BlogSummary, blogsAPI, citiesAPI, City } from '../services/api';
import { formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router-dom';
import BlogPreviewModal from '../components/BlogPreviewModal';
import PlaceFeedbackForm from '../components/PlaceFeedbackForm';
import toast from 'react-hot-toast';
import { getImageUrl } from '../utils/imageUtils';

const CityPage: React.FC = () => {
  const { cityName } = useParams<{ cityName: string }>();
  const [cityBlogs, setCityBlogs] = useState<BlogSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cityNotFound, setCityNotFound] = useState(false);
  const [city, setCity] = useState<City | null>(null);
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
      <div className="min-h-screen bg-gray-50">
        {/* Back Button */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link
            to="/"
            className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors group"
          >
            <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-16">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">City Not Found</h1>
            <p className="text-gray-600 mb-8">We don't have any blogs for {cityName || 'this city'} yet.</p>
            <p className="text-gray-500 mb-8">But you can help us by suggesting places to visit!</p>
          </div>

          {/* Feedback Form for new cities */}
          {cityName && (
            <div className="max-w-2xl mx-auto">
              <div className="bg-white rounded-2xl shadow-xl p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  Suggest a Place in {cityName}
                </h2>
                <p className="text-gray-600 mb-6">
                  Know a great place in {cityName}? Help us expand our coverage by suggesting it!
                </p>
                <PlaceFeedbackForm 
                  cityName={cityName} 
                  onSubmit={() => {
                    toast.success('Thank you for your suggestion! We\'ll review it soon.');
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Back Button */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Link
          to="/"
          className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors group"
        >
          <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Home</span>
        </Link>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl font-bold text-gray-900 mb-4"
        >
          Explore {city?.name}
        </motion.h1>
        <p className="text-gray-600 mb-12">{cityBlogs.length} amazing places to discover</p>

        {cityBlogs.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg mb-4">No blogs available for this city yet</p>
            <p className="text-gray-400">Be the first to share a story!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {cityBlogs.map((blog, index) => (
              <motion.div
                key={blog.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
              >
                <Link
                  to={`/blog/${blog.id}`}
                  className="block group"
                >
                  <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 h-full">
                    <div className="relative overflow-hidden aspect-video">
                      <img
                        src={getImageUrl(blog.coverImageUrl)}
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = 'https://via.placeholder.com/400x300?text=Image+Not+Available';
                        }}
                        alt={blog.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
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

        {/* Feedback Form for existing cities */}
        {cityName && (
          <div className="mt-16 max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Suggest Another Place in {city?.name || cityName}
              </h2>
              <p className="text-gray-600 mb-6">
                Know another great place in {city?.name || cityName}? Help us expand our coverage by suggesting it!
              </p>
              <PlaceFeedbackForm 
                cityName={cityName} 
                onSubmit={() => {
                  toast.success('Thank you for your suggestion! We\'ll review it soon.');
                }}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default CityPage;
