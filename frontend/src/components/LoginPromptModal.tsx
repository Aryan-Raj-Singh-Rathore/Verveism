import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, LogIn, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const LoginPromptModal: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [promptCount, setPromptCount] = useState(0);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  // Debug: Log component mount
  useEffect(() => {
    console.log('LoginPromptModal mounted, isAuthenticated:', isAuthenticated);
  }, []);

  useEffect(() => {
    // Don't show prompts if user is authenticated
    if (isAuthenticated) {
      console.log('LoginPrompt: User is authenticated, not showing');
      return;
    }

    // Check if user has dismissed prompts recently
    const lastDismissed = localStorage.getItem('loginPromptDismissed');
    const now = Date.now();
    
    if (lastDismissed) {
      const timeSinceDismissed = now - parseInt(lastDismissed);
      console.log('LoginPrompt: Last dismissed', timeSinceDismissed / 1000, 'seconds ago');
      // If dismissed within last 10 minutes, don't show
      if (timeSinceDismissed < 10 * 60 * 1000) {
        console.log('LoginPrompt: Dismissed recently, not showing');
        return;
      }
    }

    console.log('LoginPrompt: Setting timer for 10 seconds');
    // First prompt after 10 seconds (reduced for testing)
    const firstTimer = setTimeout(() => {
      if (!isAuthenticated) {
        console.log('LoginPrompt: Showing modal now');
        setShowModal(true);
        setPromptCount(1);
      }
    }, 10000); // 10 seconds for easier testing

    return () => clearTimeout(firstTimer);
  }, [isAuthenticated]);

  useEffect(() => {
    // Subsequent prompts every 2-3 minutes (randomly between 120-180 seconds)
    if (promptCount > 0 && !isAuthenticated && !showModal) {
      const randomDelay = Math.floor(Math.random() * (180000 - 120000 + 1)) + 120000; // 2-3 minutes
      
      const subsequentTimer = setTimeout(() => {
        if (!isAuthenticated) {
          setShowModal(true);
          setPromptCount(prev => prev + 1);
        }
      }, randomDelay);

      return () => clearTimeout(subsequentTimer);
    }
  }, [promptCount, isAuthenticated, showModal]);

  const handleClose = () => {
    setShowModal(false);
    // Store the dismissal time
    localStorage.setItem('loginPromptDismissed', Date.now().toString());
  };

  const handleLogin = () => {
    setShowModal(false);
    navigate('/login');
  };

  const handleRegister = () => {
    setShowModal(false);
    navigate('/register');
  };

  // Don't render if user is authenticated
  if (isAuthenticated) {
    return null;
  }

  return (
    <AnimatePresence>
      {showModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>

            {/* Icon */}
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-6">
              <LogIn className="h-8 w-8 text-white" />
            </div>

            {/* Content */}
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4 text-center">
              Join CityBlogs Today!
            </h2>
            <p className="text-gray-600 text-center mb-8 leading-relaxed">
              Sign in to unlock amazing features like saving your favorite blogs, commenting on posts, and creating your own content!
            </p>

            {/* Benefits */}
            <div className="mb-8 space-y-3">
              <div className="flex items-start space-x-3">
                <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg className="w-3 h-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <p className="text-sm text-gray-700">Save blogs to your wishlist</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg className="w-3 h-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <p className="text-sm text-gray-700">Like and comment on posts</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg className="w-3 h-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <p className="text-sm text-gray-700">Create and share your own blogs</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleLogin}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg font-semibold flex items-center justify-center gap-2"
              >
                <LogIn className="h-5 w-5" />
                <span>Sign In</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleRegister}
                className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all font-semibold flex items-center justify-center gap-2"
              >
                <UserPlus className="h-5 w-5" />
                <span>Sign Up</span>
              </motion.button>
            </div>

            {/* Skip Link */}
            <button
              onClick={handleClose}
              className="w-full mt-4 text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              Maybe later
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LoginPromptModal;
