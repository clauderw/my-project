import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
const Footer = () => {
  return (
    <footer className="fixed bottom-0 left-0 right-0 z-50 bg-gray-900 text-gray-300 py-3 px-6 border-t-2 border-green-500 shadow-2xl">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center text-xs">
        {/* Left Side: Brand & Status */}
        <div className="flex items-center space-x-4">
          <span className="font-bold text-white uppercase tracking-widest">PSSMS SmartPark</span>
          <span className="hidden md:inline text-gray-600">|</span>
          <div className="flex items-center">
            <span className="h-2 w-2 bg-green-500 rounded-full animate-pulse mr-2"></span>
            <span className="text-green-400 font-medium">System Online</span>
          </div>
        </div>

        {/* Center: District Info */}
        <div className="hidden lg:block text-gray-500 italic">
          Serving Kicukiro District, Kigali, Rwanda
        </div>

        {/* Right Side: Quick Stats & Date */}
        <div className="flex items-center space-x-6">
          <p>&copy; {new Date().getFullYear()}</p>
          <div className="flex space-x-3">
             <button className="hover:text-white transition">Support</button>
             <button className="hover:text-white transition">Privacy</button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;