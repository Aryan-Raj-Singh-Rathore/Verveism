import React from 'react';
import { MapPin, Linkedin, Twitter, Instagram } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="relative bg-gradient-to-r from-purple-50 via-blue-50 to-pink-50 border-t border-gray-200 overflow-hidden">
      {/* Watermark */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
        <h1 className="text-[12rem] md:text-[16rem] lg:text-[20rem] font-bold text-purple-200/40 select-none whitespace-nowrap">
          verveism
        </h1>
      </div>

      {/* Footer Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          {/* Left - Brand */}
          <div className="flex flex-col items-center md:items-start">
            <div className="flex items-center space-x-2 mb-2">
              <div className="p-1.5 bg-gradient-to-br from-red-500 to-pink-600 rounded-lg">
                <MapPin className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">
                verve<span className="text-xs align-super">2day</span>
              </span>
            </div>
            <p className="text-xs text-gray-600">
              Empowering Discovery Through Technology
            </p>
          </div>

          {/* Right - Social & Copyright */}
          <div className="flex flex-col items-center md:items-end space-y-3">
            <div className="flex items-center space-x-3">
              <a
                href="https://linkedin.com/company/107572308"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-600 hover:text-blue-700 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-5 w-5" />
              </a>
              <a
                href="https://x.com/verveism"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-600 hover:text-sky-500 transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a
                href="https://www.instagram.com/verveism"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-600 hover:text-pink-600 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
            </div>
            <p className="text-xs text-gray-600">
              © {new Date().getFullYear()} Verve2day. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
