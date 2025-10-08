import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Camera, Plus, X, MessageSquare } from 'lucide-react';
import { placeFeedbackAPI, filesAPI } from '../services/api';
import toast from 'react-hot-toast';

interface PlaceFeedbackFormProps {
  cityName: string;
  onSubmit?: () => void;
  onCancel?: () => void;
}

const categories = [
  'Food & Dining',
  'Entertainment',
  'Shopping',
  'Culture & Arts',
  'Outdoor Activities',
  'Sports & Fitness',
  'Education',
  'Health & Wellness',
  'Business & Services',
  'Religious & Spiritual',
  'Nightlife',
  'Accommodation'
];

const PlaceFeedbackForm: React.FC<PlaceFeedbackFormProps> = ({
  cityName,
  onSubmit,
  onCancel
}) => {
  const [formData, setFormData] = useState({
    city: cityName,
    placeName: '',
    category: '',
    subCategory: '',
    description: '',
    location: '',
    images: [] as string[]
  });

  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length + imageFiles.length > 5) {
      toast.error('Maximum 5 images allowed');
      return;
    }

    setImageFiles(prev => [...prev, ...files]);
  };

  const removeImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.placeName || !formData.category || !formData.description) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);

    try {
      // Upload images first
      const imageUrls: string[] = [];
      
      if (imageFiles.length > 0) {
        const uploadPromises = imageFiles.map(async (file) => {
          try {
            const result = await filesAPI.uploadImage(file);
            return result.url;
          } catch (error) {
            console.error('Failed to upload image:', error);
            return null;
          }
        });
        
        const uploadResults = await Promise.all(uploadPromises);
        imageUrls.push(...uploadResults.filter(url => url !== null) as string[]);
        
        if (imageUrls.length < imageFiles.length) {
          toast('Some images failed to upload, but feedback was submitted', { icon: '⚠️' });
        }
      }

      const user = JSON.parse(localStorage.getItem('user') || '{}');

      await placeFeedbackAPI.submitFeedback({
        city: formData.city,
        placeName: formData.placeName,
        category: formData.category,
        subCategory: formData.subCategory,
        description: formData.description,
        location: formData.location,
        images: imageUrls,
        submittedBy: user.username || 'Anonymous'
      });

      toast.success('Thank you for your feedback! Our team will review it soon.');
      onSubmit?.();
    } catch (error: any) {
      toast.error('Failed to submit feedback. Please try again.');
      console.error('Feedback submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl w-full mx-auto"
    >
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Help us expand to {cityName}!
        </h2>
        <p className="text-gray-600">
          Share your favorite places and help us bring CityBlogs to your city.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Place Name */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Place Name *
          </label>
          <input
            type="text"
            value={formData.placeName}
            onChange={(e) => handleInputChange('placeName', e.target.value)}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter the name of the place"
            required
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Category *
          </label>
          <select
            value={formData.category}
            onChange={(e) => handleInputChange('category', e.target.value)}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          >
            <option value="">Select a category</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>

        {/* Sub Category */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Sub Category
          </label>
          <input
            type="text"
            value={formData.subCategory}
            onChange={(e) => handleInputChange('subCategory', e.target.value)}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., Italian Restaurant, Art Gallery, etc."
          />
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Location
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={formData.location}
              onChange={(e) => handleInputChange('location', e.target.value)}
              className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., Downtown, Main Street, Near Central Park"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Description *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            rows={4}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            placeholder="Tell us about this place - what makes it special, why you recommend it, etc."
            required
          />
        </div>

        {/* Image Upload */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Images (Optional)
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center">
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
              id="image-upload"
            />
            <label
              htmlFor="image-upload"
              className="cursor-pointer flex flex-col items-center"
            >
              <Camera className="h-8 w-8 text-gray-400 mb-2" />
              <span className="text-gray-600">
                Click to upload images ({imageFiles.length}/5)
              </span>
              <span className="text-sm text-gray-500 mt-1">
                JPG, PNG up to 5MB each
              </span>
            </label>
          </div>

          {/* Image Preview */}
          {imageFiles.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-2">
              {imageFiles.map((file, index) => (
                <div key={index} className="relative">
                  <img
                    src={URL.createObjectURL(file)}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-20 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Buttons */}
        <div className="flex gap-4 pt-4">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default PlaceFeedbackForm;
