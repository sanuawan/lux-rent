"use client"

import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { doc, getDoc } from "firebase/firestore"
import { db } from "../firebase"
import { MapPin, Star, Check, Calendar, Users, Car, Fuel, Heart, ChevronLeft, ChevronRight, ArrowLeft, X } from "lucide-react"

const VehicleDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [currentImage, setCurrentImage] = useState(0)
  const [isFavorite, setIsFavorite] = useState(false)
  const [vehicle, setVehicle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showImageModal, setShowImageModal] = useState(false)
  const [bookingDetails, setBookingDetails] = useState({
    pickUp: "",
    dropOff: "",
    driverOption: "self",
    insuranceOption: "basic"
  })

  // Fix scroll position on component mount
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // Fetch vehicle data from Firebase
  useEffect(() => {
    const fetchVehicle = async () => {
      try {
        setLoading(true)
        const docRef = doc(db, "vehicles", id)
        const docSnap = await getDoc(docRef)

        if (docSnap.exists()) {
          setVehicle({ id: docSnap.id, ...docSnap.data() })
        } else {
          setError("Vehicle not found")
        }
      } catch (err) {
        console.error("Error fetching vehicle:", err)
        setError("Failed to load vehicle details")
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchVehicle()
    }
  }, [id])

  // Handle keyboard navigation for image modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (showImageModal) {
        if (e.key === 'ArrowRight') nextImage();
        if (e.key === 'ArrowLeft') prevImage();
        if (e.key === 'Escape') setShowImageModal(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showImageModal]);

  // Calculate days between pick-up and drop-off
const calculateDays = () => {
  if (!bookingDetails.pickUp || !bookingDetails.dropOff) return 0;
  const start = new Date(bookingDetails.pickUp);
  const end = new Date(bookingDetails.dropOff);

  // agar dropOff pickUp se pehle hai → invalid
  if (end < start) return 0;

  const timeDiff = end - start;
  let days = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

  // ✅ same-day booking ko 1 din count karo
  return days === 0 ? 1 : days;
};


  // Calculate total price based on days and options
  const calculateTotalPrice = () => {
    if (!vehicle) return 0;

    const days = calculateDays();
    if (days === 0) return 0;

    const basePrice = vehicle.price * days;
    const driverFee = bookingDetails.driverOption === "with-driver" ? 5000 * days : 0;
    const insuranceFee = bookingDetails.insuranceOption === "premium" ? 3000 : 0;
    const serviceFee = 2000;

    return basePrice + driverFee + insuranceFee + serviceFee;
  };

  // Handle reserve now button click - ✅ UPDATED WITH NAVIGATION
const handleReserveNow = () => {
  if (!bookingDetails.pickUp || !bookingDetails.dropOff) {
    alert("Please select pick-up and drop-off dates");
    return;
  }

  const days = calculateDays();
  if (days <= 0) {
    alert("Drop-off date must be same or after pick-up date");
    return;
  }

  navigate(`/vehicle/${id}/payment`, {
    state: {
      vehicle: vehicle,
      bookingDetails: bookingDetails,
      days: days,
      total: calculateTotalPrice()
    }
  });
};


  const nextImage = () => {
    if (vehicle?.images) {
      setCurrentImage((prev) => (prev === vehicle.images.length - 1 ? 0 : prev + 1))
    }
  }

  const prevImage = () => {
    if (vehicle?.images) {
      setCurrentImage((prev) => (prev === 0 ? vehicle.images.length - 1 : prev - 1))
    }
  }

  if (loading) {
    return (
      <div className="pt-20 min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#015E51] mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-300">Loading vehicle details...</p>
        </div>
      </div>
    )
  }

  if (error || !vehicle) {
    return (
      <div className="pt-20 min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Vehicle Not Found</h2>
          <p className="text-gray-600 dark:text-gray-300">{error || "The vehicle you're looking for doesn't exist."}</p>
          <button
            onClick={() => navigate("/vehicles")}
            className="mt-4 px-4 py-2 bg-[#015E51] text-white rounded-lg hover:bg-[#014940] transition-colors"
          >
            Back to Vehicles
          </button>
        </div>
      </div>
    )
  }

  const days = calculateDays();
  const totalPrice = calculateTotalPrice();
  const driverFee = bookingDetails.driverOption === "with-driver" ? 5000 * days : 0;
  const insuranceFee = bookingDetails.insuranceOption === "premium" ? 3000 : 0;

  return (
    <div className="pt-20 min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate("/vehicles")}
          className="flex items-center text-[#015E51] hover:text-[#014940] dark:text-[#02BCB6] dark:hover:text-[#029690] mb-6 transition-colors"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to Vehicles
        </button>

        {/* Image Gallery */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
          <div className="relative">
            <img
              src={vehicle.images[currentImage]}
              alt={vehicle.title}
              className="w-full h-96 lg:h-[500px] object-cover rounded-2xl shadow-lg cursor-pointer"
              onClick={() => setShowImageModal(true)}
            />
            <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 text-white px-3 py-1 rounded-full text-sm">
              {currentImage + 1} / {vehicle.images.length}
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); prevImage(); }}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); nextImage(); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {vehicle.images.slice(1, 5).map((image, index) => (
              <img
                key={index}
                src={image}
                alt={`${vehicle.title} ${index + 2}`}
                className="w-full h-44 lg:h-60 object-cover rounded-xl shadow-md cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => setCurrentImage(index + 1)}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Booking Card - On mobile it should appear first */}
          <div className="lg:col-span-1 order-1 lg:order-2">
            <div className="bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-2xl p-6 sticky top-24 shadow-lg transition-colors duration-300">
              <div className="text-center mb-6">
                <div className="text-3xl font-bold text-gray-900 dark:text-white">
                  Rs {vehicle.price.toLocaleString()}
                  <span className="text-lg font-normal text-gray-600 dark:text-gray-300">/day</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Calendar className="inline h-4 w-4 mr-1 text-[#015E51] dark:text-[#02BCB6]" />
                      Pick Up
                    </label>
                    <input
                      type="date"
                      value={bookingDetails.pickUp}
                      onChange={(e) => setBookingDetails({ ...bookingDetails, pickUp: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#015E51] dark:focus:ring-[#02BCB6] focus:border-transparent bg-white dark:bg-gray-700 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                      required
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Calendar className="inline h-4 w-4 mr-1 text-[#015E51] dark:text-[#02BCB6]" />
                      Drop Off
                    </label>
                    <input
                      type="date"
                      value={bookingDetails.dropOff}
                      onChange={(e) => setBookingDetails({ ...bookingDetails, dropOff: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#015E51] dark:focus:ring-[#02BCB6] focus:border-transparent bg-white dark:bg-gray-700 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                      required
                      min={bookingDetails.pickUp || new Date().toISOString().split('T')[0]}
                      disabled={!bookingDetails.pickUp}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <Users className="inline h-4 w-4 mr-1 text-[#015E51] dark:text-[#02BCB6]" />
                    Driver Option
                  </label>
                  <select
                    value={bookingDetails.driverOption}
                    onChange={(e) => setBookingDetails({ ...bookingDetails, driverOption: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#015E51] dark:focus:ring-[#02BCB6] focus:border-transparent bg-white dark:bg-gray-700 dark:text-white"
                  >
                    <option value="self" className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white">Self Drive</option>
                    <option value="with-driver" className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white">With Driver (+Rs 5,000/day)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Insurance Option
                  </label>
                  <select
                    value={bookingDetails.insuranceOption}
                    onChange={(e) => setBookingDetails({ ...bookingDetails, insuranceOption: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#015E51] dark:focus:ring-[#02BCB6] focus:border-transparent bg-white dark:bg-gray-700 dark:text-white"
                  >
                    <option value="basic" className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white">Basic Insurance</option>
                    <option value="premium" className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white">Premium Coverage (+Rs 3,000)</option>
                  </select>
                </div>

                <button
                  onClick={handleReserveNow} // ✅ NAVIGATION WALA BUTTON
                  className="w-full bg-[#015E51] hover:bg-[#014940] dark:bg-[#02BCB6] dark:hover:bg-[#029690] text-white py-4 rounded-lg font-semibold transition-colors duration-200 text-lg"
                >
                  Reserve Now
                </button>
              </div>

              {days > 0 && (
                <div className="mt-6 space-y-2 text-sm text-gray-600 dark:text-gray-300">
                  <div className="flex justify-between">
                    <span>Rs {vehicle.price.toLocaleString()} x {days} days</span>
                    <span>Rs {(vehicle.price * days).toLocaleString()}</span>
                  </div>
                  {driverFee > 0 && (
                    <div className="flex justify-between">
                      <span>Driver fee ({days} days)</span>
                      <span>Rs {driverFee.toLocaleString()}</span>
                    </div>
                  )}
                  {insuranceFee > 0 && (
                    <div className="flex justify-between">
                      <span>Premium insurance</span>
                      <span>Rs {insuranceFee.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Service fee</span>
                    <span>Rs 2,000</span>
                  </div>
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-2 flex justify-between font-semibold text-gray-900 dark:text-white">
                    <span>Total</span>
                    <span>Rs {totalPrice.toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Vehicle Info */}
          <div className="lg:col-span-2 order-2 lg:order-1">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6 transition-colors duration-300">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
                  {vehicle.title}
                </h1>
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => setIsFavorite(!isFavorite)}
                    className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Heart className={`h-6 w-6 ${isFavorite ? "fill-red-500 text-red-500" : "text-gray-400"}`} />
                  </button>
                  <div className="flex items-center bg-[#015E51] bg-opacity-10 dark:bg-[#02BCB6] dark:bg-opacity-20 px-3 py-1 rounded-full">
                    <Star className="h-5 w-5 fill-[#015E51] text-[#015E51] dark:fill-[#02BCB6] dark:text-[#02BCB6] mr-1" />
                    <span className="font-medium dark:text-white">
                      {vehicle.rating} <span className="text-gray-600 dark:text-gray-300">({vehicle.reviews} reviews)</span>
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-gray-600 dark:text-gray-300 mb-4 flex items-center text-lg">
                <MapPin className="h-5 w-5 mr-2 text-[#015E51] dark:text-[#02BCB6]" />
                {vehicle.location}
              </p>

              <div className="flex flex-wrap gap-6 text-gray-600 dark:text-gray-300 mb-6">
                <span className="flex items-center">
                  <Users className="h-5 w-5 mr-2 text-[#015E51] dark:text-[#02BCB6]" />
                  {vehicle.seats} Seats
                </span>
                <span className="flex items-center">
                  <Car className="h-5 w-5 mr-2 text-[#015E51] dark:text-[#02BCB6]" />
                  {vehicle.category}
                </span>
                <span className="flex items-center">
                  <Fuel className="h-5 w-5 mr-2 text-[#015E51] dark:text-[#02BCB6]" />
                  {vehicle.fuelType}
                </span>
                <span className="flex items-center">
                  {vehicle.transmission} Transmission
                </span>
                <span className="flex items-center">
                  Year: {vehicle.year}
                </span>
                <span className="flex items-center">
                  Mileage: {vehicle.mileage}
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6 transition-colors duration-300">
              <h2 className="text-2xl font-semibold mb-4 dark:text-white">About This Vehicle</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                {vehicle.description}
              </p>
            </div>

            {/* Features */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6 transition-colors duration-300">
              <h2 className="text-2xl font-semibold mb-4 dark:text-white">Features</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {vehicle.features.map((feature, index) => (
                  <div key={index} className="flex items-center text-gray-600 dark:text-gray-300">
                    <Check className="h-5 w-5 text-[#015E51] dark:text-[#02BCB6] mr-3" />
                    {feature}
                  </div>
                ))}
              </div>
            </div>

            {/* Owner Info */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 transition-colors duration-300">
              <h2 className="text-2xl font-semibold mb-4 dark:text-white">Meet The Owner</h2>
              <div className="flex items-center space-x-4">
                <img
                  src={vehicle.owner.image}
                  alt={vehicle.owner.name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-[#015E51] dark:border-[#02BCB6]"
                />
                <div>
                  <h3 className="text-xl font-semibold dark:text-white">{vehicle.owner.name}</h3>
                  <div className="flex items-center text-gray-600 dark:text-gray-300 text-sm">
                    <Star className="h-4 w-4 fill-[#015E51] text-[#015E51] dark:fill-[#02BCB6] dark:text-[#02BCB6] mr-1" />
                    {vehicle.owner.rating} • {vehicle.owner.vehicles} vehicles • Owner since {vehicle.owner.joinedYear}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full Screen Image Modal with Navigation */}
      {showImageModal && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-95 flex items-center justify-center">
          <button
            className="absolute top-6 right-6 text-white text-3xl z-50"
            onClick={() => setShowImageModal(false)}
          >
            <X className="h-8 w-8" />
          </button>

          {/* Navigation Arrows */}
          <button
            onClick={prevImage}
            className="absolute left-6 bg-black bg-opacity-50 text-white p-3 rounded-full hover:bg-opacity-75 transition-all z-30"
          >
            <ChevronLeft className="h-8 w-8" />
          </button>

          <img
            src={vehicle.images[currentImage]}
            alt="Full View"
            className="max-h-full max-w-full object-contain"
          />

          <button
            onClick={nextImage}
            className="absolute right-6 bg-black bg-opacity-50 text-white p-3 rounded-full hover:bg-opacity-75 transition-all z-30"
          >
            <ChevronRight className="h-8 w-8" />
          </button>

          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-70 text-white px-4 py-2 rounded-full text-lg">
            {currentImage + 1} / {vehicle.images.length}
          </div>
        </div>
      )}
    </div>
  )
}

export default VehicleDetail