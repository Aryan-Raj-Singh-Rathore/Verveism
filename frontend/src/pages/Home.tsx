import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Heart, MapPin, X, Navigation } from 'lucide-react';
import { BlogSummary, blogsAPI, citiesAPI } from '../services/api';
import { useCity } from '../contexts/CityContext';
import toast from 'react-hot-toast';
import { getImageUrl } from '../utils/imageUtils';

const Home: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [allBlogs, setAllBlogs] = useState<BlogSummary[]>([]);
  const [blogsByCategory, setBlogsByCategory] = useState<Record<string, BlogSummary[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [showHero, setShowHero] = useState(true);
  const [detectedCity, setDetectedCity] = useState<string>('');
  const [showLocationModal, setShowLocationModal] = useState(true);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const { setSelectedCity, setCategories, clearCity, selectedCity } = useCity();
  const navigate = useNavigate();

  // Detect user's location and get city name
  const detectUserLocation = async () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      setShowLocationModal(false);
      return;
    }

    setIsDetectingLocation(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          // First try with zoom 8 for broader area (district level)
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=8&addressdetails=1`,
            {
              headers: {
                'Accept-Language': 'en'
              }
            }
          );
          const data = await response.json();
          
          console.log('Geocoding response:', data.address); // Debug log
          
          // For India, prioritize state_district which gives district names like "Pune District"
          // Then clean it up to remove "District" suffix
          let cityName = data.address?.state_district || 
                        data.address?.city || 
                        data.address?.county ||
                        'Unknown';
          
          // Clean up the city name - remove "District" suffix if present
          if (cityName.includes('District')) {
            cityName = cityName.replace(/\s*District\s*/gi, '').trim();
          }
          
          // Remove any subdivision or locality suffixes
          if (cityName.includes('Subdivision')) {
            cityName = cityName.split('Subdivision')[0].trim();
          }
          
          console.log('Detected city:', cityName); // Debug log
          
          // If we couldn't get a proper city/district name
          if (cityName === 'Unknown' || !cityName) {
            console.log('Could not detect city/district');
            const locationName = data.address?.state || 'Unknown';
            toast.error(`Could only detect state: ${locationName}. Please search for your city.`);
            setShowLocationModal(false);
            setIsDetectingLocation(false);
            return;
          }
          
          setDetectedCity(cityName);
          setSearchQuery(cityName);
          setShowLocationModal(false);
          setIsDetectingLocation(false);
          
          // Automatically search for the detected city
          performSearch(cityName);
          
          toast.success(`Location detected: ${cityName}`);
        } catch (error: any) {
          console.error('Failed to get city name from coordinates', error);
          const errorMessage = error.response?.data?.message || 'Unable to detect your city. Please try searching manually.';
          toast.error(errorMessage);
          setShowLocationModal(false);
          setIsDetectingLocation(false);
        }
      },
      (error) => {
        console.error('Error getting location:', error);
        setIsDetectingLocation(false);
        setShowLocationModal(false);
        
        if (error.code === error.PERMISSION_DENIED) {
          toast.error('Location access denied. You can manually search for your city.');
        } else {
          toast.error('Failed to get your location');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  const handleAllowLocation = () => {
    detectUserLocation();
  };

  const handleSkipLocation = () => {
    setShowLocationModal(false);
    toast('You can search for your city manually', { icon: 'ℹ️' });
  };

  // Fetch all blogs from all cities on initial load
  const fetchAllBlogs = async () => {
    setIsLoading(true);
    try {
      const cities = await citiesAPI.getAll();
      let fetchedBlogs: BlogSummary[] = [];
      
      for (const city of cities) {
        const cityBlogs = await blogsAPI.getBlogsByCity(city.id);
        fetchedBlogs = [...fetchedBlogs, ...cityBlogs];
      }
      
      setAllBlogs(fetchedBlogs);
      
      // Group all blogs by category
      const grouped = fetchedBlogs.reduce((acc, blog) => {
        if (!acc[blog.category]) acc[blog.category] = [];
        acc[blog.category].push(blog);
        return acc;
      }, {} as Record<string, BlogSummary[]>);
      
      setBlogsByCategory(grouped);
      setCategories(Object.keys(grouped));
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to load blogs. Please refresh the page.';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const performSearch = async (cityName: string) => {
    if (!cityName.trim()) return;

    setIsLoading(true);
    try {
      // Search for the city
      const cities = await citiesAPI.getAll();
      const city = cities.find(c => c.name.toLowerCase() === cityName.toLowerCase());
      
      if (!city) {
        // Navigate to NotFoundPage with the city name
        navigate(`/city/${cityName}`);
        setIsLoading(false);
        return;
      }

      // Navigate to city page using city name
      navigate(`/city/${city.name}`);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'City not found. Please try a different city name.';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    clearCity();
    setShowHero(true);
    fetchAllBlogs(); // Load all blogs on mount

    // Listen for navbar search events
    const handleNavbarSearch = (e: any) => {
      const cityName = e.detail;
      setSearchQuery(cityName);
      performSearch(cityName);
    };

    window.addEventListener('navbarSearch', handleNavbarSearch);
    return () => window.removeEventListener('navbarSearch', handleNavbarSearch);
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(searchQuery);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setBlogsByCategory({});
    clearCity();
    setShowHero(true);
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
      {/* Hero Section with Search */}
      {showHero && (
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative h-[70vh] min-h-[500px] max-h-[800px] flex items-center justify-center overflow-hidden"
        >
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: 'url(https://images.unsplash.com/photo-1514565131-fce0801e5785?w=1920&q=80)',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70"></div>
          <div className="relative z-10 text-center px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
            <motion.h1
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-4 sm:mb-6 leading-tight"
            >
              Discover Your City
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400">
                Like Never Before
              </span>
            </motion.h1>
            <motion.p
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="text-white/90 text-base sm:text-lg md:text-xl max-w-3xl mx-auto leading-relaxed"
            >
              From hidden gems to heritage walks, trendy cafes to local favorites—we bring you
              the coolest places and activities that make your city special.
            </motion.p>
          </div>
        </motion.section>
      )}

      {/* Category-based Blog Sections */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading blogs...</p>
          </div>
        ) : (
          <>
            {Object.keys(blogsByCategory).map((category) => (
              <section key={category} id={`category-${category.toLowerCase()}`} className="mb-16">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-3xl font-bold text-gray-900">{category}</h2>
                  <div className="flex items-center space-x-2">
                    <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                      Filters
                    </button>
                    <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                      No of People
                    </button>
                    <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                      Price Range
                    </button>
                    <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                      Offers
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                  {blogsByCategory[category].slice(0, 8).map((blog) => (
                    <motion.div
                      key={blog.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ y: -8, scale: 1.02 }}
                      className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300"
                    >
                      <Link
                        to={`/blog/${blog.id}`}
                        className="block h-full"
                      >
                        <div className="relative aspect-[4/3] overflow-hidden">
                          {blog.coverImageUrl ? (
                            <img
                              src={getImageUrl(blog.coverImageUrl)}
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src = 'https://via.placeholder.com/400x300?text=Image+Not+Available';
                              }}
                              alt={blog.title}
                              className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center">
                              <MapPin className="h-16 w-16 text-white opacity-50" />
                            </div>
                          )}
                          <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-bold shadow-lg">
                            {blog.category}
                          </div>
                          <button className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm p-2 rounded-full hover:bg-red-50 transition-colors shadow-lg">
                            <Heart className="h-4 w-4 text-red-500" />
                          </button>
                        </div>
                        <div className="p-4 sm:p-5">
                          <h3 className="font-bold text-base sm:text-lg mb-2 line-clamp-2 hover:text-red-600 transition-colors">{blog.title}</h3>
                          <p className="text-xs sm:text-sm text-gray-600 mb-3 line-clamp-2">{blog.summary}</p>
                          <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
                            <span className="font-semibold text-gray-800 flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {blog.cityName}
                            </span>
                            <span className="text-yellow-500 font-bold flex items-center gap-1">
                              ★ 4.5
                            </span>
                          </div>
                          <div className="text-xs text-gray-500 truncate">
                            By {blog.authorName}
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </section>
            ))}
          </>
        )}
      </div>

      {/* Modern Location Permission Modal */}
      <AnimatePresence>
        {showLocationModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 relative overflow-hidden"
            >
              {/* Decorative Background */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl -z-10"></div>
              
              <div className="text-center">
                {/* Icon */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring" }}
                  className="mx-auto w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-6 shadow-lg"
                >
                  <Navigation className="h-10 w-10 text-white" />
                </motion.div>

                {/* Title */}
                <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                  Enable Location
                </h3>

                {/* Description */}
                <p className="text-gray-600 text-base mb-8 leading-relaxed">
                  Allow us to access your location to show you the best blogs and places near you
                </p>

                {/* Buttons */}
                <div className="flex flex-col gap-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleAllowLocation}
                    disabled={isDetectingLocation}
                    className="w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isDetectingLocation ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        <span>Detecting Location...</span>
                      </>
                    ) : (
                      <>
                        <MapPin className="h-5 w-5" />
                        <span>Allow Location Access</span>
                      </>
                    )}
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSkipLocation}
                    disabled={isDetectingLocation}
                    className="w-full px-6 py-4 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Skip for Now
                  </motion.button>
                </div>

                {/* Privacy Note */}
                <p className="text-xs text-gray-500 mt-6">
                  🔒 Your location data is only used to enhance your experience and is never shared
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Home;
