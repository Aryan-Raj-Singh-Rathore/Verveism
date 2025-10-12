import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Heart, MapPin, X, Navigation, TrendingUp, Clock, Sparkles, Eye, MessageCircle, Calendar, AlertCircle } from 'lucide-react';
import { BlogSummary, blogsAPI, citiesAPI } from '../services/api';
import { useCity } from '../contexts/CityContext';
import StarRating from '../components/StarRating';
import BlogCarousel from '../components/BlogCarousel';
import toast from 'react-hot-toast';
import { getImageUrl } from '../utils/imageUtils';
import { formatDistanceToNow } from 'date-fns';
import PlaceFeedbackForm from '../components/PlaceFeedbackForm';

const Home: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [allBlogs, setAllBlogs] = useState<BlogSummary[]>([]);
  const [blogsByCategory, setBlogsByCategory] = useState<Record<string, BlogSummary[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [showHero, setShowHero] = useState(true);
  const [detectedCity, setDetectedCity] = useState<string>('');
  const [showLocationModal, setShowLocationModal] = useState(true);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [isFetchingBlogs, setIsFetchingBlogs] = useState(false);
  const [cityNotFound, setCityNotFound] = useState(false);
  const [searchedCityName, setSearchedCityName] = useState('');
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

  // Enhanced search function - searches through all blogs for any keyword
  const performSearch = async (query: string) => {
    if (!query.trim()) {
      toast.error('Please enter a search term');
      return;
    }

    setIsLoading(true);
    setShowHero(false);

    try {
      // Get all cities and their blogs
      const cities = await citiesAPI.getAll();
      const allCityBlogs = await Promise.all(
        cities.map(city => blogsAPI.getBlogsByCity(city.id))
      );
      
      const allBlogs = allCityBlogs.flat();
      
      // Search through all blog fields (title, summary, category, subcategory, location, city name)
      const filteredBlogs = allBlogs.filter(blog =>
        blog.title.toLowerCase().includes(query.toLowerCase()) ||
        blog.summary.toLowerCase().includes(query.toLowerCase()) ||
        blog.category.toLowerCase().includes(query.toLowerCase()) ||
        blog.subCategory.toLowerCase().includes(query.toLowerCase()) ||
        blog.location.toLowerCase().includes(query.toLowerCase()) ||
        blog.cityName.toLowerCase().includes(query.toLowerCase())
      );

      if (filteredBlogs.length > 0) {
        // Group filtered blogs by category
        const grouped = filteredBlogs.reduce((acc, blog) => {
          if (!acc[blog.category]) {
            acc[blog.category] = [];
          }
          acc[blog.category].push(blog);
          return acc;
        }, {} as Record<string, BlogSummary[]>);

        setBlogsByCategory(grouped);
        setCategories(Object.keys(grouped));
        setCityNotFound(false);
        toast.success(`Found ${filteredBlogs.length} result${filteredBlogs.length !== 1 ? 's' : ''} for "${query}"`);
      } else {
        // No results found - show not found UI
        setCityNotFound(true);
        setSearchedCityName(query);
        setBlogsByCategory({});
        setShowHero(false);
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to search. Please try again.';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch all blogs from all cities
  const fetchAllBlogs = async () => {
    // Prevent multiple simultaneous calls
    if (isFetchingBlogs) {
      console.log('Already fetching blogs, skipping...');
      return;
    }
    
    try {
      setIsLoading(true);
      setIsFetchingBlogs(true);
      console.log('Fetching all cities...');
      
      const cities = await citiesAPI.getAll();
      console.log('Cities fetched:', cities.length);
      
      if (cities.length === 0) {
        console.log('No cities found');
        setIsLoading(false);
        return;
      }

      console.log('Fetching blogs for all cities...');
      const allCityBlogs = await Promise.all(
        cities.map(async (city) => {
          try {
            const blogs = await blogsAPI.getBlogsByCity(city.id);
            console.log(`Blogs for ${city.name}:`, blogs.length);
            return blogs;
          } catch (error) {
            console.error(`Error fetching blogs for ${city.name}:`, error);
            return [];
          }
        })
      );
      
      const blogs = allCityBlogs.flat();
      console.log('Total blogs fetched:', blogs.length);
      
      setAllBlogs(blogs);

      // Group by category for initial display
      const grouped = blogs.reduce((acc, blog) => {
        if (!acc[blog.category]) {
          acc[blog.category] = [];
        }
        acc[blog.category].push(blog);
        return acc;
      }, {} as Record<string, BlogSummary[]>);

      console.log('Categories grouped:', Object.keys(grouped));
      setBlogsByCategory(grouped);
      
    } catch (error) {
      console.error('Failed to fetch blogs:', error);
      toast.error('Failed to load blogs. Please refresh the page.');
    } finally {
      setIsLoading(false);
      setIsFetchingBlogs(false);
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
  }, []); // Empty dependency array to run only once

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

  // Calculate latest and trending blogs
  const latestBlogs = [...allBlogs]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6); // Get 6 blogs for carousel (shows 2 at a time)

  const trendingBlogs = [...allBlogs]
    .sort((a, b) => b.views - a.views)
    .slice(0, 3);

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
          className="relative h-[70vh] sm:h-[80vh] md:h-[85vh] overflow-hidden"
        >
          {/* Animated Background */}
          <div className="absolute inset-0">
            <div 
              className="absolute inset-0 bg-cover bg-center bg-no-repeat animate-slow-zoom"
              style={{
                backgroundImage: 'url(https://images.unsplash.com/photo-1514565131-fce0801e5785?w=1920&q=80)',
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-purple-900/40 via-blue-900/30 to-pink-900/40"></div>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.3),rgba(255,255,255,0))]"></div>
          </div>
          
          {/* Floating Elements */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <motion.div
              animate={{ 
                y: [0, -20, 0],
                rotate: [0, 5, 0]
              }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-20 right-20 w-32 h-32 bg-gradient-to-br from-yellow-400/20 to-orange-500/20 rounded-full blur-3xl"
            />
            <motion.div
              animate={{ 
                y: [0, 30, 0],
                rotate: [0, -5, 0]
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute bottom-40 left-20 w-40 h-40 bg-gradient-to-br from-blue-400/20 to-purple-500/20 rounded-full blur-3xl"
            />
          </div>
          
          {/* Static Content Overlay */}
          <div className="absolute inset-0 flex items-center justify-center z-20">
            <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              {/* Badge */}
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
                className="inline-flex items-center gap-1.5 sm:gap-2 px-4 py-2 sm:px-6 sm:py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-full mb-6 sm:mb-8"
              >
                <span className="relative flex h-2 w-2 sm:h-3 sm:w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 sm:h-3 sm:w-3 bg-green-500"></span>
                </span>
                <span className="text-white font-semibold text-xs sm:text-sm">Explore 1000+ Places Worldwide</span>
              </motion.div>

              <motion.h1
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-black mb-4 sm:mb-6 drop-shadow-2xl px-2"
              >
                <span className="text-white">Discover</span>
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-pink-400 to-purple-400 animate-gradient">
                  Your City
                </span>
              </motion.h1>
              <motion.p
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl font-medium drop-shadow-lg mb-8 sm:mb-10 md:mb-12 text-white/90 max-w-3xl mx-auto px-4"
              >
                From hidden gems to trending spots, explore the best places that make every city special ✨
              </motion.p>
              
              {/* Search Bar - Static in Center */}
              <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                className="max-w-3xl mx-auto px-2"
              >
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full blur-2xl opacity-40 group-hover:opacity-60 transition-opacity duration-300"></div>
                  <input
                    type="text"
                    placeholder="Search your city..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        performSearch(searchQuery);
                      }
                    }}
                    className="relative w-full px-4 py-3 pl-10 sm:px-6 sm:py-4 sm:pl-12 md:px-8 md:py-5 md:pl-14 lg:py-6 lg:pl-16 rounded-full bg-white/98 backdrop-blur-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-white/60 shadow-2xl text-sm sm:text-base md:text-lg font-medium transition-all duration-300 hover:shadow-3xl"
                  />
                  <Search className="absolute left-3 sm:left-4 md:left-5 lg:left-6 top-1/2 -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 text-blue-500" />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 sm:right-4 md:right-5 lg:right-6 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 transition-colors bg-gray-100 hover:bg-gray-200 rounded-full p-1 sm:p-1.5 md:p-2"
                    >
                      <X className="h-4 w-4 sm:h-5 sm:w-5" />
                    </button>
                  )}
                </div>
                <motion.button
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.8, duration: 0.6 }}
                  onClick={(e) => handleSearch(e)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="mt-4 sm:mt-5 md:mt-6 px-6 py-2.5 sm:px-8 sm:py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full font-semibold shadow-lg hover:shadow-xl transition-all duration-300 text-sm sm:text-base"
                >
                  Search
                </motion.button>
              </motion.div>
            </div>
          </div>
        </motion.section>
      )}

      {/* City Not Found Section */}
      {cityNotFound && searchedCityName && (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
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
                className="w-32 h-32 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl"
              >
                <AlertCircle className="h-16 w-16 text-white" />
              </motion.div>
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="text-5xl md:text-6xl font-bold text-gray-900 mb-6"
              >
                No Results Found
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="text-xl md:text-2xl text-gray-600 mb-4"
              >
                We couldn't find any blogs matching <span className="font-bold text-blue-600">"{searchedCityName}"</span>
              </motion.p>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                className="text-lg text-gray-500 mb-8"
              >
                Help us grow! Suggest a place you'd like to see featured.
              </motion.p>
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                onClick={() => {
                  setCityNotFound(false);
                  setSearchQuery('');
                  setSearchedCityName('');
                  setShowHero(true);
                }}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105"
              >
                Back to Home
              </motion.button>
            </motion.div>

            {/* Feedback Form */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.6 }}
              className="max-w-3xl mx-auto"
            >
              <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 border-2 border-blue-100">
                <div className="text-center mb-8">
                  <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Sparkles className="h-10 w-10 text-white" />
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
                    Suggest a Place
                  </h2>
                  <p className="text-gray-600 text-lg">
                    Know a great place? Help us expand our coverage by suggesting it!
                  </p>
                </div>
                <PlaceFeedbackForm 
                  cityName={searchedCityName} 
                  onSubmit={() => {
                    toast.success('Thank you for your suggestion! We\'ll review it soon.');
                    setCityNotFound(false);
                    setSearchQuery('');
                    setSearchedCityName('');
                    setShowHero(true);
                  }}
                />
              </div>
            </motion.div>
          </div>
        </div>
      )}

      {/* Main Content */}
      {!cityNotFound && (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
          {isLoading ? (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-6"></div>
              <p className="text-xl text-gray-600 font-medium">Loading amazing places...</p>
              <p className="text-gray-500 mt-2">Discovering the best spots for you ✨</p>
            </div>
          ) : allBlogs.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
                <MapPin className="h-12 w-12 text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">No Places Found</h3>
              <p className="text-gray-600 text-lg mb-6">We couldn't load any places right now.</p>
              <button
                onClick={fetchAllBlogs}
                className="px-6 py-3 bg-blue-600 text-white rounded-full font-semibold hover:bg-blue-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          ) : (
          <>
            {/* Latest Stories Section - Featured Large Card + 2 Smaller */}
            {latestBlogs.length > 0 && (
              <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  className="mb-12"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center rotate-3 shadow-lg">
                          <Sparkles className="h-6 w-6 text-white" />
                        </div>
                        <h2 className="text-5xl md:text-6xl font-black text-gray-900">
                          Latest <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 to-orange-600">Drops</span>
                        </h2>
                      </div>
                      <p className="text-gray-500 text-lg ml-16">Hot off the press 🔥</p>
                    </div>
                  </div>
                </motion.div>

                <BlogCarousel
                  blogs={latestBlogs}
                  variant="featured"
                  autoPlay={true}
                  autoPlayInterval={6000}
                />
              </section>
            )}

            {/* Trending Section - OLD CODE REMOVED */}
            {false && latestBlogs[0] && (
              <section>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
                  {/* Featured Large Card */}
                  {latestBlogs[0] && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6 }}
                      className="lg:row-span-2"
                    >
                      <Link to={`/blog/${latestBlogs[0].id}`} className="block group h-full">
                        <div className="relative h-full min-h-[600px] rounded-3xl overflow-hidden shadow-2xl hover:shadow-3xl transition-all duration-500">
                          <img
                            src={getImageUrl(latestBlogs[0].coverImageUrl)}
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = 'https://via.placeholder.com/800x600?text=Image+Not+Available';
                            }}
                            alt={latestBlogs[0].title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                          
                          {/* Badges */}
                          <div className="absolute top-6 left-6 flex gap-2">
                            <span className="px-4 py-2 bg-gradient-to-r from-green-400 to-emerald-500 text-white text-sm font-bold rounded-full shadow-lg animate-pulse">
                              🆕 JUST IN
                            </span>
                            <span className="px-4 py-2 bg-black/50 backdrop-blur-md text-white text-sm font-bold rounded-full">
                              {latestBlogs[0].category}
                            </span>
                          </div>

                          {/* Content */}
                          <div className="absolute bottom-0 left-0 right-0 p-8">
                            <h3 className="text-3xl md:text-4xl font-bold text-white mb-4 line-clamp-2 drop-shadow-lg">
                              {latestBlogs[0].title}
                            </h3>
                            <p className="text-white/90 text-lg mb-4 line-clamp-2">{latestBlogs[0].summary}</p>
                            
                            {latestBlogs[0].ratingsCount > 0 && (
                              <div className="flex items-center gap-2 mb-4">
                                <div className="flex">
                                  {[...Array(5)].map((_, i) => (
                                    <svg key={i} className={`h-5 w-5 ${i < Math.floor(latestBlogs[0].averageRating) ? 'text-yellow-400 fill-yellow-400' : 'text-white/30 fill-white/30'}`} viewBox="0 0 24 24" fill="currentColor">
                                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                                    </svg>
                                  ))}
                                </div>
                                <span className="text-white font-bold">{latestBlogs[0].averageRating.toFixed(1)}</span>
                                <span className="text-white/70">({latestBlogs[0].ratingsCount})</span>
                              </div>
                            )}

                            <div className="flex items-center gap-6 text-white/80">
                              <span className="flex items-center gap-2">
                                <Eye className="h-5 w-5" />
                                {latestBlogs[0].views}
                              </span>
                              <span className="flex items-center gap-2">
                                <Heart className="h-5 w-5" />
                                {latestBlogs[0].likesCount}
                              </span>
                              <span className="flex items-center gap-2">
                                <MapPin className="h-5 w-5" />
                                {latestBlogs[0].cityName}
                              </span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  )}

                  {/* Two Smaller Cards */}
                  <div className="grid grid-cols-1 gap-8">
                  {latestBlogs.slice(1, 3).map((blog, index) => (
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
                </div>
              </section>
            )}

            {/* Trending Section */}
            {trendingBlogs.length > 0 && (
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
                    <p className="text-gray-600 text-lg">Most popular destinations worldwide</p>
                  </motion.div>

                  <BlogCarousel
                    blogs={trendingBlogs}
                    variant="trending"
                    autoPlay={true}
                    autoPlayInterval={5000}
                  />
                </div>
              </section>
            )}

            {/* OLD TRENDING CODE */}
            {false && trendingBlogs.length > 0 && (
              <section>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {trendingBlogs.map((blog, index) => (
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

            {/* Browse by Categories Section */}
            {Object.keys(blogsByCategory).length > 0 && (
              <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  className="text-center mb-16"
                >
                  <h2 className="text-5xl md:text-6xl font-black text-gray-900 mb-4">
                    Browse by <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Categories</span>
                  </h2>
                  <p className="text-gray-600 text-xl mb-8">Find exactly what you're looking for 🎯</p>
                  
                  {/* Category Buttons */}
                  <div className="flex flex-wrap justify-center gap-3 mb-12">
                    <Link to="/categories">
                      <motion.button
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full font-semibold shadow-lg hover:shadow-xl transition-all"
                      >
                        All Categories
                      </motion.button>
                    </Link>
                    {Object.keys(blogsByCategory).map((category) => (
                      <Link key={category} to={`/categories/${category}`}>
                        <motion.button
                          whileHover={{ scale: 1.05, y: -2 }}
                          whileTap={{ scale: 0.95 }}
                          className="flex items-center gap-2 px-6 py-3 bg-white text-gray-700 rounded-full font-semibold shadow-md hover:shadow-lg transition-all border-2 border-gray-200 hover:border-blue-400"
                        >
                          <span className="text-xl">
                            {category === 'Food' ? '🍽️' : 
                             category === 'Hotels' ? '🏨' : 
                             category === 'Tourism' ? '🗺️' : 
                             category === 'Shopping' ? '🛍️' : 
                             category === 'Entertainment' ? '🎭' : '📍'}
                          </span>
                          <span>{category}</span>
                        </motion.button>
                      </Link>
                    ))}
                  </div>
                </motion.div>

                <div className="space-y-20">
                  {Object.keys(blogsByCategory).map((category, catIndex) => (
                    <motion.section 
                      key={category} 
                      id={`category-${category.toLowerCase()}`}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: catIndex * 0.1, duration: 0.6 }}
                    >
                      <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                          <span className="text-2xl sm:text-3xl">
                            {category === 'Food' ? '🍽️' : 
                             category === 'Hotels' ? '🏨' : 
                             category === 'Tourism' ? '🗺️' : 
                             category === 'Shopping' ? '🛍️' : 
                             category === 'Entertainment' ? '🎭' : '📍'}
                          </span>
                        </div>
                        <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">{category}</h3>
                      </div>

                <BlogCarousel
                  blogs={blogsByCategory[category]}
                  variant="category"
                  categoryName={category}
                  autoPlay={true}
                  autoPlayInterval={5000}
                />
                {/* OLD CATEGORY CODE */}
                {false && (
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
                            {blog.ratingsCount > 0 && (
                              <span className="text-yellow-500 font-bold flex items-center gap-1">
                                ★ {blog.averageRating.toFixed(1)}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-gray-500 truncate">
                            By {blog.authorName}
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
                )}
                    </motion.section>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
        </div>
      )}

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
