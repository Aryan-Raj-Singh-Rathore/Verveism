import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import PlaceFeedbackForm from '../components/PlaceFeedbackForm';

interface NotFoundPageProps {
  cityName: string;
}

const NotFoundPage: React.FC<NotFoundPageProps> = ({ cityName }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center px-4">
      <div className="w-full max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <AlertCircle className="h-24 w-24 text-orange-500 mx-auto mb-6" />
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            We're not in {cityName} yet!
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            But we'd love to be! Help us expand to your city by sharing your favorite places.
          </p>
        </motion.div>

        <PlaceFeedbackForm
          cityName={cityName}
          onSubmit={() => {
            toast.success('Thank you! Your feedback has been submitted.');
            window.location.href = '/';
          }}
        />
      </div>
    </div>
  );
};

export default NotFoundPage;
