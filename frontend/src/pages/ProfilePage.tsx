import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'framer-motion';
import { User, Shield, Mail } from 'lucide-react';

const ProfilePage: React.FC = () => {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p>You must be logged in to view this page.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <motion.div 
        className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="text-center mb-8">
          <div className="w-24 h-24 bg-blue-500 rounded-full mx-auto flex items-center justify-center text-white text-4xl font-bold mb-4">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <h1 className="text-4xl font-bold text-gray-900">{user.username}</h1>
          <p className="text-gray-600">Your personal profile</p>
        </div>

        <div className="space-y-6">
          <div className="flex items-center p-4 bg-gray-50 rounded-lg">
            <User className="h-6 w-6 text-gray-500 mr-4" />
            <div>
              <p className="text-sm text-gray-500">Username</p>
              <p className="font-semibold text-gray-800">{user.username}</p>
            </div>
          </div>
          <div className="flex items-center p-4 bg-gray-50 rounded-lg">
            <Shield className="h-6 w-6 text-gray-500 mr-4" />
            <div>
              <p className="text-sm text-gray-500">Role</p>
              <p className="font-semibold text-gray-800">{user.role}</p>
            </div>
          </div>
          <div className="flex items-center p-4 bg-gray-50 rounded-lg">
            <Mail className="h-6 w-6 text-gray-500 mr-4" />
            <div>
              <p className="text-sm text-gray-500">Email</p>
              <p className="font-semibold text-gray-800">{user.username}@example.com</p> {/* Placeholder */}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ProfilePage;
