'use client';

import { useState } from 'react';

export default function Hero() {
  const [college, setCollege] = useState('');
  const [accommodationType, setAccommodationType] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/properties');
      const data = await response.json();
      console.log('Properties:', data.properties);
      // Filter based on search (mock)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const filtered = (data.properties || []).filter((p: any) =>
        p.location?.toLowerCase().includes(college.toLowerCase()) &&
        p.type?.toLowerCase().includes(accommodationType.toLowerCase())
      );
      alert(`Found ${filtered.length} properties matching your criteria.`);
    } catch (error) {
      console.error('Search error:', error);
      alert('Error searching properties. Please try again.');
    }
  };

  return (
    <section className="relative bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6">
              <span className="text-brand-primary">Student Living</span> Made Simple
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Find affordable and comfortable PG accommodations near your college. 
              Verified listings, student-friendly amenities, and hassle-free booking.
            </p>
            
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Find Your Perfect Stay</h2>
              <form onSubmit={handleSearch}>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="college" className="block text-sm font-medium text-gray-700">
                      College/University
                    </label>
                    <select
                      id="college"
                      className="mt-1 block w-full pl-3 pr-10 py-2 text-base text-gray-900 bg-white border border-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-brand-primary rounded-md"
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      required
                    >
                      <option value="" disabled className="text-gray-500">Select Your DU College</option>
                      <option value="arsd" className="text-gray-900">Atma Ram Sanatan Dharma College (ARSD)</option>
                      <option value="cvs" className="text-gray-900">College of Vocational Studies (CVS)</option>
                      <option value="jmc" className="text-gray-900">Jesus and Mary College (JMC)</option>
                      <option value="knc" className="text-gray-900">Kamala Nehru College (KNC)</option>
                      <option value="lsr" className="text-gray-900">Lady Shri Ram College (LSR)</option>
                      <option value="motilal" className="text-gray-900">Motilal Nehru College</option>
                      <option value="other" className="text-gray-900">Other South Campus College</option>
                      <option value="ramlal" className="text-gray-900">Ram Lal Anand College</option>
                      <option value="sbsc" className="text-gray-900">Shaheed Bhagat Singh College (SBSC)</option>
                      <option value="venky" className="text-gray-900">Sri Venkateswara College (Venky)</option>
                    </select>
                  </div>
                  
                  <div>
                    <label htmlFor="accommodation" className="block text-sm font-medium text-gray-700">
                      Accommodation Type
                    </label>
                    <select
                      id="accommodation"
                      className="mt-1 block w-full pl-3 pr-10 py-2 text-base text-gray-900 bg-white border border-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-brand-primary rounded-md"
                      value={accommodationType}
                      onChange={(e) => setAccommodationType(e.target.value)}
                      required
                    >
                      <option value="" disabled className="text-gray-500">Select type</option>
                      <option value="single" className="text-gray-900">Single Room</option>
                      <option value="shared" className="text-gray-900">Shared Room</option>
                      <option value="apartment" className="text-gray-900">Full Apartment</option>
                      <option value="studio" className="text-gray-900">Studio</option>
                    </select>
                  </div>
                  
                  <div className="text-center mt-4">
                    <button
                      type="submit"
                      className="bg-brand-primary text-black py-3 px-8 rounded-md font-medium hover:bg-brand-primary-dark hover:scale-105 hover:border-0 transition duration-150 border-2 border-brand-primary hover-underline"
                    >
                      Search Accommodations
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
          
          <div className="hidden md:block relative">
            <div className="absolute -top-4 -left-4 w-24 h-24 bg-blue-100 rounded-full z-0"></div>
            <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-blue-200 rounded-full z-0"></div>
            <div className="relative z-10 rounded-lg shadow-xl h-96 overflow-hidden">
              <img src="/bg.jpg" alt="Student accommodation" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
        
      </div>
    </section>
  );
}