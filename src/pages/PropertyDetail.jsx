import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MapPin, Bed, Bath, Users, Star, Check, Calendar, ArrowLeft, X, ChevronLeft, ChevronRight } from "lucide-react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

const PropertyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [darkMode, setDarkMode] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [bookingDetails, setBookingDetails] = useState({
    checkIn: "",
    checkOut: "",
    guests: 1
  });

  // Check for saved theme preference or system preference
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

    if (savedTheme === "dark" || (!savedTheme && prefersDark)) {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  // Fix scroll position on component mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Fetch property data from Firebase
  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const docRef = doc(db, "properties", id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setProperty({ id: docSnap.id, ...docSnap.data() });
        } else {
          console.log("No such property!");
        }
      } catch (error) {
        console.error("Error fetching property:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  // Image navigation functions
  const nextImage = () => {
    setCurrentImage((prev) =>
      prev === property.images.length - 1 ? 0 : prev + 1
    );
  };

  const prevImage = () => {
    setCurrentImage((prev) =>
      prev === 0 ? property.images.length - 1 : prev - 1
    );
  };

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

  // Calculate nights between check-in and check-out
  const calculateNights = () => {
    if (!bookingDetails.checkIn || !bookingDetails.checkOut) return 0;
    const start = new Date(bookingDetails.checkIn);
    const end = new Date(bookingDetails.checkOut);
    const timeDiff = end - start;
    return Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
  };

  // Calculate total price based on nights and guests
  const calculateTotalPrice = () => {
    if (!property) return 0;

    const nights = calculateNights();
    if (nights === 0) return 0;

    const basePrice = property.price * nights;
    const guestSurcharge = Math.max(0, (bookingDetails.guests - 1) * 500); // Rs 500 per extra guest
    const cleaningFee = 1500;
    const serviceFee = 2000;

    return basePrice + guestSurcharge + cleaningFee + serviceFee;
  };

  // Handle reserve now button click
  const handleReserveNow = () => {
    if (!bookingDetails.checkIn || !bookingDetails.checkOut) {
      alert("Please select check-in and check-out dates");
      return;
    }

    const nights = calculateNights();
    if (nights <= 0) {
      alert("Check-out date must be after check-in date");
      return;
    }

    navigate(`/property/${id}/payment`, {
      state: {
        property: property,
        bookingDetails: bookingDetails,
        nights: nights
      }
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900 transition-colors duration-300">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#015E51] mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-300">Loading property details...</p>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900 transition-colors duration-300">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Property not found</h2>
          <button
            onClick={() => navigate("/properties")}
            className="mt-4 px-4 py-2 bg-[#015E51] text-white rounded-lg hover:bg-[#014940] transition-colors"
          >
            Back to Properties
          </button>
        </div>
      </div>
    );
  }

  const nights = calculateNights();
  const totalPrice = calculateTotalPrice();
  const guestSurcharge = Math.max(0, (bookingDetails.guests - 1) * 500);

  return (
    <div className="pt-20 min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button - Always visible */}
        <button
          onClick={() => navigate("/properties")}
          className="flex items-center text-[#015E51] hover:text-[#014940] dark:text-[#02BCB6] dark:hover:text-[#89BF91] mb-6 transition-colors"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to Properties
        </button>

        {/* Image Gallery */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="relative">
            <img
              src={property.images[currentImage]}
              alt={property.title}
              className="w-full h-96 lg:h-[500px] object-cover rounded-2xl shadow-lg cursor-pointer"
              onClick={() => setShowImageModal(true)}
            />
            {/* Navigation Arrows */}
            <button
              onClick={(e) => { e.stopPropagation(); prevImage(); }}
              className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75 transition-all"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); nextImage(); }}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75 transition-all"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
            <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 text-white px-3 py-1 rounded-full text-sm">
              {currentImage + 1} / {property.images.length}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {property.images.slice(1, 5).map((image, index) => (
              <img
                key={index}
                src={image}
                alt={`${property.title} ${index + 2}`}
                className="w-full h-44 lg:h-60 object-cover rounded-xl shadow-md cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => setCurrentImage(index + 1)}
              />
            ))}
          </div>
        </div>

        {/* Responsive Layout Change */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* On mobile booking card first */}
          <div className="order-1 lg:order-2 lg:col-span-1">
            {/* Booking Card */}
            <div className="bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-2xl p-6 sticky top-24 shadow-lg transition-colors duration-300">
              <div className="text-center mb-6">
                <div className="text-3xl font-bold text-gray-900 dark:text-white">
                  Rs {property.price.toLocaleString()}
                  <span className="text-lg font-normal text-gray-600 dark:text-gray-300">/night</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Calendar className="inline h-4 w-4 mr-1 text-[#015E51] dark:text-[#02BCB6]" />
                      Check In
                    </label>
                    <input
                      type="date"
                      value={bookingDetails.checkIn}
                      onChange={(e) => setBookingDetails({ ...bookingDetails, checkIn: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#015E51] focus:border-transparent bg-white dark:bg-gray-700 dark:text-white"
                      required
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Calendar className="inline h-4 w-4 mr-1 text-[#015E51] dark:text-[#02BCB6]" />
                      Check Out
                    </label>
                    <input
                      type="date"
                      value={bookingDetails.checkOut}
                      onChange={(e) => setBookingDetails({ ...bookingDetails, checkOut: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#015E51] focus:border-transparent bg-white dark:bg-gray-700 dark:text-white"
                      required
                      min={bookingDetails.checkIn || new Date().toISOString().split('T')[0]}
                      disabled={!bookingDetails.checkIn}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <Users className="inline h-4 w-4 mr-1 text-[#015E51] dark:text-[#02BCB6]" />
                    Guests
                  </label>
                  <select
                    value={bookingDetails.guests}
                    onChange={(e) => setBookingDetails({ ...bookingDetails, guests: parseInt(e.target.value) })}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#015E51] focus:border-transparent bg-white dark:bg-gray-700 dark:text-white"
                  >
                    {[...Array(property.guests)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {i + 1} {i + 1 === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={handleReserveNow}
                  className="w-full bg-[#015E51] hover:bg-[#014940] dark:bg-[#02BCB6] dark:hover:bg-[#029690] text-white py-4 rounded-lg font-semibold transition-colors duration-200 text-lg"
                >
                  Reserve Now
                </button>
              </div>

              {nights > 0 && (
                <div className="mt-6 space-y-2 text-sm text-gray-600 dark:text-gray-300">
                  <div className="flex justify-between">
                    <span>Rs {property.price.toLocaleString()} x {nights} nights</span>
                    <span>Rs {(property.price * nights).toLocaleString()}</span>
                  </div>
                  {guestSurcharge > 0 && (
                    <div className="flex justify-between">
                      <span>Extra guest charge ({bookingDetails.guests - 1} guests)</span>
                      <span>Rs {guestSurcharge.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Cleaning fee</span>
                    <span>Rs 1,500</span>
                  </div>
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

          {/* Property Info */}
          <div className="order-2 lg:order-1 lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6 transition-colors duration-300">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
                  {property.title}
                </h1>
                <div className="flex items-center bg-[#015E51] bg-opacity-10 dark:bg-[#02BCB6] dark:bg-opacity-20 px-3 py-1 rounded-full">
                  <Star className="h-5 w-5 fill-[#015E51] text-[#015E51] dark:fill-[#02BCB6] dark:text-[#02BCB6] mr-1" />
                  <span className="font-medium dark:text-white">
                    {property.rating} <span className="text-gray-600 dark:text-gray-300">({property.reviews} reviews)</span>
                  </span>
                </div>
              </div>

              <p className="text-gray-600 dark:text-gray-300 mb-4 flex items-center text-lg">
                <MapPin className="h-5 w-5 mr-2 text-[#015E51] dark:text-[#02BCB6]" />
                {property.location}
              </p>

              <div className="flex flex-wrap gap-6 text-gray-600 dark:text-gray-300 mb-6">
                <span className="flex items-center">
                  <Bed className="h-5 w-5 mr-2 text-[#015E51] dark:text-[#02BCB6]" />
                  {property.bedrooms} Bedrooms
                </span>
                <span className="flex items-center">
                  <Bath className="h-5 w-5 mr-2 text-[#015E51] dark:text-[#02BCB6]" />
                  {property.bathrooms} Bathrooms
                </span>
                <span className="flex items-center">
                  <Users className="h-5 w-5 mr-2 text-[#015E51] dark:text-[#02BCB6]" />
                  {property.guests} Guests
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6 transition-colors duration-300">
              <h2 className="text-2xl font-semibold mb-4 dark:text-white">About This Property</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                {property.description}
              </p>
            </div>

            {/* Amenities */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6 transition-colors duration-300">
              <h2 className="text-2xl font-semibold mb-4 dark:text-white">Amenities</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {property.amenities.map((amenity, index) => (
                  <div key={index} className="flex items-center text-gray-600 dark:text-gray-300">
                    <Check className="h-5 w-5 text-[#015E51] dark:text-[#02BCB6] mr-3" />
                    {amenity}
                  </div>
                ))}
              </div>
            </div>

            {/* Host Info */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 transition-colors duration-300">
              <h2 className="text-2xl font-semibold mb-4 dark:text-white">Meet Your Host</h2>
              <div className="flex items-center space-x-4">
                <img
                  src={property.host.image}
                  alt={property.host.name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-[#015E51] dark:border-[#02BCB6]"
                />
                <div>
                  <h3 className="text-xl font-semibold dark:text-white">{property.host.name}</h3>
                  <div className="flex items-center text-gray-600 dark:text-gray-300 text-sm">
                    <Star className="h-4 w-4 fill-[#015E51] text-[#015E51] dark:fill-[#02BCB6] dark:text-[#02BCB6] mr-1" />
                    {property.host.rating} • {property.host.properties} properties • Host since {property.host.joinedYear}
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
            src={property.images[currentImage]}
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
            {currentImage + 1} / {property.images.length}
          </div>
        </div>
      )}
    </div>
  );
};

export default PropertyDetail;