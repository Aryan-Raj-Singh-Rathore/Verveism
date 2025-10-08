export const getImageUrl = (imagePath?: string): string => {
  if (!imagePath) return 'https://via.placeholder.com/800x400?text=No+Image+Available';
  
  if (imagePath.startsWith('http')) {
    return imagePath;
  }
  
  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5091';
  
  // Images are served from /uploads path
  if (imagePath.startsWith('uploads/')) {
    return `${API_BASE_URL}/${imagePath}`;
  }
  
  return `${API_BASE_URL}/uploads/${imagePath}`;
};
