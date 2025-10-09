import React from 'react';
import { Star } from 'lucide-react';
import { getRatingColor } from '../utils/ratingUtils';

interface StarRatingProps {
  rating: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
}

const StarRating: React.FC<StarRatingProps> = ({ 
  rating, 
  showLabel = false, 
  size = 'md',
  showValue = true 
}) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6'
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  const starSize = sizeClasses[size];
  const textSize = textSizeClasses[size];

  // Calculate full, half, and empty stars
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        {/* Full stars */}
        {[...Array(fullStars)].map((_, i) => (
          <Star 
            key={`full-${i}`} 
            className={`${starSize} text-yellow-400 fill-yellow-400`} 
          />
        ))}
        
        {/* Half star */}
        {hasHalfStar && (
          <div className="relative">
            <Star className={`${starSize} text-gray-300 fill-gray-300`} />
            <div className="absolute inset-0 overflow-hidden" style={{ width: '50%' }}>
              <Star className={`${starSize} text-yellow-400 fill-yellow-400`} />
            </div>
          </div>
        )}
        
        {/* Empty stars */}
        {[...Array(emptyStars)].map((_, i) => (
          <Star 
            key={`empty-${i}`} 
            className={`${starSize} text-gray-300 fill-gray-300`} 
          />
        ))}
      </div>
      
      {showValue && (
        <span className={`${textSize} font-semibold ${getRatingColor(rating)} ml-1`}>
          {rating.toFixed(1)}
        </span>
      )}
      
      {showLabel && (
        <span className={`${textSize} text-gray-500 ml-1`}>
          ({rating >= 4.5 ? 'Excellent' : rating >= 4.0 ? 'Very Good' : rating >= 3.5 ? 'Good' : rating >= 3.0 ? 'Average' : 'Fair'})
        </span>
      )}
    </div>
  );
};

export default StarRating;
