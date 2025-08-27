"use client"

import { useState } from "react"

const SearchBar = () => {
  const [searchData, setSearchData] = useState({
    location: "",
    checkIn: "",
    checkOut: "",
    guests: "2",
  })

  const handleInputChange = (e) => {
    setSearchData({
      ...searchData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSearch = (e) => {
    e.preventDefault()
    console.log("Search data:", searchData)
    // Handle search logic here
  }

  return (
    <form onSubmit={handleSearch} className="bg-white rounded-2xl p-6 shadow-2xl max-w-4xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Location */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
          <input
            type="text"
            name="location"
            value={searchData.location}
            onChange={handleInputChange}
            placeholder="Where to?"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent text-gray-900"
          />
        </div>

        {/* Check In */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-2">Check In</label>
          <input
            type="date"
            name="checkIn"
            value={searchData.checkIn}
            onChange={handleInputChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent text-gray-900"
          />
        </div>

        {/* Check Out */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-2">Check Out</label>
          <input
            type="date"
            name="checkOut"
            value={searchData.checkOut}
            onChange={handleInputChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent text-gray-900"
          />
        </div>

        {/* Guests */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-2">Guests</label>
          <select
            name="guests"
            value={searchData.guests}
            onChange={handleInputChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent text-gray-900"
          >
            <option value="1">1 Guest</option>
            <option value="2">2 Guests</option>
            <option value="3">3 Guests</option>
            <option value="4">4 Guests</option>
            <option value="5">5+ Guests</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        className="w-full mt-6 bg-gold text-white py-4 px-8 rounded-lg font-semibold hover:bg-yellow-600 transition-colors duration-200 text-lg"
      >
        Search Luxury Properties
      </button>
    </form>
  )
}

export default SearchBar
