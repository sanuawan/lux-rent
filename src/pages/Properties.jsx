"use client"
import { motion } from "framer-motion"
import { ChevronDown, Home } from "lucide-react"
import { useState, useEffect } from "react"
import PropertyCard from "../components/PropertyCard"
import desertResort from "../assets/images/properties-bg.png"
import { db } from "../firebase"
import { collection, getDocs } from "firebase/firestore"
import { MapPin } from "lucide-react"

const Properties = () => {
  const [filters, setFilters] = useState({
    location: "",
    priceRange: "",
    category: "",
    guests: ""
  })

  const [properties, setProperties] = useState([])
  const [filteredProperties, setFilteredProperties] = useState([])
  const [loading, setLoading] = useState(true)

  // Fetch data from Firestore
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "properties"))
        const data = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }))
        setProperties(data)
        setFilteredProperties(data)
      } catch (error) {
        console.error("Error fetching properties:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchProperties()
  }, [])

  // Apply filters whenever filters change
  useEffect(() => {
    const filtered = properties.filter(property => {
      if (filters.location && !property.location?.toLowerCase().includes(filters.location.toLowerCase())) {
        return false
      }
      if (filters.category && !property.category?.toLowerCase().includes(filters.category.toLowerCase())) {
        return false
      }
      if (filters.priceRange) {
        const [min, max] = filters.priceRange.split('-')
        const price = property.price || 0

        if (max === '+') {
          if (price < parseInt(min)) return false
        } else {
          if (price < parseInt(min) || price > parseInt(max)) return false
        }
      }
      if (filters.guests) {
        const propertyGuests = typeof property.guests === 'string'
          ? parseInt(property.guests) || 0
          : property.guests || 0

        const filterGuests = parseInt(filters.guests) || 0

        if (filters.guests === "4") {
          if (propertyGuests < 4) return false
        } else {
          if (propertyGuests !== filterGuests) return false
        }
      }
      return true
    })

    setFilteredProperties(filtered)
  }, [filters, properties])



  const handleInputChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    })
  }

  const resetFilters = () => {
    setFilters({
      location: "",
      priceRange: "",
      category: "",
      guests: ""
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section */}
      <div
        className="relative w-full bg-cover bg-center flex items-center justify-center
                   min-h-screen md:h-[600px]" // 👈 height same rakhi
        style={{ backgroundImage: `url(${desertResort})` }}
      >
        <div className="absolute inset-0 bg-black/40"></div>

        {/* Hero Content */}
        <div className="relative z-10 text-center px-4">
          {/* Desktop Title */}
          <h1 className="hidden md:block text-4xl md:text-5xl font-bold text-white mb-4">
            Luxury <span className="text-[#02BCB6]">Properties</span>
          </h1>
          <p className="hidden md:block text-xl text-white/90 max-w-2xl mx-auto">
            Discover our complete collection of premium rental properties in Pakistan
          </p>

          {/* Mobile Title */}
          <h1 className="block md:hidden text-4xl sm:text-5xl font-bold text-white relative -top-[200px]">
            {/* 👆 -top-12 kiya, taake mobile title aur upar aa jaye */}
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
              Properties
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-[#89BF91] to-[#BEB65F] opacity-50" />
            </span>
          </h1>
          <p className="block md:hidden text-lg sm:text-xl text-white/90 max-w-md mx-auto relative -top-[170px] px-2">
            Discover extraordinary properties across Pakistan
          </p>

        </div>

        {/* Filters Box */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="absolute bottom-2 inset-x-0 translate-y-1/2 w-full max-w-6xl mx-auto px-4 z-20"
        // 👆 bottom-2 kiya, taake searchbar hero se thoda 5-10px pehle end ho
        >
          <div className="bg-white/40 dark:bg-gray-800/50 backdrop-blur-md rounded-2xl shadow-xl p-6 md:p-8 border border-white/20">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6">
              {/* Location Dropdown */}
              <div className="relative">
                <select
                  name="location"
                  value={filters.location}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white/70 dark:bg-gray-700/70 border border-gray-300/50 
                             dark:border-gray-600/50 rounded-lg focus:ring-2 focus:ring-[#015E51] 
                             focus:border-transparent appearance-none text-gray-800 dark:text-white"
                >
                  <option value="">Where to?</option>
                  <option value="Islamabad">Islamabad</option>
                  <option value="Karachi">Karachi</option>
                  <option value="Lahore">Lahore</option>
                  <option value="Murree">Murree</option>
                  <option value="Hunza">Hunza</option>
                </select>
                <ChevronDown className="h-4 w-4 absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600 dark:text-gray-300 pointer-events-none" />
              </div>

              {/* Category Dropdown */}
              <div className="relative">
                <select
                  name="category"
                  value={filters.category}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white/70 dark:bg-gray-700/70 border border-gray-300/50 
                             dark:border-gray-600/50 rounded-lg focus:ring-2 focus:ring-[#015E51] 
                             focus:border-transparent appearance-none text-gray-800 dark:text-white"
                >
                  <option value="">Property Type</option>
                  <option value="Villa">Villa</option>
                  <option value="Apartment">Apartment</option>
                  <option value="House">House</option>
                  <option value="Cottage">Cottage</option>
                  <option value="Resort">Resort</option>
                </select>
                <ChevronDown className="h-4 w-4 absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600 dark:text-gray-300 pointer-events-none" />
              </div>

              {/* Price Range Dropdown */}
              <div className="relative">
                <select
                  name="priceRange"
                  value={filters.priceRange}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white/70 dark:bg-gray-700/70 border border-gray-300/50 
                             dark:border-gray-600/50 rounded-lg focus:ring-2 focus:ring-[#015E51] 
                             focus:border-transparent appearance-none text-gray-800 dark:text-white"
                >
                  <option value="">Price Range</option>
                  <option value="0-20000">Rs 0 - 20,000</option>
                  <option value="20000-30000">Rs 20,000 - 30,000</option>
                  <option value="30000-50000">Rs 30,000 - 50,000</option>
                  <option value="50000+">Rs 50,000+</option>
                </select>
                <ChevronDown className="h-4 w-4 absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600 dark:text-gray-300 pointer-events-none" />
              </div>

              {/* Guests Dropdown */}
              <div className="relative">
                <select
                  name="guests"
                  value={filters.guests}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white/70 dark:bg-gray-700/70 border border-gray-300/50 
                             dark:border-gray-600/50 rounded-lg focus:ring-2 focus:ring-[#015E51] 
                             focus:border-transparent appearance-none text-gray-800 dark:text-white"
                >
                  <option value="">Guests</option>
                  <option value="1">1 Guest</option>
                  <option value="2">2 Guests</option>
                  <option value="3">3 Guests</option>
                  <option value="4">4+ Guests</option>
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
    <Home className="h-4 w-4" />
    Search Properties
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

          // Google Maps search for nearby property dealers
          const googleMapsUrl = `https://www.google.com/maps/search/property+dealer/@${lat},${lng},15z`;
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

      {/* Properties Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <p className="text-center text-gray-500 dark:text-gray-400">Loading properties...</p>
        ) : filteredProperties.length === 0 ? (
          <div className="text-center">
            <p className="text-gray-500 dark:text-gray-400 mb-4">No properties match your filters.</p>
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
                Available Properties ({filteredProperties.length})
              </h2>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProperties.map((property) => (
                <div key={property.id} className="fade-in">
                  <PropertyCard property={property} />
                </div>
              ))}
            </div>
          </>
        )}

        {!loading && filteredProperties.length > 0 && (
          <div className="text-center mt-12">
            <button className="bg-[#015E51] hover:bg-[#014940] text-white px-8 py-3 rounded-full font-semibold transition-colors">
              Load More Properties
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Properties

