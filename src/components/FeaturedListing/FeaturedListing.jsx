"use client";

import { useState } from "react";
import { Card, CardContent } from "../../ui/card";
import { Button } from "../../ui/button";
import { Heart, Star, MapPin, Bed, Bath, Square } from "lucide-react";
import "./FeaturedListing.css";


const properties = [
  {
    id: 1,
    title: "Oceanfront Villa Paradise",
    location: "Malibu, California",
    price: 2500,
    rating: 4.9,
    beds: 5,
    baths: 4,
    sqft: 4500,
    image: "/images/luxury-oceanfront-villa.png"
  },
  {
    id: 2,
    title: "Modern Penthouse Suite",
    location: "Manhattan, New York",
    price: 1800,
    rating: 4.7,
    beds: 3,
    baths: 3,
    sqft: 2800,
    image: "/images/modem-penthouse-cityscape.png"
  },
  {
    id: 3,
    title: "Alpine Ski Chalet",
    location: "Aspen, Colorado",
    price: 3200,
    rating: 4.8,
    beds: 6,
    baths: 5,
    sqft: 5200,
    image: '/images/luxury-ski-resort-pool.png'
  }
];

export default function FeaturedListing() {
  const [activeTab, setActiveTab] = useState("All Listings");
  const [favorites, setFavorites] = useState([]);

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-teal-dark mb-4">
            Featured Properties
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Discover our premium selection of properties
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {properties.map((property) => (
            <Card key={property.id} className="overflow-hidden">
              <div className="relative">
                <img
                  src={process.env.PUBLIC_URL + property.image}
                  alt={property.title}
                  className="w-full h-60 object-cover"
                  onError={(e) => {
                    console.error(`Failed to load image: ${property.image}`);
                    e.currentTarget.src = process.env.PUBLIC_URL + '/images/luxury-villa-sunset.png';
                    e.currentTarget.alt = 'Default property image';
                  }}
                  loading="lazy"
                />
                
                <button
                  onClick={() => toggleFavorite(property.id)}
                  className="absolute top-3 right-3 p-2 bg-white rounded-full shadow hover:bg-red-50 transition-colors"
                  aria-label={favorites.includes(property.id) ? "Remove from favorites" : "Add to favorites"}
                >
                  <Heart
                    className={`h-5 w-5 transition-colors ${
                      favorites.includes(property.id) 
                        ? "fill-red-500 text-red-500" 
                        : "text-gray-400 hover:text-red-300"
                    }`}
                  />
                </button>
              </div>
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold mb-2">{property.title}</h3>
                <p className="flex items-center text-gray-500 text-sm mb-4">
                  <MapPin className="h-4 w-4 mr-1" /> {property.location}
                </p>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-bold text-teal-dark">${property.price}/mo</span>
                  <span className="flex items-center text-yellow-400">
                    <Star className="h-4 w-4 mr-1" /> {property.rating}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600 text-sm mb-4">
                  <span className="flex items-center"><Bed className="h-4 w-4 mr-1" /> {property.beds} Beds</span>
                  <span className="flex items-center"><Bath className="h-4 w-4 mr-1" /> {property.baths} Baths</span>
                  <span className="flex items-center"><Square className="h-4 w-4 mr-1" /> {property.sqft} sqft</span>
                </div>
                <Button className="mt-4 w-full bg-teal-dark hover:bg-teal-light text-white">
                  View Property
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}