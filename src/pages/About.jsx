import { useEffect, useState } from 'react';
import { useAnimation } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import heroBg from '../assets/images/about.png';
import luxuryLobby from '../assets/images/about-us1.jpg';
import story from '../assets/images/bg1.png';
import ceoImage from '../assets/images/ceo-headshot.jpg';
import ctoImage from '../assets/images/cto-headshot.jpg';
import directorImage from '../assets/images/director-headshot.jpg';
import { Car } from "lucide-react";

// Animation components
const FadeIn = ({ children }) => {
  const controls = useAnimation();
  const [ref, inView] = useInView();

  useEffect(() => {
    if (inView) {
      controls.start('visible');
    }
  }, [controls, inView]);

  return (
    <div
      ref={ref}
      animate={controls}
      initial="hidden"
      transition={{ duration: 0.8 }}
      variants={{
        visible: { opacity: 1, y: 0 },
        hidden: { opacity: 0, y: 20 }
      }}
    >
      {children}
    </div>
  );
};

const About = () => {
  const [darkMode, setDarkMode] = useState(false);

  // Listen for dark mode changes from the navbar
  useEffect(() => {
    // Check initial state
    const checkDarkMode = () => {
      const isDark = document.documentElement.classList.contains('dark');
      setDarkMode(isDark);
    };

    checkDarkMode();

    // Create a mutation observer to watch for class changes on the html element
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          const isDark = document.documentElement.classList.contains('dark');
          setDarkMode(isDark);
        }
      });
    });

    // Start observing the html element for class changes
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });

    // Cleanup
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div className="pt-20 min-h-screen">
      {/* Hero Section with Background Image */}
      <section 
        className="relative py-32 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroBg})` }}
      >
        <div className="absolute inset-0 bg-black/50 dark:bg-black/70"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <FadeIn>
            <div className="text-center">
              <h1 className="text-4xl md:text-6xl font-playfair font-bold mb-6 text-white">
                About <span className="text-[#02948B]">LuxeStay</span>
              </h1>
              <p className="text-xl max-w-3xl mx-auto leading-relaxed text-gray-200 dark:text-gray-300">
                We curate the world's most exceptional luxury properties, creating unforgettable experiences for
                discerning travelers who demand nothing but the finest accommodations.
              </p>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Stats Section with Icons */}
      <section className="py-16 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Property Card */}
            <FadeIn>
              <div className="rounded-xl shadow-lg p-8 transform transition-all hover:scale-105 hover:shadow-xl bg-white dark:bg-gray-700">
                <div className="flex items-center mb-4">
                  <div className="p-3 rounded-full bg-[#02948B] bg-opacity-10 mr-4">
                    <svg className="w-8 h-8 text-[#02948B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900 dark:text-white">2,500+</h3>
                </div>
                <h4 className="text-lg font-semibold mb-2 text-gray-800 dark:text-gray-100">Properties Listed</h4>
                <p className="text-gray-600 dark:text-gray-400">Luxury properties worldwide</p>
              </div>
            </FadeIn>

            {/* Vehicles Card */}
            <FadeIn>
              <div className="rounded-xl shadow-lg p-8 transform transition-all hover:scale-105 hover:shadow-xl bg-white dark:bg-gray-700">
                <div className="flex items-center mb-4">
                  <div className="p-3 rounded-full bg-[#02948B] bg-opacity-10 mr-4">
                    <Car className="w-8 h-8 text-[#02948B]" />
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900 dark:text-white">800+</h3>
                </div>
                <h4 className="text-lg font-semibold mb-2 text-gray-800 dark:text-gray-100">Luxury Vehicles</h4>
                <p className="text-gray-600 dark:text-gray-400">Premium and exotic cars</p>
              </div>
            </FadeIn>

            {/* Clients Card */}
            <FadeIn>
              <div className="rounded-xl shadow-lg p-8 transform transition-all hover:scale-105 hover:shadow-xl bg-white dark:bg-gray-700">
                <div className="flex items-center mb-4">
                  <div className="p-3 rounded-full bg-[#02948B] bg-opacity-10 mr-4">
                    <svg className="w-8 h-8 text-[#02948B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900 dark:text-white">15,000+</h3>
                </div>
                <h4 className="text-lg font-semibold mb-2 text-gray-800 dark:text-gray-100">Happy Clients</h4>
                <p className="text-gray-600 dark:text-gray-400">Satisfied customers globally</p>
              </div>
            </FadeIn>

            {/* Experience Card */}
            <FadeIn>
              <div className="rounded-xl shadow-lg p-8 transform transition-all hover:scale-105 hover:shadow-xl bg-white dark:bg-gray-700">
                <div className="flex items-center mb-4">
                  <div className="p-3 rounded-full bg-[#02948B] bg-opacity-10 mr-4">
                    <svg className="w-8 h-8 text-[#02948B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900 dark:text-white">12+</h3>
                </div>
                <h4 className="text-lg font-semibold mb-2 text-gray-800 dark:text-gray-100">Years Experience</h4>
                <p className="text-gray-600 dark:text-gray-400">Industry expertise</p>
              </div>
            </FadeIn>

            {/* Locations Card */}
            <FadeIn>
              <div className="rounded-xl shadow-lg p-8 transform transition-all hover:scale-105 hover:shadow-xl bg-white dark:bg-gray-700">
                <div className="flex items-center mb-4">
                  <div className="p-3 rounded-full bg-[#02948B] bg-opacity-10 mr-4">
                    <svg className="w-8 h-8 text-[#02948B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900 dark:text-white">50+</h3>
                </div>
                <h4 className="text-lg font-semibold mb-2 text-gray-800 dark:text-gray-100">Global Locations</h4>
                <p className="text-gray-600 dark:text-gray-400">Cities worldwide</p>
              </div>
            </FadeIn>

            {/* Hotels Card */}
            <FadeIn>
              <div className="rounded-xl shadow-lg p-8 transform transition-all hover:scale-105 hover:shadow-xl bg-white dark:bg-gray-700">
                <div className="flex items-center mb-4">
                  <div className="p-3 rounded-full bg-[#02948B] bg-opacity-10 mr-4">
                    <svg className="w-8 h-8 text-[#02948B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900 dark:text-white">200+</h3>
                </div>
                <h4 className="text-lg font-semibold mb-2 text-gray-800 dark:text-gray-100">Partner Hotels</h4>
                <p className="text-gray-600 dark:text-gray-400">Luxury partnerships</p>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <FadeIn>
              <div>
                <h2 className="text-3xl md:text-4xl font-playfair font-bold mb-6 text-gray-900 dark:text-white">Our Story</h2>
                <p className="mb-6 leading-relaxed text-gray-600 dark:text-gray-300">
                  Founded in 2018 by a team of luxury travel enthusiasts, LuxeStay was born from a simple belief: that
                  extraordinary experiences deserve extraordinary accommodations.
                </p>
                <p className="mb-6 leading-relaxed text-gray-600 dark:text-gray-300">
                  Today, we partner with property owners across the globe to offer an exclusive collection of villas,
                  penthouses, chalets, and unique luxury properties.
                </p>
                <p className="leading-relaxed text-gray-600 dark:text-gray-300">
                  Our mission is simple: to provide our guests with access to the world's most beautiful properties while
                  delivering the personalized service that defines true luxury hospitality.
                </p>
              </div>
            </FadeIn>
            <FadeIn>
              <div className="relative group">
                <img
                  src={story}
                  alt="Luxury property interior"
                  className="w-full h-[500px] object-cover object-center rounded-2xl shadow-xl transform group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-0 bg-[#02948B] bg-opacity-0 group-hover:bg-opacity-20 rounded-2xl transition duration-500"></div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-playfair font-bold mb-4 text-gray-900 dark:text-white">Meet Our Team</h2>
              <p className="text-xl max-w-2xl mx-auto text-gray-600 dark:text-gray-300">
                The passionate individuals behind LuxeStay's success
              </p>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {/* CEO */}
            <FadeIn>
              <div className="text-center group">
                <div className="relative mb-6 overflow-hidden rounded-full w-48 h-48 mx-auto">
                  <img
                    src={ceoImage}
                    alt="Sarah Johnson"
                    className="w-full h-full object-cover transform group-hover:scale-110 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-[#02948B] bg-opacity-0 group-hover:bg-opacity-20 transition duration-500 rounded-full"></div>
                </div>
                <h3 className="text-xl font-playfair font-semibold mb-2 text-gray-900 dark:text-white">Sarah Johnson</h3>
                <p className="text-[#02948B] font-medium mb-3">Founder & CEO</p>
                <p className="text-gray-600 dark:text-gray-400">
                  Former luxury hotel executive with 15 years of hospitality experience.
                </p>
              </div>
            </FadeIn>

            {/* CTO */}
            <FadeIn>
              <div className="text-center group">
                <div className="relative mb-6 overflow-hidden rounded-full w-48 h-48 mx-auto">
                  <img
                    src={ctoImage}
                    alt="Michael Chen"
                    className="w-full h-full object-cover transform group-hover:scale-110 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-[#02948B] bg-opacity-0 group-hover:bg-opacity-20 transition duration-500 rounded-full"></div>
                </div>
                <h3 className="text-xl font-playfair font-semibold mb-2 text-gray-900 dark:text-white">Michael Chen</h3>
                <p className="text-[#02948B] font-medium mb-3">Chief Technology Officer</p>
                <p className="text-gray-600 dark:text-gray-400">
                  Tech innovator focused on creating seamless digital experiences.
                </p>
              </div>
            </FadeIn>

            {/* Director */}
            <FadeIn>
              <div className="text-center group">
                <div className="relative mb-6 overflow-hidden rounded-full w-48 h-48 mx-auto">
                  <img
                    src={directorImage}
                    alt="Emma Williams"
                    className="w-full h-full object-cover transform group-hover:scale-110 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-[#02948B] bg-opacity-0 group-hover:bg-opacity-20 transition duration-500 rounded-full"></div>
                </div>
                <h3 className="text-xl font-playfair font-semibold mb-2 text-gray-900 dark:text-white">Emma Williams</h3>
                <p className="text-[#02948B] font-medium mb-3">Director of Operations</p>
                <p className="text-gray-600 dark:text-gray-400">
                  Operations expert ensuring exceptional guest experiences.
                </p>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;