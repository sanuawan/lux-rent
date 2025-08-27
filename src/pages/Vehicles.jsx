"use client"
import { auth, db } from "../firebase";
import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { motion } from "framer-motion";
import { Heart, Star, MapPin, Users, Car, Fuel, Car as CarIcon, ChevronDown } from "lucide-react";
import { collection, getDocs } from "firebase/firestore";

import bg from "../assets/images/car-hero.png";

const Vehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [filteredVehicles, setFilteredVehicles] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [filters, setFilters] = useState({
    brand: "",
    priceRange: "",
    vehicleType: "",
    seats: "",
  });
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  // ✅ Fetch vehicles from Firestore
  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "vehicles"));
        const vehiclesData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setVehicles(vehiclesData);
        setFilteredVehicles(vehiclesData);
      } catch (error) {
        console.error("Error fetching vehicles:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchVehicles();
  }, []);

  // Apply filters whenever filters change
  useEffect(() => {
    const filtered = vehicles.filter(vehicle => {
      // Brand filter (partial match)
      if (filters.brand && !vehicle.title.toLowerCase().includes(filters.brand.toLowerCase())) {
        return false;
      }

      // Price range filter
      if (filters.priceRange) {
        const [min, max] = filters.priceRange.split('-');
        const price = vehicle.price || 0;

        if (max === '+') {
          if (price < parseInt(min)) return false;
        } else {
          if (price < parseInt(min) || price > parseInt(max)) return false;
        }
      }

      // Vehicle type filter (partial match)
      if (filters.vehicleType && !vehicle.category.toLowerCase().includes(filters.vehicleType.toLowerCase())) {
        return false;
      }

      // Seats filter (updated)
      if (filters.seats) {
        const seatsFilter = parseInt(filters.seats);
        const vehicleSeats = vehicle.seats || 0;

        if (filters.seats === "7") {
          // For "7+ Seats" option
          if (vehicleSeats < 7) return false;
        } else {
          // For exact seat counts
          if (vehicleSeats !== seatsFilter) return false;
        }
      }

      return true;
    });

    setFilteredVehicles(filtered);
  }, [filters, vehicles]);

  const handleBookNow = (vehicleId) => {
    if (auth.currentUser) {
      navigate(`/vehicles/${vehicleId}`);
    } else {
      navigate("/auth", { state: { from: `/vehicles/${vehicleId}` } });
    }
  };

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const resetFilters = () => {
    setFilters({
      brand: "",
      priceRange: "",
      vehicleType: "",
      seats: "",
    });
  };

  const getTagColor = (tag) => {
    const colors = {
      "Luxury": "bg-gradient-to-r from-[#015E51] to-[#02BCB6]",
      "Featured": "bg-gradient-to-r from-[#015E51] to-[#02BCB6]",
      "Premium": "bg-gradient-to-r from-[#027A73] to-[#02BCB6]",
      "Executive": "bg-gradient-to-r from-[#015E51] to-[#027A73]",
      "Exclusive": "bg-gradient-to-r from-[#015E51] to-[#02BCB6]",
      "Eco-Friendly": "bg-green-600",
      "Off-Road": "bg-amber-600"
    };
    return colors[tag] || "bg-gray-500";
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section with Background Image */}
      <div
        className="relative w-full bg-cover bg-center flex items-center justify-center
                   min-h-screen md:h-[600px]"
        style={{ backgroundImage: `url(${bg})` }}
      >
        <div className="absolute inset-0 bg-black/40"></div>

        {/* Hero Content */}
        <div className="relative z-10 text-center px-4">
          {/* Desktop Title */}
          <h1 className="hidden md:block text-4xl md:text-5xl font-bold text-white mb-4">
            Luxury <span className="text-[#02BCB6]">Vehicles</span>
          </h1>
          <p className="hidden md:block text-xl text-white/90 max-w-2xl mx-auto">
            Discover premium rental vehicles across Pakistan's major cities
          </p>

          {/* Mobile Title */}
          <h1 className="block md:hidden text-4xl sm:text-5xl font-bold text-white relative -top-[200px]">
            <span className="block">Luxury</span>
            <span
              className="italic font-bold tracking-wider inline-block mt-2"
              style={{
                backgroundImage: 'linear-gradient(90deg, #89BF91, #BEB65F)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent'
              }}
            >
              Vehicles
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-[#89BF91] to-[#BEB65F] opacity-50" />
            </span>
          </h1>
          <p className="block md:hidden text-lg sm:text-xl text-white/90 max-w-md mx-auto relative -top-[170px] px-2">
            Discover premium vehicles across Pakistan
          </p>
        </div>

        {/* Search Filters Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="absolute bottom-2 inset-x-0 translate-y-1/2 w-full max-w-6xl mx-auto px-4 z-20"
        >
          <div className="bg-white/40 dark:bg-gray-800/50 backdrop-blur-md rounded-2xl shadow-xl p-6 md:p-8 border border-white/20">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6">
              {/* Brand Filter */}
              <div className="relative">
                <input
                  type="text"
                  name="brand"
                  value={filters.brand}
                  onChange={handleFilterChange}
                  placeholder="Search brand..."
                  className="w-full px-4 py-3 bg-white/70 dark:bg-gray-700/70 
                             border border-gray-300/50 dark:border-gray-600/50 
                             rounded-lg focus:ring-2 focus:ring-[#015E51] focus:border-transparent
                             text-gray-800 dark:text-white"
                />
              </div>

              {/* Price Range */}
              <div className="relative">
                <select
                  name="priceRange"
                  value={filters.priceRange}
                  onChange={handleFilterChange}
                  className="w-full px-4 py-3 bg-white/70 dark:bg-gray-700/70 
                             border border-gray-300/50 dark:border-gray-600/50 
                             rounded-lg focus:ring-2 focus:ring-[#015E51] focus:border-transparent
                             text-gray-800 dark:text-white appearance-none"
                >
                  <option value="">Price Range</option>
                  <option value="0-20000">Rs 0 - 20,000</option>
                  <option value="20000-30000">Rs 20,000 - 30,000</option>
                  <option value="30000+">Rs 30,000+</option>
                </select>
                <ChevronDown className="h-4 w-4 absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600 dark:text-gray-300 pointer-events-none" />
              </div>

              {/* Vehicle Type */}
              <div className="relative">
                <input
                  type="text"
                  name="vehicleType"
                  value={filters.vehicleType}
                  onChange={handleFilterChange}
                  placeholder="Search type..."
                  className="w-full px-4 py-3 bg-white/70 dark:bg-gray-700/70 
                             border border-gray-300/50 dark:border-gray-600/50 
                             rounded-lg focus:ring-2 focus:ring-[#015E51] focus:border-transparent
                             text-gray-800 dark:text-white"
                />
              </div>

              {/* Seats */}
              <div className="relative">
                <select
                  name="seats"
                  value={filters.seats}
                  onChange={handleFilterChange}
                  className="w-full px-4 py-3 bg-white/70 dark:bg-gray-700/70 
                             border border-gray-300/50 dark:border-gray-600/50 
                             rounded-lg focus:ring-2 focus:ring-[#015E51] focus:border-transparent
                             text-gray-800 dark:text-white appearance-none"
                >
                  <option value="">Seats</option>
                  <option value="2">2 Seats</option>
                  <option value="4">4 Seats</option>
                  <option value="5">5 Seats</option>
                  <option value="6">6 Seats</option>
                  <option value="7">7+ Seats</option>
                </select>
                <ChevronDown className="h-4 w-4 absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600 dark:text-gray-300 pointer-events-none" />
              </div>
            </div>

{/* Action Buttons */}
<div className="flex flex-col sm:flex-row justify-center gap-4 mt-6 px-2">
  <button
    onClick={resetFilters}
    className="px-6 sm:px-8 py-3 bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium rounded-full transition-colors w-full sm:w-auto"
  >
    Reset Filters
  </button>

  <button
    className="px-6 sm:px-8 py-3 bg-[#017368] hover:bg-[#02504f] text-white font-medium rounded-full transition-colors w-full sm:w-auto flex items-center justify-center gap-2"
  >
    <CarIcon className="h-4 w-4" />
    Search Vehicles
  </button>

  {/* Nearby Button */}
  <button
    onClick={() => {
      if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser");
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          // Google Maps search for nearby vehicle showrooms
          const googleMapsUrl = `https://www.google.com/maps/search/vehicle+showroom/@${lat},${lng},15z`;
          window.open(googleMapsUrl, "_blank");
        },
        () => alert("Unable to fetch your location")
      );
    }}
    className="px-6 sm:px-8 py-3 bg-[#017368] hover:bg-[#02504f] text-white font-medium rounded-full transition-colors w-full sm:w-auto flex items-center justify-center gap-2"
  >
    <MapPin className="h-4 w-4" />
    Nearby
  </button>
</div>

          </div>
        </motion.div>
      </div>

      {/* Vehicles Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <p className="text-center text-gray-500 dark:text-gray-400">Loading vehicles...</p>
        ) : filteredVehicles.length === 0 ? (
          <div className="text-center">
            <p className="text-gray-500 dark:text-gray-400 mb-4">No vehicles match your filters.</p>
            <button
              onClick={resetFilters}
              className="bg-[#015E51] hover:bg-[#014940] text-white px-6 py-2 rounded-full font-medium transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Available Vehicles ({filteredVehicles.length})
              </h2>
              {Object.values(filters).some(filter => filter !== "") && (
                <button
                  onClick={resetFilters}
                  className="text-sm text-[#015E51] hover:underline"
                >
                  Clear all filters
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredVehicles.map((vehicle) => (
                <div key={vehicle.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300">
                  <div className="relative h-48 w-full">
                    <img
                      src={vehicle.image}
                      alt={vehicle.title}
                      className="w-full h-full object-cover"
                    />

                    {/* Tags */}
                    <div className="absolute top-3 left-3 flex gap-2">
                      {vehicle.tags?.map((tag) => (
                        <span
                          key={tag}
                          className={`px-2 py-1 text-xs font-semibold text-white rounded-full ${getTagColor(tag)}`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Favorite Button */}
                    <button
                      onClick={() => toggleFavorite(vehicle.id)}
                      className="absolute top-3 right-3 p-2 bg-white/80 rounded-full"
                    >
                      <Heart className={`w-5 h-5 ${favorites.includes(vehicle.id) ? "fill-red-500 text-red-500" : "text-gray-400"}`} />
                    </button>

                    {/* Rating Badge */}
                    <div className="absolute bottom-3 right-3 bg-black/80 text-white px-2 py-1 rounded-full flex items-center">
                      <Star className="w-4 h-4 fill-yellow-400 mr-1" />
                      <span className="text-sm">{vehicle.rating}</span>
                    </div>
                  </div>

                  <div className="p-5">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">{vehicle.title}</h3>
                    <div className="flex items-center mt-1 text-gray-600 dark:text-gray-300">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span className="text-sm">{vehicle.location}</span>
                    </div>

                    <p className="mt-3 text-gray-600 dark:text-gray-400 text-sm">
                      {vehicle.description}
                    </p>

                    <div className="flex gap-4 mt-4 text-sm">
                      <div className="flex items-center text-gray-700 dark:text-gray-300">
                        <Users className="w-4 h-4 mr-1" />
                        <span>{vehicle.seats} Seats</span>
                      </div>
                      <div className="flex items-center text-gray-700 dark:text-gray-300">
                        <Car className="w-4 h-4 mr-1" />
                        <span>{vehicle.category}</span>
                      </div>
                      <div className="flex items-center text-gray-700 dark:text-gray-300">
                        <Fuel className="w-4 h-4 mr-1" />
                        <span>{vehicle.fuelType}</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center mt-5">
                      <div>
                        <span className="text-2xl font-bold text-[#015E51]">Rs {vehicle.price?.toLocaleString()}</span>
                        <span className="text-gray-500 dark:text-gray-400 text-sm ml-1">/ day</span>
                      </div>
                      <button
                        onClick={() => handleBookNow(vehicle.id)}
                        className="px-4 py-2 bg-[#015E51] text-white rounded-lg hover:bg-[#014940] transition-colors"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Load More (optional) */}
        {!loading && filteredVehicles.length > 0 && (
          <div className="text-center mt-12">
            <button className="bg-[#015E51] hover:bg-[#014940] text-white px-8 py-3 rounded-full font-semibold transition-colors">
              Load More Vehicles
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Vehicles;