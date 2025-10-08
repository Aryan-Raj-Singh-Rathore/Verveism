import toast from 'react-hot-toast';

/**
 * Extracts and displays user-friendly error messages from API responses
 * @param error - The error object from axios or other API calls
 * @param fallbackMessage - Default message if no specific error message is found
 */
export const handleApiError = (error: any, fallbackMessage: string = 'An unexpected error occurred. Please try again.') => {
  console.error('API Error:', error);
  
  // Extract message from different possible error structures
  let errorMessage = fallbackMessage;
  
  if (error?.response?.data?.message) {
    // Standard backend error format: { message: "error text" }
    errorMessage = error.response.data.message;
  } else if (error?.response?.data?.error) {
    // Alternative error format: { error: "error text" }
    errorMessage = error.response.data.error;
  } else if (error?.message) {
    // Network or other errors
    errorMessage = error.message;
  } else if (typeof error === 'string') {
    // String errors
    errorMessage = error;
  }
  
  // Display the error to the user
  toast.error(errorMessage);
  
  return errorMessage;
};

/**
 * Handles success messages consistently
 * @param message - Success message to display
 */
export const handleApiSuccess = (message: string) => {
  toast.success(message);
};

/**
 * Handles network errors specifically
 * @param error - Network error object
 */
export const handleNetworkError = (error: any) => {
  if (error?.code === 'NETWORK_ERROR' || error?.message?.includes('Network Error')) {
    toast.error('Network connection failed. Please check your internet connection and try again.');
  } else {
    handleApiError(error, 'Connection failed. Please try again.');
  }
};

/**
 * Handles authentication errors specifically
 * @param error - Auth error object
 */
export const handleAuthError = (error: any) => {
  if (error?.response?.status === 401) {
    toast.error('Your session has expired. Please log in again.');
    // Optionally redirect to login
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  } else if (error?.response?.status === 403) {
    toast.error('You do not have permission to perform this action.');
  } else {
    handleApiError(error, 'Authentication failed. Please try again.');
  }
};
