"use client";

import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, Bed, Bath, Users, Star } from "lucide-react";
import { auth } from "../firebase";

const PropertyCard = ({ property, index }) => {
  const navigate = useNavigate();

  const handleViewDetails = () => {
    if (auth.currentUser) {
      navigate(`/property/${property.id}`);
    } else {
      navigate("/auth", { state: { from: `/property/${property.id}` } });
    }
  };

  return (
    <motion.div
      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden 
                 transition-all duration-300 relative cursor-pointer"
      whileHover={{
        y: -8,
        scale: 1.03,
        boxShadow: "0 25px 40px rgba(0,0,0,0.15)",
        transition: { duration: 0.3, ease: "easeOut" }
      }}
      whileTap={{ scale: 0.98 }}
    >
      {/* Image Section */}
      <div className="relative h-64 overflow-hidden">
        <motion.img
          src={property.image}
          alt={property.title}
          className="w-full h-full object-cover"
          whileHover={{ scale: 1.1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
        <div className="absolute top-4 right-4 bg-[#017267] text-white px-3 py-1 rounded-full text-sm font-medium">
          {property.price}/night
        </div>
        <div className="absolute top-4 left-4 bg-black bg-opacity-70 text-white px-3 py-1 rounded-full text-sm">
          {property.category}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
      </div>

      {/* Content Section */}
      <div className="p-6">
        <div className="flex justify-between items-start mb-3">
          <motion.h3 
            className="text-xl font-bold dark:text-white"
            whileHover={{ x: 3 }}
            transition={{ duration: 0.2 }}
          >
            {property.title}
          </motion.h3>
          <motion.div 
            className="flex items-center bg-[#017267] bg-opacity-10 px-2 py-1 rounded"
            whileHover={{ scale: 1.1, rotate: 3 }}
            transition={{ duration: 0.2 }}
          >
            <Star className="h-4 w-4 fill-[#017267] text-[#017267] mr-1" />
            <span className="text-sm font-medium dark:text-white">
              {property.rating}
            </span>
          </motion.div>
        </div>

        <motion.div 
          className="flex items-center text-gray-600 dark:text-gray-300 mb-4"
          whileHover={{ x: 2 }}
          transition={{ duration: 0.2 }}
        >
          <MapPin className="h-4 w-4 mr-2" />
          <span>{property.location}</span>
        </motion.div>

        <div className="grid grid-cols-3 gap-2 mb-5">
          <motion.div 
            className="flex flex-col items-center p-2 bg-gray-50 dark:bg-gray-700 rounded-lg"
            whileHover={{ y: -2, backgroundColor: "rgba(1, 114, 103, 0.1)" }}
            transition={{ duration: 0.2 }}
          >
            <Bed className="h-5 w-5 text-[#017267] mb-1" />
            <span className="text-xs dark:text-gray-300">
              {property.bedrooms} Beds
            </span>
          </motion.div>
          <motion.div 
            className="flex flex-col items-center p-2 bg-gray-50 dark:bg-gray-700 rounded-lg"
            whileHover={{ y: -2, backgroundColor: "rgba(1, 114, 103, 0.1)" }}
            transition={{ duration: 0.2 }}
          >
            <Bath className="h-5 w-5 text-[#017267] mb-1" />
            <span className="text-xs dark:text-gray-300">
              {property.bathrooms} Baths
            </span>
          </motion.div>
          <motion.div 
            className="flex flex-col items-center p-2 bg-gray-50 dark:bg-gray-700 rounded-lg"
            whileHover={{ y: -2, backgroundColor: "rgba(1, 114, 103, 0.1)" }}
            transition={{ duration: 0.2 }}
          >
            <Users className="h-5 w-5 text-[#017267] mb-1" />
            <span className="text-xs dark:text-gray-300">
              {property.guests} Guests
            </span>
          </motion.div>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 my-4"></div>

        <div className="flex justify-between items-center">
          <motion.div
            whileHover={{ x: 2 }}
            transition={{ duration: 0.2 }}
          >
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Starting from
            </p>
            <p className="text-lg font-bold text-[#017267]">
              {property.price}
              <span className="text-sm font-normal">/night</span>
            </p>
          </motion.div>
          <motion.button
            onClick={handleViewDetails}
            className="px-4 py-2 bg-[#017267] text-white rounded-lg text-sm font-medium 
                       hover:bg-[#015a4f] transition-colors group overflow-hidden relative"
            whileHover={{ 
              scale: 1.05,
              boxShadow: "0 8px 20px rgba(1, 114, 103, 0.3)"
            }}
            whileTap={{ scale: 0.95 }}
          >
            <motion.span
              className="relative z-10"
              whileHover={{ x: -2 }}
              transition={{ duration: 0.2 }}
            >
              View Details
            </motion.span>
            <motion.span
              className="inline-block ml-2 relative z-10"
              initial={{ x: 0 }}
              whileHover={{ x: 4 }}
              transition={{ duration: 0.2 }}
            >
              →
            </motion.span>
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-[#015a4f] to-[#017267]"
              initial={{ x: "100%" }}
              whileHover={{ x: 0 }}
              transition={{ duration: 0.3 }}
            />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default PropertyCard;