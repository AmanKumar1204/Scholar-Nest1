'use client';

import { useState } from 'react';
import Link from 'next/link';

interface HeaderProps {
  isLoggedIn?: boolean;
  onLoginClick?: () => void;
  onSignupClick?: () => void;
}

export default function Header({ isLoggedIn = false, onLoginClick, onSignupClick }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link href="/" className="text-3xl font-extrabold flex items-center">
            <img src="/logo.png" alt="Scholar&apos;s Nest" className="h-10 w-auto mr-2" />
            <span className="text-black">Scholar&apos;s</span>
            <span className="text-black ml-1">Nest</span>
          </Link>
          
          {!isLoggedIn ? (
            <>
              <nav className="hidden md:flex space-x-8">
                <Link href="#features" className="text-gray-600 hover:text-brand-primary font-medium transition duration-150 hover-underline">Features</Link>
                <Link href="#contact" className="text-gray-600 hover:text-brand-primary font-medium transition duration-150 hover-underline">Contact</Link>
              </nav>
              <div className="hidden md:flex space-x-4">
                <button onClick={onSignupClick} className="px-5 py-2 border border-brand-primary text-black rounded-lg font-semibold hover:bg-brand-primary hover:text-black hover:border-0 transition duration-300 shadow-sm hover-underline">
                  Register
                </button>
                <button onClick={onLoginClick} className="px-5 py-2 border border-brand-primary text-black rounded-lg font-semibold hover:bg-brand-primary hover:text-black hover:border-0 transition duration-300 shadow-sm hover-underline">
                  Client Login
                </button>
              </div>
            </>
          ) : (
            <>
              <nav className="hidden md:flex space-x-8">
                <Link href="#search" className="text-gray-600 hover:text-brand-primary font-medium transition duration-150">Find Stays</Link>
                <Link href="#features" className="text-gray-600 hover:text-brand-primary font-medium transition duration-150">Life Essentials</Link>
                <Link href="#contact" className="text-gray-600 hover:text-brand-primary font-medium transition duration-150">Connect</Link>
              </nav>
              <Link href="#search" className="hidden md:block px-5 py-2 border border-brand-primary text-brand-primary rounded-lg font-semibold hover:bg-brand-primary hover:text-white transition duration-300 shadow-sm">
                Pre-Book Now
              </Link>
            </>
          )}
          
          <button className="md:hidden p-2 text-brand-primary rounded-md hover:bg-gray-100 transition duration-150" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7"></path>
            </svg>
          </button>
        </div>
      </div>
      
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {!isLoggedIn ? (
              <>
                <Link href="#features" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-brand-accent/10">Features</Link>
                <Link href="#contact" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-brand-accent/10">Contact</Link>
                <div className="mt-4 space-y-2">
                  <button onClick={() => {setMobileMenuOpen(false); onSignupClick?.();}} className="block text-center w-full px-3 py-2 border border-brand-primary text-black rounded-lg font-semibold hover:bg-brand-primary hover:text-black transition duration-300">
                    Register
                  </button>
                  <button onClick={() => {setMobileMenuOpen(false); onLoginClick?.();}} className="block text-center w-full px-3 py-2 border border-brand-primary text-black rounded-lg font-semibold hover:bg-brand-primary hover:text-white transition duration-300">
                    Client Login
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link href="#search" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-brand-accent/10">Find Stays</Link>
                <Link href="#features" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-brand-accent/10">Life Essentials</Link>
                <Link href="#contact" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-brand-accent/10">Connect</Link>
                <Link href="#search" onClick={() => setMobileMenuOpen(false)} className="block text-center mt-4 px-3 py-2 border border-brand-primary text-brand-primary rounded-lg font-semibold hover:bg-brand-primary hover:text-white transition duration-300">
                  Pre-Book Now
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}