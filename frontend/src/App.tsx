import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from './contexts/AuthContext';
import { CityProvider } from './contexts/CityContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LoginPromptModal from './components/LoginPromptModal';
import HomePage from './pages/Home';
import CityPage from './pages/CityPage';
import BlogPage from './pages/BlogDetail';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';
import ProfilePage from './pages/ProfilePage';
import Wishlist from './pages/Wishlist';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Register from './pages/Register';
import UserSuggestionsPage from './pages/UserSuggestionsPage';
import NotFoundPage from './pages/NotFoundPage';
import AllCategoriesPage from './pages/AllCategoriesPage';

function AppContent() {
  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  
  return (
    <>
      {!isAuthPage && <Navbar />}
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/city/:cityName" element={<CityPage />} />
            <Route path="/blog/:blogId" element={<BlogPage />} />
            <Route path="/categories" element={<AllCategoriesPage />} />
            <Route path="/categories/:category" element={<AllCategoriesPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/suggestions" element={<UserSuggestionsPage />} />
            <Route 
              path="/admin"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFoundPage cityName="the requested page" />} />
          </Routes>
      </div>
      {!isAuthPage && <Footer />}
      {!isAuthPage && <LoginPromptModal />}
    </>
  );
}

function App() {
  const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <Router>
        <AuthProvider>
          <CityProvider>
            <Toaster position="bottom-right" />
            <AppContent />
          </CityProvider>
        </AuthProvider>
      </Router>
    </GoogleOAuthProvider>
  );
}

export default App;