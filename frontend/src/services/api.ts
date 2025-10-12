import axios from 'axios';

// const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5091/api';
const API_BASE_URL = 'https://backendverveism.azurewebsites.net/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.log('API Error:', error.response?.status, error.response?.data);
    if (error.response?.status === 401) {
      console.log('401 Unauthorized - redirecting to login');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    if (error.response?.status === 403) {
      console.log('403 Forbidden - user lacks required permissions');
    }
    return Promise.reject(error);
  }
);

// Types
export interface User {
  id: number;
  username: string;
  role: string;
}

export interface CityImage {
  id: number;
  imageUrl: string;
  displayOrder: number;
}

export interface City {
  id: number;
  name: string;
  images: CityImage[];
}

export interface BlogSummary {
  id: number;
  title: string;
  summary: string;
  coverImageUrl: string;
  category: string;
  subCategory: string;
  location: string;
  phoneNumber?: string;
  email?: string;
  price?: number;
  views: number;
  likesCount: number;
  commentsCount: number;
  averageRating: number;
  ratingsCount: number;
  createdAt: string;
  cityName: string;
  authorName: string;
}

export interface BlogDetails {
  id: number;
  title: string;
  summary: string;
  content: string;
  coverImageUrl?: string;
  category: string;
  subCategory: string;
  location: string;
  phoneNumber?: string;
  email?: string;
  price?: number;
  views: number;
  createdAt: string;
  cityName: string;
  authorName: string;
  comments: Comment[];
  likesCount: number;
  averageRating: number;
  ratingsCount: number;
  userRating?: number;
}

export interface Comment {
  id: number;
  content: string;
  createdAt: string;
  userName: string;
}

export interface LoginRequest {
  username: string;
  password?: string;
  verificationMethod?: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  role: string;
  phoneNumber?: string;
  verificationMethod?: string;
}

export interface BlogCreateRequest {
  title: string;
  summary: string;
  content: string;
  cityId: number;
  category: string;
  subCategory: string;
  location: string;
  phoneNumber?: string;
  email?: string;
  price?: number;
  coverImageUrl?: string;
}

export interface BlogUpdateDto {
  title: string;
  summary: string;
  content: string;
  cityId: number;
  category?: string;
  subCategory?: string;
  location?: string;
  phoneNumber?: string;
  email?: string;
  price?: number;
  coverImageUrl?: string;
}

export interface CommentCreateRequest {
  content: string;
  blogId: number;
}

export interface PlaceFeedbackSubmitDto {
  city: string;
  placeName: string;
  category: string;
  subCategory: string;
  description: string;
  location: string;
  images: string[];
  submittedBy: string;
}

export interface PlaceFeedbackDto {
  id: number;
  city: string;
  placeName: string;
  category: string;
  subCategory: string;
  description: string;
  location: string;
  images: string[];
  submittedBy: string;
  submittedDate: string;
  isApproved: boolean;
  approvedBy: string;
  approvedDate?: string;
  adminNotes: string;
}

export interface UserSuggestionDto {
  id: number;
  city: string;
  placeName: string;
  category: string;
  subCategory: string;
  description: string;
  location: string;
  images: string[];
  submittedBy: string;
  submittedDate: string;
}

// Wishlist API
export const wishlistAPI = {
  getUserWishlist: async (): Promise<number[]> => {
    const response = await api.get('/wishlists/user');
    return response.data;
  },

  getUserWishlistBlogs: async () => {
    const response = await api.get('/wishlists/blogs');
    return response.data;
  },

  toggle: async (blogId: number): Promise<{ isWishlisted: boolean; message: string }> => {
    const response = await api.post(`/wishlists/toggle/${blogId}`);
    return response.data;
  },

  check: async (blogId: number): Promise<boolean> => {
    const response = await api.get(`/wishlists/check/${blogId}`);
    return response.data;
  },
};

// Auth API
export const authAPI = {
  login: async (data: LoginRequest) => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },
  register: async (data: RegisterRequest) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  googleLogin: async (idToken: string) => {
    const response = await api.post('/auth/google', { idToken });
    return response.data;
  },

  whoami: async () => {
    const response = await api.get('/auth/whoami');
    return response.data;
  },

  verifyOtp: async (data: { email: string; otp: string }) => {
    const response = await api.post('/auth/verify-otp', data);
    return response.data;
  },

  loginWithOtp: async (data: { email: string; otp: string }) => {
    const response = await api.post('/auth/login-with-otp', data);
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  updateProfile: async (data: { username: string; phoneNumber?: string; profilePicture?: string }) => {
    const response = await api.put('/auth/profile', data);
    return response.data;
  },
};

// Cities API
export const citiesAPI = {
  getAll: async (): Promise<City[]> => {
    const response = await api.get('/cities');
    return response.data;
  },

  searchByName: async (name: string): Promise<City> => {
    const response = await api.get(`/cities/search/${encodeURIComponent(name)}`);
    return response.data;
  },
  
  create: async (name: string): Promise<City> => {
    const response = await api.post('/cities', { name });
    return response.data;
  },

  addImage: async (cityId: number, imageUrl: string, displayOrder: number): Promise<CityImage> => {
    const response = await api.post(`/cities/${cityId}/images`, { imageUrl, displayOrder });
    return response.data;
  },

  deleteImage: async (cityId: number, imageId: number): Promise<void> => {
    await api.delete(`/cities/${cityId}/images/${imageId}`);
  },
};

// Blogs API
export const blogsAPI = {
  getBlogsByCity: async (cityId: number): Promise<BlogSummary[]> => {
    const response = await api.get(`/blogs/summary/city/${cityId}`);
    return response.data;
  },
  
  getBlogDetails: async (id: number): Promise<BlogDetails> => {
    const response = await api.get(`/blogs/${id}`);
    return response.data;
  },
  
  createBlog: async (data: BlogCreateRequest) => {
    const response = await api.post('/blogs', data);
    return response.data;
  },
  
  updateBlog: async (id: number, data: BlogUpdateDto) => {
    const response = await api.put(`/blogs/${id}`, data);
    return response.data;
  },
  
  deleteBlog: async (id: number) => {
    const response = await api.delete(`/blogs/${id}`);
    return response.data;
  },
};

// Comments API
export const commentsAPI = {
  create: async (data: CommentCreateRequest) => {
    const response = await api.post('/comments', data);
    return response.data;
  },
  
  delete: async (id: number) => {
    const response = await api.delete(`/comments/${id}`);
    return response.data;
  },
};

// Likes API
export const likesAPI = {
  toggle: async (blogId: number): Promise<{ isLiked: boolean; message: string }> => {
    const response = await api.post(`/likes/toggle/${blogId}`);
    return response.data;
  },

  check: async (blogId: number): Promise<boolean> => {
    const response = await api.get(`/likes/check/${blogId}`);
    return response.data;
  },

  getUserLikedBlogs: async () => {
    const response = await api.get('/likes/user/blogs');
    return response.data;
  },
};

// Files API
export const filesAPI = {
  uploadImage: async (file: File): Promise<{ url: string }> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

// PlaceFeedback API
export const placeFeedbackAPI = {
  submitFeedback: async (data: PlaceFeedbackSubmitDto) => {
    const response = await api.post('/PlaceFeedback/Submit', data);
    return response.data;
  },

  getPendingFeedback: async (): Promise<PlaceFeedbackDto[]> => {
    const response = await api.get('/PlaceFeedback/Pending');
    return response.data;
  },

  getApprovedFeedback: async (): Promise<UserSuggestionDto[]> => {
    const response = await api.get('/PlaceFeedback/Approved');
    return response.data;
  },

  getApprovedFeedbackByCity: async (cityName: string): Promise<UserSuggestionDto[]> => {
    const response = await api.get(`/PlaceFeedback/ByCity/${encodeURIComponent(cityName)}`);
    return response.data;
  },

  approveFeedback: async (id: number, data: { isApproved: boolean; adminNotes: string }) => {
    const response = await api.put(`/PlaceFeedback/Approve/${id}`, data);
    return response.data;
  },

  getFeedbackStats: async () => {
    const response = await api.get('/PlaceFeedback/Stats');
    return response.data;
  },
};

// Ratings API
export const ratingsAPI = {
  // Submit or update a rating for a blog
  submitRating: async (blogId: number, stars: number): Promise<{ message: string; averageRating: number; ratingsCount: number }> => {
    const response = await api.post(`/ratings/${blogId}`, { stars });
    return response.data;
  },

  // Get user's rating for a specific blog
  getUserRating: async (blogId: number): Promise<{ stars: number } | null> => {
    try {
      const response = await api.get(`/ratings/${blogId}/user`);
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  },

  // Delete user's rating
  deleteRating: async (blogId: number): Promise<{ message: string }> => {
    const response = await api.delete(`/ratings/${blogId}`);
    return response.data;
  },
};

export default api;
