import { motion } from 'framer-motion';
import { Home, Car } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import desertResort from "../assets/images/bg1.png";

const Hero = () => {
  const navigate = useNavigate();

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={desertResort}
          alt="Luxury Villa at Sunset"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 w-full px-4 max-w-6xl mx-auto">
        <div className="text-center pt-12 md:pt-20 lg:pt-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-playfair font-bold text-white relative -top-6 md:-top-10">
              <span className="block">Luxury</span>
              <span
                className="italic font-bold tracking-wider relative inline-block mt-2"
                style={{
                  backgroundImage: 'linear-gradient(90deg, #89BF91, #BEB65F)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent'
                }}
              >
                Redefined
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-[#89BF91] to-[#BEB65F] opacity-50" />
              </span>
            </h1>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 0.9, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg sm:text-xl md:text-2xl text-white/90 max-w-2xl mx-auto mb-8 md:mb-12 mt-4 md:mt-2 px-4"
          >
            Discover extraordinary properties and premium vehicles that elevate your lifestyle
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-6 px-4"
          >
            <button
              onClick={() => navigate('/properties')}
              className="px-6 sm:px-8 md:px-12 py-3 sm:py-4 bg-[#017368] hover:bg-[#02504f] text-white font-medium rounded-full transition-colors duration-200 flex items-center justify-center gap-2 sm:gap-3 text-sm sm:text-base"
            >
              <Home className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>Explore Properties</span>
            </button>
            <button
              onClick={() => navigate('/vehicles')}
              className="px-6 sm:px-8 md:px-12 py-3 sm:py-4 bg-[#017368] hover:bg-[#02504f] text-white font-medium rounded-full transition-colors duration-200 flex items-center justify-center gap-2 sm:gap-3 text-sm sm:text-base"
            >
              <Car className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>Browse Vehicles</span>
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;