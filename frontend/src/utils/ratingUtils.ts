/**
 * Calculate dynamic rating based on engagement metrics
 * Formula: Weighted average of likes, comments, and views
 */
export const calculateRating = (
  likesCount: number,
  commentsCount: number,
  views: number
): number => {
  // Avoid division by zero
  if (views === 0) return 0;

  // Weights for each metric
  const LIKE_WEIGHT = 0.5;
  const COMMENT_WEIGHT = 0.3;
  const VIEW_WEIGHT = 0.2;

  // Calculate engagement ratios
  const likeRatio = likesCount / views;
  const commentRatio = commentsCount / views;
  
  // Normalize to 0-1 scale (assuming max 20% like ratio, 10% comment ratio)
  const normalizedLikes = Math.min(likeRatio / 0.2, 1);
  const normalizedComments = Math.min(commentRatio / 0.1, 1);
  const normalizedViews = Math.min(views / 1000, 1); // Cap at 1000 views for max score

  // Calculate weighted score (0-1)
  const score = 
    normalizedLikes * LIKE_WEIGHT +
    normalizedComments * COMMENT_WEIGHT +
    normalizedViews * VIEW_WEIGHT;

  // Convert to 5-star rating (1-5 scale, minimum 1 star)
  const rating = 1 + (score * 4);

  // Round to 1 decimal place
  return Math.round(rating * 10) / 10;
};

/**
 * Get rating color based on value
 */
export const getRatingColor = (rating: number): string => {
  if (rating >= 4.5) return 'text-green-500';
  if (rating >= 4.0) return 'text-lime-500';
  if (rating >= 3.5) return 'text-yellow-500';
  if (rating >= 3.0) return 'text-orange-500';
  return 'text-red-500';
};

/**
 * Get rating label based on value
 */
export const getRatingLabel = (rating: number): string => {
  if (rating >= 4.5) return 'Excellent';
  if (rating >= 4.0) return 'Very Good';
  if (rating >= 3.5) return 'Good';
  if (rating >= 3.0) return 'Average';
  return 'Fair';
};
