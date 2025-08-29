import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Zap, Menu, X } from 'lucide-react';

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { label: 'Features', href: '#features' },
    { label: 'Teams', href: '#teams' },
    { label: 'About', href: '#about' },
  ];

  return (
    <nav className="w-full flex items-center justify-between px-4 sm:px-6 lg:px-14 py-3 sm:py-4 bg-black/95 backdrop-blur-sm border-b border-gray-800 fixed top-0 left-0 z-50">
      
      {/* Left Side - Logo */}
      <div className="flex items-center space-x-2 sm:space-x-3">
        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
          <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
        </div>
        <span className="text-xl sm:text-2xl font-black text-white tracking-tight">
          Team<span className="text-orange-500">Manager</span>
        </span>
      </div>

      {/* Desktop Navigation */}
      <div className="hidden md:flex items-center space-x-8">
        {/* {navItems.map((item) => (
          <a
            key={item.label}
            href={item.href}
            className="text-gray-300 hover:text-white transition-colors duration-200"
          >
            {item.label}
          </a>
        ))} */}
      </div>

      {/* Right Side - Get Started Button & Mobile Menu Toggle */}
      <div className="flex items-center space-x-3 sm:space-x-4">
        <Button 
          size="lg" 
          className="hidden sm:flex bg-orange-600 hover:bg-orange-700 text-white px-4 sm:px-8 py-2 text-sm sm:text-base font-semibold shadow-lg transform hover:scale-105 transition-all duration-300"
        >
          Get Started
        </Button>
        
        {/* Mobile Menu Toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? (
            <X className="w-6 h-6 text-white" />
          ) : (
            <Menu className="w-6 h-6 text-white" />
          )}
        </Button>
      </div>

      {/* Mobile Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="absolute top-full left-0 w-full bg-black/95 border-b border-gray-800 py-4 md:hidden">
          <div className="flex flex-col space-y-4 px-4">
            {/* {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-gray-300 hover:text-white transition-colors duration-200 py-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {item.label}
              </a>
            ))} */}
            <Button 
              size="lg" 
              className="w-full bg-orange-600 hover:bg-orange-700 text-white py-2 text-sm font-semibold shadow-lg transform hover:scale-105 transition-all duration-300"
            >
              Get Started
            </Button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
