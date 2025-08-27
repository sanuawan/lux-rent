"use client";

import { useState, useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Calendar, 
  Users, 
  CreditCard, 
  Lock, 
  ArrowLeft,
  Shield,
  CheckCircle,
  MapPin,
  Mail,
  User,
  Car,
  Fuel,
  Phone
} from "lucide-react";
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import emailjs from 'emailjs-com';

const VehiclePayment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();
  const [bookingData, setBookingData] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [formData, setFormData] = useState({
    email: "",
    customerName: "",
    phone: "",
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardName: "",
    country: "Pakistan",
    zipCode: ""
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);

  // Fix scroll position on component mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Extract booking data from navigation state
  useEffect(() => {
    if (location.state) {
      setBookingData(location.state);
    } else {
      // If no state, redirect to vehicle page
      navigate(`/vehicle/${id}`);
    }
  }, [location, navigate, id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name === "cardNumber") {
      const formattedValue = value
        .replace(/\s/g, "")
        .replace(/(\d{4})/g, "$1 ")
        .trim()
        .slice(0, 19);
      setFormData({ ...formData, [name]: formattedValue });
      return;
    }
    
    if (name === "expiryDate") {
      if (value.length === 2 && formData.expiryDate.length === 1) {
        setFormData({ ...formData, [name]: value + "/" });
        return;
      }
    }
    
    if (name === "phone") {
      // Format phone number with country code
      const cleanedValue = value.replace(/\D/g, '');
      if (cleanedValue.length <= 11) {
        setFormData({ ...formData, [name]: cleanedValue });
      }
      return;
    }
    
    setFormData({ ...formData, [name]: value });
  };

  const calculateTotal = () => {
    if (!bookingData) return 0;
    
    const { vehicle, days, bookingDetails } = bookingData;
    const basePrice = vehicle.price * days;
    const driverFee = bookingDetails.driverOption === "with-driver" ? 5000 * days : 0;
    const insuranceFee = bookingDetails.insuranceOption === "premium" ? 3000 : 0;
    const serviceFee = 2000;
    
    return basePrice + driverFee + insuranceFee + serviceFee;
  };

  // Send confirmation email using EmailJS
  const sendConfirmationEmail = async (bookingId) => {
    try {
      const { vehicle, days, bookingDetails } = bookingData;
      
      const templateParams = {
        to_name: formData.customerName,
        email: formData.email,
        phone: formData.phone,
        vehicle_title: vehicle.title,
        vehicle_location: vehicle.location,
        pick_up: new Date(bookingDetails.pickUp).toLocaleDateString(),
        drop_off: new Date(bookingDetails.dropOff).toLocaleDateString(),
        days: days.toString(),
        seats: vehicle.seats.toString(),
        total_amount: calculateTotal().toLocaleString(),
        payment_method: paymentMethod === 'card' ? 'Credit Card' : 'Cash on Delivery',
        booking_id: bookingId
      };

      await emailjs.send(
        'service_gu4o9j7',
        'template_0r7m51e',
        templateParams,
        'Z2xt04KwJnparTXG3'
      );
      
      console.log('Vehicle confirmation email sent successfully!');
    } catch (error) {
      console.error('Failed to send email:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (paymentMethod === "card") {
      if (!formData.cardNumber || !formData.expiryDate || !formData.cvv || !formData.cardName) {
        alert("Please fill all card details");
        return;
      }
    }
    
    if (!formData.email || !formData.customerName || !formData.phone) {
      alert("Please fill in your email, name and phone number");
      return;
    }
    
    setIsProcessing(true);

    try {
      // 1. Save booking to Firebase Firestore
      const { vehicle, days, bookingDetails } = bookingData;
      
      const docRef = await addDoc(collection(db, "VehicleBooking"), {
        // User details
        userEmail: formData.email,
        userName: formData.customerName,
        userPhone: formData.phone,
        
        // Vehicle details
        vehicleId: id,
        vehicleTitle: vehicle.title,
        vehicleLocation: vehicle.location,
        vehiclePrice: vehicle.price,
        vehicleSeats: vehicle.seats,
        vehicleCategory: vehicle.category,
        
        // Booking details
        pickUp: bookingDetails.pickUp,
        dropOff: bookingDetails.dropOff,
        days: days,
        driverOption: bookingDetails.driverOption,
        insuranceOption: bookingDetails.insuranceOption,
        
        // Payment details
        paymentMethod: paymentMethod,
        totalAmount: calculateTotal(),
        paymentStatus: "completed",
        
        // Timestamp
        createdAt: serverTimestamp()
      });

      console.log("Booking saved with ID: ", docRef.id);

      // 2. Send confirmation email
      await sendConfirmationEmail(docRef.id);

      // 3. Show success popup
      setIsProcessing(false);
      setShowSuccessPopup(true);
      
      // 4. Redirect after 8 seconds
      setTimeout(() => {
        setShowSuccessPopup(false);
        navigate("/vehicles");
      }, 8000);
      
    } catch (error) {
      console.error("Error saving booking: ", error);
      setIsProcessing(false);
      alert("Booking failed. Please try again.");
    }
  };

  if (!bookingData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#015E51] mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-300">Loading booking details...</p>
        </div>
      </div>
    );
  }

  const { vehicle, days, bookingDetails } = bookingData;
  const basePrice = vehicle.price * days;
  const driverFee = bookingDetails.driverOption === "with-driver" ? 5000 * days : 0;
  const insuranceFee = bookingDetails.insuranceOption === "premium" ? 3000 : 0;
  const serviceFee = 2000;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-4 pb-8">
      {/* Success Popup */}
      {showSuccessPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg text-center max-w-md w-full mx-4"
          >
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Booking Confirmed!
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Your vehicle booking has been saved and confirmation email sent!
            </p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Redirecting to vehicles page...
            </p>
          </motion.div>
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header - Fixed for mobile */}
        <div className="relative mb-6 bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md sticky top-4 z-50">
<button
  onClick={() => navigate(-1)}
  className="flex items-center text-[#015E51] hover:text-[#014940] dark:text-[#02BCB6] dark:hover:text-[#029690] absolute left-4 top-1/2 -translate-y-1/2"
>
  {/* Go back to previous page */}
  <ArrowLeft className="h-5 w-5 mr-1" />
</button>

          <h1 className="text-xl font-bold text-gray-900 dark:text-white text-center">
            Complete Booking
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Payment Form */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-5 order-2 lg:order-1">
            <h2 className="text-lg font-semibold mb-4 dark:text-white flex items-center">
              <CreditCard className="h-5 w-5 mr-2 text-[#015E51] dark:text-[#02BCB6]" />
              Payment Details
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Customer Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleInputChange}
                  placeholder="John Doe"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#015E51] focus:border-transparent bg-white dark:bg-gray-700 dark:text-white"
                  required
                />
              </div>

              {/* Customer Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="your@email.com"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#015E51] focus:border-transparent bg-white dark:bg-gray-700 dark:text-white"
                  required
                />
              </div>

              {/* Customer Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Phone Number
                </label>
                <div className="flex">
                  <select
                    className="px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-l-lg focus:ring-2 focus:ring-[#015E51] focus:border-transparent bg-white dark:bg-gray-700 dark:text-white w-20"
                    value={formData.country}
                    onChange={(e) => setFormData({...formData, country: e.target.value})}
                  >
                    <option value="Pakistan">+92</option>
                    <option value="United States">+1</option>
                    <option value="United Kingdom">+44</option>
                    <option value="Canada">+1</option>
                    <option value="Australia">+61</option>
                  </select>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="3001234567"
                    maxLength={11}
                    className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-r-lg focus:ring-2 focus:ring-[#015E51] focus:border-transparent bg-white dark:bg-gray-700 dark:text-white"
                    required
                  />
                </div>
              </div>

              {/* Payment Method Selection */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
                <h3 className="text-lg font-medium mb-4 dark:text-white">Payment Method</h3>
                
                <div className="grid grid-cols-2 gap-3">
                  <div
                    className={`border-2 rounded-lg p-3 cursor-pointer transition-colors ${
                      paymentMethod === "card" 
                        ? "border-[#015E51] bg-[#015E51]/10 dark:border-[#02BCB6] dark:bg-[#02BCB6]/10" 
                        : "border-gray-300 dark:border-gray-600"
                    }`}
                    onClick={() => setPaymentMethod("card")}
                  >
                    <div className="flex items-center justify-center sm:justify-start">
                      <div className={`w-4 h-4 rounded-full border-2 mr-2 flex items-center justify-center ${
                        paymentMethod === "card" 
                          ? "border-[#015E51] dark:border-[#02BCB6] bg-[#015E51] dark:bg-[#02BCB6]" 
                          : "border-gray-400 dark:border-gray-500"
                      }`}>
                        {paymentMethod === "card" && <div className="w-2 h-2 rounded-full bg-white"></div>}
                      </div>
                      <span className="text-sm font-medium dark:text-white">Credit Card</span>
                    </div>
                  </div>
                  
                  <div
                    className={`border-2 rounded-lg p-3 cursor-pointer transition-colors ${
                      paymentMethod === "cash" 
                        ? "border-[#015E51] bg-[#015E51]/10 dark:border-[#02BCB6] dark:bg-[#02BCB6]/10" 
                        : "border-gray-300 dark:border-gray-600"
                    }`}
                    onClick={() => setPaymentMethod("cash")}
                  >
                    <div className="flex items-center justify-center sm:justify-start">
                      <div className={`w-4 h-4 rounded-full border-2 mr-2 flex items-center justify-center ${
                        paymentMethod === "cash" 
                          ? "border-[#015E51] dark:border-[#02BCB6] bg-[#015E51] dark:bg-[#02BCB6]" 
                          : "border-gray-400 dark:border-gray-500"
                      }`}>
                        {paymentMethod === "cash" && <div className="w-2 h-2 rounded-full bg-white"></div>}
                      </div>
                      <span className="text-sm font-medium dark:text-white">Cash</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Details (only show if card payment selected) */}
              {paymentMethod === "card" && (
                <div className="space-y-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Card Number
                    </label>
                    <input
                      type="text"
                      name="cardNumber"
                      value={formData.cardNumber}
                      onChange={handleInputChange}
                      placeholder="1234 5678 9012 3456"
                      maxLength={19}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#015E51] focus:border-transparent bg-white dark:bg-gray-700 dark:text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        name="expiryDate"
                        value={formData.expiryDate}
                        onChange={handleInputChange}
                        placeholder="MM/YY"
                        maxLength={5}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#015E51] focus:border-transparent bg-white dark:bg-gray-700 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        CVV
                      </label>
                      <input
                        type="text"
                        name="cvv"
                        value={formData.cvv}
                        onChange={handleInputChange}
                        placeholder="123"
                        maxLength={4}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#015E51] focus:border-transparent bg-white dark:bg-gray-700 dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Name on Card
                    </label>
                    <input
                      type="text"
                      name="cardName"
                      value={formData.cardName}
                      onChange={handleInputChange}
                      placeholder="John Doe"
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#015E51] focus:border-transparent bg-white dark:bg-gray-700 dark:text-white"
                    />
                  </div>

                  <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                    <Lock className="h-4 w-4 mr-2" />
                    Your payment is secured with SSL encryption
                  </div>
                </div>
              )}

              {paymentMethod === "cash" && (
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg mt-4">
                  <p className="text-blue-800 dark:text-blue-200 text-sm">
                    You'll pay in cash when you receive the vehicle. Your booking will be confirmed immediately.
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full bg-[#015E51] hover:bg-[#014940] dark:bg-[#02BCB6] dark:hover:bg-[#029690] text-white py-4 rounded-lg font-semibold transition-colors duration-200 mt-6 flex items-center justify-center disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Processing {paymentMethod === "card" ? "Payment" : "Booking"}...
                  </>
                ) : (
                  <>
                    <Shield className="h-5 w-5 mr-2" />
                    {paymentMethod === "card" ? "Pay Securely" : "Confirm Booking"}
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Booking Summary */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-5 order-1 lg:order-2">
            <h2 className="text-lg font-semibold mb-4 dark:text-white">Booking Summary</h2>

            <div className="flex items-start mb-4">
              <img
                src={vehicle.images[0]}
                alt={vehicle.title}
                className="w-16 h-16 object-cover rounded-lg mr-3"
              />
              <div>
                <h3 className="font-semibold dark:text-white text-sm sm:text-base">{vehicle.title}</h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 flex items-center">
                  <MapPin className="h-3 w-3 mr-1" />
                  {vehicle.location}
                </p>
              </div>
            </div>

            <div className="space-y-3 border-b border-gray-200 dark:border-gray-700 pb-4 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-300">Pick-up</span>
                <span className="font-medium dark:text-white">
                  {new Date(bookingDetails.pickUp).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-300">Drop-off</span>
                <span className="font-medium dark:text-white">
                  {new Date(bookingDetails.dropOff).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-300">Days</span>
                <span className="font-medium dark:text-white">{days}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-300">Driver Option</span>
                <span className="font-medium dark:text-white">
                  {bookingDetails.driverOption === "with-driver" ? "With Driver" : "Self Drive"}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-300">Insurance</span>
                <span className="font-medium dark:text-white">
                  {bookingDetails.insuranceOption === "premium" ? "Premium" : "Basic"}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-300">
                  Rs {vehicle.price.toLocaleString()} × {days} days
                </span>
                <span className="dark:text-white">Rs {basePrice.toLocaleString()}</span>
              </div>
              {driverFee > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-300">
                    Driver fee
                  </span>
                  <span className="dark:text-white">Rs {driverFee.toLocaleString()}</span>
                </div>
              )}
              {insuranceFee > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-300">
                    Premium insurance
                  </span>
                  <span className="dark:text-white">Rs {insuranceFee.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-300">Service fee</span>
                <span className="dark:text-white">Rs {serviceFee.toLocaleString()}</span>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-700 pt-2 flex justify-between font-semibold">
                <span className="dark:text-white">Total</span>
                <span className="text-[#015E51] dark:text-[#02BCB6]">
                  Rs {calculateTotal().toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehiclePayment;