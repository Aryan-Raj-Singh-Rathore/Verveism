import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import { Eye, Heart, MessageCircle, ChevronLeft, ChevronRight, MapPin, Calendar, Clock, TrendingUp, Sparkles } from 'lucide-react';
import { BlogSummary } from '../services/api';
import { getImageUrl } from '../utils/imageUtils';
import StarRating from './StarRating';

interface BlogCarouselProps {
  blogs: BlogSummary[];
  variant?: 'featured' | 'trending' | 'category';
  categoryName?: string;
  autoPlay?: boolean;
  autoPlayInterval?: number;
}

const BlogCarousel: React.FC<BlogCarouselProps> = ({
  blogs,
  variant = 'category',
  categoryName,
  autoPlay = true,
  autoPlayInterval = 5000,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const [itemsPerView, setItemsPerView] = useState(3);

  useEffect(() => {
    const handleResize = () => {
      if (variant === 'featured') {
        // Featured shows 2 blogs per row
        if (window.innerWidth < 768) {
          setItemsPerView(1);
        } else {
          setItemsPerView(2);
        }
      } else if (window.innerWidth < 640) {
        setItemsPerView(1);
      } else if (window.innerWidth < 1024) {
        setItemsPerView(2);
      } else if (window.innerWidth < 1280) {
        setItemsPerView(3);
      } else {
        setItemsPerView(variant === 'category' ? 4 : 3);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [variant]);

  const maxIndex = Math.max(0, blogs.length - itemsPerView);

  useEffect(() => {
    if (!autoPlay || isPaused || blogs.length <= itemsPerView) return;

    const interval = setInterval(() => {
      setDirection(1);
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, autoPlayInterval);

    return () => clearInterval(interval);
  }, [autoPlay, autoPlayInterval, isPaused, maxIndex, blogs.length, itemsPerView]);

  const handlePrevious = () => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const handleNext = () => {
    setDirection(1);
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        handleNext();
      } else {
        handlePrevious();
      }
    }
  };

  if (blogs.length === 0) return null;

  const visibleBlogs = blogs.slice(currentIndex, currentIndex + itemsPerView);
  if (visibleBlogs.length < itemsPerView && blogs.length > itemsPerView) {
    visibleBlogs.push(...blogs.slice(0, itemsPerView - visibleBlogs.length));
  }

  return (
    <div 
      className="relative"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="relative overflow-hidden">
        {blogs.length > itemsPerView && (
          <>
            <button
              onClick={handlePrevious}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white p-2 sm:p-3 rounded-full shadow-lg hover:shadow-xl transition-all transform hover:scale-110 -translate-x-1/2 sm:translate-x-0 sm:left-2"
              aria-label="Previous"
            >
              <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6 text-gray-800" />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white p-2 sm:p-3 rounded-full shadow-lg hover:shadow-xl transition-all transform hover:scale-110 translate-x-1/2 sm:translate-x-0 sm:right-2"
              aria-label="Next"
            >
              <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6 text-gray-800" />
            </button>
          </>
        )}

        {variant === 'featured' ? (
          <FeaturedCarousel blogs={visibleBlogs} currentIndex={currentIndex} direction={direction} />
        ) : variant === 'trending' ? (
          <TrendingCarousel blogs={visibleBlogs} currentIndex={currentIndex} direction={direction} />
        ) : (
          <CategoryCarousel blogs={visibleBlogs} currentIndex={currentIndex} direction={direction} />
        )}

        {blogs.length > itemsPerView && (
          <div className="flex justify-center gap-2 mt-6">
            {Array.from({ length: maxIndex + 1 }).map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setDirection(index > currentIndex ? 1 : -1);
                  setCurrentIndex(index);
                }}
                className={`h-2 rounded-full transition-all ${
                  index === currentIndex
                    ? 'w-8 bg-gradient-to-r from-blue-600 to-purple-600'
                    : 'w-2 bg-gray-300 hover:bg-gray-400'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const FeaturedCarousel: React.FC<{ blogs: BlogSummary[]; currentIndex: number; direction: number }> = ({ blogs, currentIndex, direction }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <AnimatePresence initial={false} custom={direction} mode="wait">
        {blogs.map((blog, index) => (
          <motion.div
            key={`featured-${blog.id}-${currentIndex}-${index}`}
            custom={direction}
            initial={{ opacity: 0, x: direction > 0 ? 300 : -300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? -300 : 300 }}
            transition={{ duration: 0.5, ease: 'easeInOut', delay: index * 0.1 }}
          >
            <Link to={`/blog/${blog.id}`} className="block group h-full">
              <div className="relative h-full min-h-[400px] rounded-3xl overflow-hidden shadow-2xl hover:shadow-3xl transition-all duration-500">
                <img
                  src={getImageUrl(blog.coverImageUrl)}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = 'https://via.placeholder.com/800x600?text=Image+Not+Available';
                  }}
                  alt={blog.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                
                <div className="absolute top-6 left-6 flex gap-2">
                  <span className="px-4 py-2 bg-gradient-to-r from-green-400 to-emerald-500 text-white text-sm font-bold rounded-full shadow-lg animate-pulse">
                    🆕 JUST IN
                  </span>
                  <span className="px-4 py-2 bg-black/50 backdrop-blur-md text-white text-sm font-bold rounded-full">
                    {blog.category}
                  </span>
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-3 line-clamp-2 drop-shadow-lg">
                    {blog.title}
                  </h3>
                  <p className="text-white/90 text-base mb-3 line-clamp-2">{blog.summary}</p>
                  
                  {blog.ratingsCount > 0 && (
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <svg key={i} className={`h-4 w-4 ${i < Math.floor(blog.averageRating) ? 'text-yellow-400 fill-yellow-400' : 'text-white/30 fill-white/30'}`} viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                          </svg>
                        ))}
                      </div>
                      <span className="text-white font-bold text-sm">{blog.averageRating.toFixed(1)}</span>
                      <span className="text-white/70 text-sm">({blog.ratingsCount})</span>
                    </div>
                  )}

                  <div className="flex items-center gap-4 text-white/80 text-sm">
                    <span className="flex items-center gap-1">
                      <Eye className="h-4 w-4" />
                      {blog.views}
                    </span>
                    <span className="flex items-center gap-1">
                      <Heart className="h-4 w-4" />
                      {blog.likesCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {blog.cityName}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

const TrendingCarousel: React.FC<{ blogs: BlogSummary[]; currentIndex: number; direction: number }> = ({ blogs, currentIndex, direction }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        {blogs.map((blog, index) => (
          <motion.div
            key={`${blog.id}-${currentIndex}`}
            custom={direction}
            initial={{ opacity: 0, x: direction > 0 ? 200 : -200 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? -200 : 200 }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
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
                      #{(currentIndex + index) + 1}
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
                            {[...Array(5)].map((_, i) => (
                              <svg key={i} className={`h-4 w-4 ${i < Math.floor(blog.averageRating) ? 'text-yellow-400 fill-yellow-400' : 'text-white/40 fill-white/40'}`} viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                              </svg>
                            ))}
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
      </AnimatePresence>
    </div>
  );
};

const CategoryCarousel: React.FC<{ blogs: BlogSummary[]; currentIndex: number; direction: number }> = ({ blogs, currentIndex, direction }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        {blogs.map((blog) => (
          <motion.div
            key={`${blog.id}-${currentIndex}`}
            custom={direction}
            initial={{ opacity: 0, x: direction > 0 ? 200 : -200 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? -200 : 200 }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
            whileHover={{ y: -8, scale: 1.02 }}
            className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300"
          >
            <Link to={`/blog/${blog.id}`} className="block h-full">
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
      </AnimatePresence>
    </div>
  );
};

export default BlogCarousel;
