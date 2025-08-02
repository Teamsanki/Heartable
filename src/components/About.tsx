import React from 'react';
import { Heart, ExternalLink } from 'lucide-react';
import Logo from './Logo';

const About: React.FC = () => {
  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center">
          <Heart className="mr-3" size={32} />
          About Heartable
        </h1>
        <p className="text-gray-300">
          Learn more about our AI-powered content creation platform
        </p>
      </div>

      <div className="max-w-4xl mx-auto space-y-8">
        {/* Logo and Description */}
        <div className="text-center bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-8">
          <Logo size="lg" className="justify-center mb-6" />
          <h2 className="text-2xl font-bold text-white mb-4">
            AI Content Generation Platform
          </h2>
          <p className="text-gray-300 text-lg leading-relaxed">
            Heartable is your one-stop platform for creating amazing content using the power of artificial intelligence. 
            From stunning images to engaging videos and beautiful music, we bring your creative ideas to life with 
            cutting-edge AI technology.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
            <h3 className="text-xl font-semibold text-white mb-4">🎨 What We Offer</h3>
            <ul className="text-gray-300 space-y-2">
              <li>• Text-to-Image Generation</li>
              <li>• AI Code Generator</li>
              <li>• Text-to-Video Creation</li>
              <li>• YouTube Thumbnail Creator</li>
              <li>• AI Image Editor</li>
              <li>• AI Chat Assistant</li>
              <li>• Multiple AI Models & Styles</li>
              <li>• High-Quality Output</li>
            </ul>
          </div>

          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
            <h3 className="text-xl font-semibold text-white mb-4">⚡ Why Choose Heartable</h3>
            <ul className="text-gray-300 space-y-2">
              <li>• User-Friendly Interface</li>
              <li>• Free Credits for New Users</li>
              <li>• Multi-Language Support (Hindi, English, Hinglish)</li>
              <li>• Fast Generation Times</li>
              <li>• Multiple Format Support</li>
              <li>• Secure & Private</li>
              <li>• Regular Updates & New Features</li>
              <li>• Responsive Design</li>
            </ul>
          </div>
        </div>

        {/* Creator Section */}
        <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 backdrop-blur-sm border border-purple-500/30 rounded-xl p-8 text-center">
          <h3 className="text-2xl font-bold text-white mb-4">Built with ❤️ & AI</h3>
          <p className="text-gray-300 mb-6">
            Created by <span className="font-semibold text-white">Sumit Kumar</span> - 
            A passionate developer dedicated to making AI accessible to everyone.
          </p>
          
          <div className="flex justify-center space-x-4">
            <a
              href="https://instagram.com/sumitkumaronline"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white rounded-full transition-all transform hover:scale-105"
              title="Instagram"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </a>
            
            <a
              href="https://x.com/heartableai"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-gray-800 to-black hover:from-gray-900 hover:to-gray-800 text-white rounded-full transition-all transform hover:scale-105"
              title="X"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </a>
          </div>
        </div>

        {/* Tech Stack */}
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
          <h3 className="text-xl font-semibold text-white mb-4">🛠️ Built With</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="bg-gray-700/50 rounded-lg p-4">
              <div className="text-orange-400 font-bold text-lg">Firebase</div>
              <div className="text-gray-400 text-sm">Authentication & Database</div>
            </div>
            <div className="bg-gray-700/50 rounded-lg p-4">
              <div className="text-blue-400 font-bold text-lg">React</div>
              <div className="text-gray-400 text-sm">Frontend Framework</div>
            </div>
            <div className="bg-gray-700/50 rounded-lg p-4">
              <div className="text-purple-400 font-bold text-lg">OpenRouter AI</div>
              <div className="text-gray-400 text-sm">AI API Integration</div>
            </div>
            <div className="bg-gray-700/50 rounded-lg p-4">
              <div className="text-green-400 font-bold text-lg">Tailwind</div>
              <div className="text-gray-400 text-sm">Styling</div>
            </div>
          </div>
        </div>

        {/* Contact */}
        <div className="text-center bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
          <h3 className="text-xl font-semibold text-white mb-4">💬 Get in Touch</h3>
          <p className="text-gray-300 mb-4">
            Have questions, suggestions, or just want to say hi? We'd love to hear from you!
          </p>
          <div className="flex justify-center space-x-6 text-gray-400">
            <span className="flex items-center space-x-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
              <span>@heartableai</span>
            </span>
            <span className="flex items-center space-x-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
              <span>@sumitkumaronline</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
