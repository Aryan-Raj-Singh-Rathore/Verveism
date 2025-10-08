import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Save, X, Upload, Eye, EyeOff, Type, Image, MapPin, Phone, Mail, DollarSign, Tag, Bold, Italic, List, Link2 } from 'lucide-react';
import { BlogSummary, BlogCreateRequest, BlogUpdateDto, City, filesAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { getImageUrl } from '../../utils/imageUtils';

interface BlogEditorProps {
  cities: City[];
  editingBlog?: BlogSummary | null;
  onSave: (data: BlogCreateRequest) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

const BlogEditor: React.FC<BlogEditorProps> = ({
  cities,
  editingBlog,
  onSave,
  onCancel,
  isSubmitting
}) => {
  const [formData, setFormData] = useState<BlogCreateRequest>({
    title: '',
    summary: '',
    content: '',
    cityId: 0,
    category: '',
    subCategory: '',
    location: '',
    phoneNumber: '',
    email: '',
    price: undefined,
    coverImageUrl: '',
  });
  const [previewMode, setPreviewMode] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (editingBlog) {
      setFormData({
        title: editingBlog.title,
        summary: editingBlog.summary,
        content: '', // We don't have full content in summary
        cityId: cities.find(c => c.name === editingBlog.cityName)?.id || 0,
        category: editingBlog.category || '',
        subCategory: editingBlog.subCategory || '',
        location: editingBlog.location || '',
        phoneNumber: editingBlog.phoneNumber || '',
        email: editingBlog.email || '',
        price: editingBlog.price,
        coverImageUrl: editingBlog.coverImageUrl || '',
      });
    }
  }, [editingBlog, cities]);

  useEffect(() => {
    const words = formData.content.trim().split(/\s+/).filter(word => word.length > 0).length;
    const chars = formData.content.length;
    setWordCount(words);
    setCharCount(chars);
  }, [formData.content]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.summary || !formData.content || !formData.cityId || !formData.category || !formData.subCategory || !formData.location) {
      toast.error('Please fill in all required fields (Title, Summary, Content, City, Category, SubCategory, Location)');
      return;
    }
    await onSave(formData);
  };

  const handleImageUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const uploadToast = toast.loading('Uploading image...');

    try {
      const response = await filesAPI.uploadImage(file);
      const imageUrl = response.url;
      const markdownImage = `\n![${file.name}](${imageUrl})\n`;
      
      const textarea = document.getElementById('content') as HTMLTextAreaElement;
      const start = textarea.selectionStart;
      const newContent = 
        formData.content.substring(0, start) + 
        markdownImage + 
        formData.content.substring(start);
      
      // If no cover image URL is set, use the first uploaded image as cover
      const updatedFormData = {
        ...formData,
        content: newContent,
        coverImageUrl: formData.coverImageUrl || imageUrl
      };
      
      setFormData(updatedFormData);
      
      if (!formData.coverImageUrl) {
        toast.success('Image uploaded and set as cover image!', { id: uploadToast });
      } else {
        toast.success('Image uploaded successfully!', { id: uploadToast });
      }
    } catch (error) {
      toast.error('Image upload failed.', { id: uploadToast });
      console.error(error);
    } finally {
      setIsUploading(false);
      if (e.target) {
        e.target.value = '';
      }
    }
  };

  const insertFormatting = (before: string, after: string = '') => {
    const textarea = document.getElementById('content') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = formData.content.substring(start, end);
    const newText = before + selectedText + after;
    
    const newContent = 
      formData.content.substring(0, start) + 
      newText + 
      formData.content.substring(end);
    
    setFormData({ ...formData, content: newContent });
    
    // Reset cursor position
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + selectedText.length);
    }, 0);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-2xl w-full max-w-6xl h-[90vh] flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-500 to-purple-600 text-white flex-shrink-0">
          <h2 className="text-2xl font-bold">
            {editingBlog ? 'Edit Blog Post' : 'Create New Blog Post'}
          </h2>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setPreviewMode(!previewMode)}
              className="flex items-center space-x-2 px-4 py-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
            >
              <Eye className="h-4 w-4" />
              <span>{previewMode ? 'Edit' : 'Preview'}</span>
            </button>
            <button
              onClick={onCancel}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto p-6">
            {!previewMode ? (
              <div className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Title *
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Enter blog title..."
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      City *
                    </label>
                    <select
                      value={formData.cityId}
                      onChange={(e) => setFormData({ ...formData, cityId: parseInt(e.target.value) })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      required
                    >
                      <option value={0}>Select a city</option>
                      {cities.map((city) => (
                        <option key={city.id} value={city.id}>
                          {city.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category *
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      required
                    >
                      <option value="">Select a category</option>
                      <option value="Gaming">Gaming</option>
                      <option value="Travel">Travel</option>
                      <option value="Tech">Tech</option>
                      <option value="Entertainment">Entertainment</option>
                      <option value="Food">Food</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      SubCategory *
                    </label>
                    <input
                      type="text"
                      value={formData.subCategory}
                      onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="e.g., Cafes, Restaurants, Bars"
                      required
                    />
                  </div>
                </div>

                {/* Location and Contact Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location *
                    </label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Full address or location"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={formData.phoneNumber}
                      onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="+1 234 567 8900"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="contact@example.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.price || ''}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value ? parseFloat(e.target.value) : undefined })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                {/* Cover Image URL */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cover Image URL
                  </label>
                  <input
                    type="text"
                    value={formData.coverImageUrl}
                    onChange={(e) => setFormData({ ...formData, coverImageUrl: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="Enter image URL or leave empty to use first uploaded image..."
                  />
                  {formData.coverImageUrl && (
                    <div className="mt-2">
                      <img 
                        src={getImageUrl(formData.coverImageUrl)} 
                        alt="Cover preview" 
                        className="w-full h-32 object-cover rounded-lg border border-gray-300"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    💡 Tip: If left empty, the first image you upload will be used as the cover image
                  </p>
                </div>

                {/* Summary */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Summary *
                  </label>
                  <textarea
                    value={formData.summary}
                    onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                    placeholder="Brief description of your blog post..."
                    required
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    {formData.summary.length}/300 characters
                  </p>
                </div>

                {/* Content Editor */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Content *
                    </label>
                    <div className="text-sm text-gray-500">
                      {wordCount} words, {charCount} characters
                    </div>
                  </div>

                  {/* Formatting Toolbar */}
                  <div className="flex items-center space-x-2 p-3 bg-gray-50 border border-gray-300 rounded-t-lg">
                    <button
                      type="button"
                      onClick={() => insertFormatting('**', '**')}
                      className="p-2 hover:bg-gray-200 rounded transition-colors"
                      title="Bold"
                    >
                      <Bold className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertFormatting('*', '*')}
                      className="p-2 hover:bg-gray-200 rounded transition-colors"
                      title="Italic"
                    >
                      <Italic className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertFormatting('\n- ', '')}
                      className="p-2 hover:bg-gray-200 rounded transition-colors"
                      title="List"
                    >
                      <List className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertFormatting('[', '](url)')}
                      className="p-2 hover:bg-gray-200 rounded transition-colors"
                      title="Link"
                    >
                      <Link2 className="h-4 w-4" />
                    </button>
                    <div className="h-4 w-px bg-gray-300 mx-2"></div>
                    <button
                      type="button"
                      onClick={handleImageUploadClick}
                      disabled={isUploading}
                      className="p-2 hover:bg-gray-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Upload Image"
                    >
                      {isUploading ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
                      ) : (
                        <Image className="h-4 w-4" />
                      )}
                    </button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      className="hidden"
                      accept="image/png, image/jpeg, image/gif"
                    />
                  </div>

                  <textarea
                    id="content"
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    rows={15}
                    className="w-full px-4 py-3 border border-gray-300 border-t-0 rounded-b-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none font-mono text-sm"
                    placeholder="Write your blog content here... You can use markdown formatting."
                    required
                  />
                </div>
              </div>
            ) : (
              /* Preview Mode */
              <div className="max-w-4xl mx-auto">
                <div className="mb-6">
                  <h1 className="text-4xl font-bold text-gray-900 mb-4">
                    {formData.title || 'Blog Title'}
                  </h1>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
                    <span>📍 {cities.find(c => c.id === formData.cityId)?.name || 'Select City'}</span>
                    <span>📝 {wordCount} words</span>
                  </div>
                  <p className="text-lg text-gray-600 leading-relaxed">
                    {formData.summary || 'Blog summary will appear here...'}
                  </p>
                </div>
                
                <div className="prose prose-lg max-w-none">
                  <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{
                    __html: formData.content || '<p>Blog content will appear here...</p>'
                  }} />
                </div>
              </div>
            )}
          </div>

          {/* Footer - Fixed at bottom */}
          <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50 flex-shrink-0">
            <div className="text-sm text-gray-500">
              {!previewMode && (
                <>
                  <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  Auto-saved
                </>
              )}
            </div>
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={onCancel}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isSubmitting || previewMode}
                className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>{editingBlog ? 'Update Post' : 'Publish Post'}</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default BlogEditor;
