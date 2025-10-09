import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Calendar, User, Filter, Search, MessageSquare, ExternalLink, X, Image as ImageIcon } from 'lucide-react';
import { placeFeedbackAPI, UserSuggestionDto } from '../services/api';
import toast from 'react-hot-toast';
import { getImageUrl } from '../utils/imageUtils';

const UserSuggestionsPage: React.FC = () => {
  const [suggestions, setSuggestions] = useState<UserSuggestionDto[]>([]);
  const [filteredSuggestions, setFilteredSuggestions] = useState<UserSuggestionDto[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSuggestion, setSelectedSuggestion] = useState<UserSuggestionDto | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSuggestionClick = async (suggestion: UserSuggestionDto) => {
    setSelectedSuggestion(suggestion);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedSuggestion(null);
  };

  useEffect(() => {
    loadSuggestions();
  }, []);

  useEffect(() => {
    filterSuggestions();
  }, [suggestions, selectedCategory, searchTerm]);

  const loadSuggestions = async () => {
    try {
      setIsLoading(true);
      const data = await placeFeedbackAPI.getApprovedFeedback();
      setSuggestions(data);
    } catch (error) {
      console.error('Failed to load suggestions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterSuggestions = () => {
    let filtered = suggestions;

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(suggestion => suggestion.category === selectedCategory);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(suggestion =>
        suggestion.placeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        suggestion.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
        suggestion.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredSuggestions(filtered);
  };

  const categories = Array.from(new Set(suggestions.map(s => s.category)));

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      'Food & Dining': 'bg-orange-100 text-orange-800',
      'Entertainment': 'bg-purple-100 text-purple-800',
      'Shopping': 'bg-green-100 text-green-800',
      'Culture & Arts': 'bg-pink-100 text-pink-800',
      'Outdoor Activities': 'bg-blue-100 text-blue-800',
      'Sports & Fitness': 'bg-red-100 text-red-800',
      'Education': 'bg-indigo-100 text-indigo-800',
      'Health & Wellness': 'bg-teal-100 text-teal-800',
      'Business & Services': 'bg-gray-100 text-gray-800',
      'Religious & Spiritual': 'bg-yellow-100 text-yellow-800',
      'Nightlife': 'bg-violet-100 text-violet-800',
      'Accommodation': 'bg-cyan-100 text-cyan-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Places Suggested by Our Users
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Discover amazing places recommended by our community. These suggestions help us expand to new cities and find the best local spots.
          </p>
        </motion.div>

        {/* Search and Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl shadow-md p-6 mb-8"
        >
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search places, cities, or descriptions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-3 pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
              <Filter className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </motion.div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            Showing {filteredSuggestions.length} of {suggestions.length} suggestions
          </p>
        </div>

        {/* Suggestions Grid */}
        {filteredSuggestions.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <MapPin className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-500 mb-2">No suggestions found</h3>
            <p className="text-gray-400">
              {searchTerm || selectedCategory !== 'all'
                ? 'Try adjusting your search or filter criteria'
                : 'No user suggestions available yet'}
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSuggestions.map((suggestion, index) => (
              <motion.div
                key={suggestion.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all cursor-pointer group"
                onClick={() => handleSuggestionClick(suggestion)}
                whileHover={{ scale: 1.02, y: -4 }}
                whileTap={{ scale: 0.98 }}
              >
                {/* Images */}
                {suggestion.images && suggestion.images.length > 0 && (
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={getImageUrl(suggestion.images[0])}
                      alt={suggestion.placeName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = 'https://via.placeholder.com/400x300?text=Image+Not+Available';
                      }}
                    />
                    <div className="absolute top-4 left-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(suggestion.category)}`}>
                        {suggestion.category}
                      </span>
                    </div>
                  </div>
                )}

                <div className="p-6">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                      {suggestion.placeName}
                    </h3>
                    <ExternalLink className="h-5 w-5 text-gray-400 group-hover:text-blue-600 transition-colors opacity-0 group-hover:opacity-100" />
                  </div>

                  {suggestion.subCategory && (
                    <p className="text-sm text-gray-600 mb-2">{suggestion.subCategory}</p>
                  )}

                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {suggestion.city}
                    </span>
                    {suggestion.location && (
                      <span>• {suggestion.location}</span>
                    )}
                  </div>

                  <p className="text-gray-700 mb-4 line-clamp-3">
                    {suggestion.description}
                  </p>

                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      Suggested by {suggestion.submittedBy}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {formatDate(suggestion.submittedDate)}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Detail Modal */}
        <AnimatePresence>
          {isModalOpen && selectedSuggestion && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
                onClick={closeModal}
              />

              {/* Modal */}
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 50 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 50 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  className="w-full max-w-4xl max-h-[90vh] overflow-hidden pointer-events-auto relative bg-white rounded-3xl shadow-2xl"
                >
                  {/* Close Button */}
                  <button
                    onClick={closeModal}
                    className="absolute top-4 right-4 p-2 rounded-full bg-white/90 hover:bg-white transition-all shadow-lg z-10 group"
                  >
                    <X className="h-6 w-6 text-gray-600 group-hover:text-gray-900 transition-colors" />
                  </button>

                  {/* Scrollable Content */}
                  <div className="overflow-y-auto max-h-[90vh] custom-scrollbar">
                    {/* Hero Image */}
                    {selectedSuggestion.images && selectedSuggestion.images.length > 0 ? (
                      <div className="relative h-64 md:h-80 overflow-hidden">
                        <img
                          src={getImageUrl(selectedSuggestion.images[0])}
                          alt={selectedSuggestion.placeName}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = 'https://via.placeholder.com/800x400?text=Image+Not+Available';
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                        
                        {/* Category Badge */}
                        <div className="absolute top-4 left-4">
                          <span className={`px-4 py-2 text-sm font-semibold rounded-full shadow-lg ${getCategoryColor(selectedSuggestion.category)}`}>
                            {selectedSuggestion.category}
                          </span>
                        </div>

                        {/* Title Overlay */}
                        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                          <motion.h2
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-3xl md:text-4xl font-bold text-white mb-2"
                          >
                            {selectedSuggestion.placeName}
                          </motion.h2>
                        </div>
                      </div>
                    ) : (
                      <div className="relative h-64 md:h-80 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                        <ImageIcon className="h-24 w-24 text-white/30" />
                        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                          <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">
                            {selectedSuggestion.placeName}
                          </h2>
                        </div>
                        <div className="absolute top-4 left-4">
                          <span className={`px-4 py-2 text-sm font-semibold rounded-full shadow-lg ${getCategoryColor(selectedSuggestion.category)}`}>
                            {selectedSuggestion.category}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Content */}
                    <div className="p-6 md:p-8">
                      {/* Meta Information */}
                      <div className="flex flex-wrap items-center gap-4 mb-6 pb-6 border-b border-gray-200">
                        <div className="flex items-center gap-2 text-gray-600">
                          <User className="h-5 w-5 text-blue-500" />
                          <span className="font-medium">Suggested by {selectedSuggestion.submittedBy}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Calendar className="h-5 w-5 text-purple-500" />
                          <span>{formatDate(selectedSuggestion.submittedDate)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <MapPin className="h-5 w-5 text-green-500" />
                          <span>{selectedSuggestion.city}{selectedSuggestion.location && `, ${selectedSuggestion.location}`}</span>
                        </div>
                      </div>

                      {/* Sub Category */}
                      {selectedSuggestion.subCategory && (
                        <div className="mb-6">
                          <h3 className="text-lg font-bold text-gray-900 mb-2">Type</h3>
                          <p className="text-gray-700">{selectedSuggestion.subCategory}</p>
                        </div>
                      )}

                      {/* Description */}
                      <div className="mb-8">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">Description</h3>
                        <p className="text-gray-700 leading-relaxed text-lg whitespace-pre-wrap">
                          {selectedSuggestion.description}
                        </p>
                      </div>

                      {/* Additional Images */}
                      {selectedSuggestion.images && selectedSuggestion.images.length > 1 && (
                        <div className="mb-8">
                          <h3 className="text-xl font-bold text-gray-900 mb-4">More Images</h3>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {selectedSuggestion.images.slice(1).map((image, idx) => (
                              <div key={idx} className="relative h-40 rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-shadow">
                                <img
                                  src={getImageUrl(image)}
                                  alt={`${selectedSuggestion.placeName} ${idx + 2}`}
                                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.src = 'https://via.placeholder.com/400x300?text=Image+Not+Available';
                                  }}
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex flex-col sm:flex-row gap-4">
                        <motion.button
                          onClick={() => window.open(`http://localhost:3001/search?q=${encodeURIComponent(selectedSuggestion.placeName)}`, '_blank')}
                          className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-4 rounded-xl font-semibold shadow-lg shadow-blue-500/50 hover:shadow-xl transition-all"
                          whileHover={{ scale: 1.02, y: -2 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <ExternalLink className="h-5 w-5" />
                          View Related Blogs
                        </motion.button>
                        <motion.button
                          onClick={closeModal}
                          className="flex-1 bg-gray-100 text-gray-700 px-6 py-4 rounded-xl font-semibold hover:bg-gray-200 transition-all"
                          whileHover={{ scale: 1.02, y: -2 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          Close
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default UserSuggestionsPage;
