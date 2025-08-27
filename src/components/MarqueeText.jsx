import React from 'react';

const SmoothMarquee = () => {
  return (
    <div className="relative overflow-hidden w-full py-6 bg-white dark:bg-dark-900">
      <div className="whitespace-nowrap animate-continuousMarquee">
        <span className="text-4xl md:text-5xl font-playfair font-bold dark:text-white inline-block mx-8">
          Why Choose <span className="text-[#015e51]">LuxRent</span>
        </span>
        <span className="text-4xl md:text-5xl font-playfair font-bold dark:text-white inline-block mx-8">
          Experience the difference that sets us apart
        </span>
      </div>
    </div>
  );
};

export default SmoothMarquee;