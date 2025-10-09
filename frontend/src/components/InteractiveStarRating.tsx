import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { motion } from 'framer-motion';

interface InteractiveStarRatingProps {
  currentRating: number;
  onRate: (stars: number) => void;
  isAuthenticated: boolean;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
}

const InteractiveStarRating: React.FC<InteractiveStarRatingProps> = ({
  currentRating,
  onRate,
  isAuthenticated,
  size = 'lg',
  disabled = false
}) => {
  const [hoveredStar, setHoveredStar] = useState<number | null>(null);

  const sizeClasses = {
    sm: 'h-5 w-5',
    md: 'h-7 w-7',
    lg: 'h-10 w-10'
  };

  const starSize = sizeClasses[size];
  const displayRating = hoveredStar !== null ? hoveredStar : currentRating;

  const handleClick = (stars: number) => {
    if (!isAuthenticated || disabled) return;
    onRate(stars);
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <motion.button
            key={star}
            type="button"
            onClick={() => handleClick(star)}
            onMouseEnter={() => !disabled && setHoveredStar(star)}
            onMouseLeave={() => setHoveredStar(null)}
            disabled={disabled || !isAuthenticated}
            whileHover={!disabled && isAuthenticated ? { scale: 1.2 } : {}}
            whileTap={!disabled && isAuthenticated ? { scale: 0.9 } : {}}
            className={`transition-all duration-200 ${
              !disabled && isAuthenticated ? 'cursor-pointer' : 'cursor-default'
            }`}
          >
            <Star
              className={`${starSize} transition-all duration-200 ${
                star <= displayRating
                  ? 'text-yellow-400 fill-yellow-400'
                  : 'text-gray-300 fill-gray-300'
              } ${
                hoveredStar !== null && star <= hoveredStar && isAuthenticated
                  ? 'drop-shadow-lg'
                  : ''
              }`}
            />
          </motion.button>
        ))}
      </div>
      
      {!isAuthenticated && (
        <p className="text-sm text-gray-500">Login to rate</p>
      )}
      
      {isAuthenticated && hoveredStar !== null && !disabled && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm font-medium text-gray-700"
        >
          Rate {hoveredStar} star{hoveredStar !== 1 ? 's' : ''}
        </motion.p>
      )}
    </div>
  );
};

export default InteractiveStarRating;
