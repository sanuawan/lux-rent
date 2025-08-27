import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../../ui/avatar";
import { Star, MapPin, Bed, Bath, UserCheck, Eye, Edit, Trash2 } from "lucide-react";

const amenityIcons = {
  WiFi: require("lucide-react").Wifi,
  Pool: require("lucide-react").Waves,
  Parking: require("lucide-react").ParkingCircle,
  Kitchen: require("lucide-react").Utensils,
  AC: require("lucide-react").Wind,
  TV: require("lucide-react").Tv,
  Gym: require("lucide-react").Dumbbell,
  Coffee: require("lucide-react").Coffee,
};

export default function PropertyCard({ property, renderStars, renderAmenities }) {
  return (
    <Card key={property.id} className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative">
        <img
          src={property.image || "/placeholder.svg"}
          alt={property.title}
          className="w-full h-48 object-cover"
        />
        <div className="absolute top-2 right-2">
          <Badge variant="secondary">{property.category}</Badge>
        </div>
      </div>

      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{property.title}</CardTitle>
            <div className="flex items-center gap-1 mt-1">
              {renderStars(property.rating)}
              <span className="text-sm text-muted-foreground ml-1">
                {property.rating} ({property.reviews} reviews)
              </span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">${property.price}</div>
            <div className="text-sm text-muted-foreground">per night</div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-2">{property.description}</p>

        <div className="grid grid-cols-3 gap-2 text-sm">
          <div className="flex items-center gap-1">
            <Bed className="h-4 w-4 text-muted-foreground" />
            {property.bedrooms} beds
          </div>
          <div className="flex items-center gap-1">
            <Bath className="h-4 w-4 text-muted-foreground" />
            {property.bathrooms} baths
          </div>
          <div className="flex items-center gap-1">
            <UserCheck className="h-4 w-4 text-muted-foreground" />
            {property.guests} guests
          </div>
        </div>

        <div className="flex items-center gap-1 text-sm">
          <MapPin className="h-4 w-4 text-muted-foreground" />
          {property.location}
        </div>

        <div className="flex items-center gap-2">
          <Avatar className="h-6 w-6">
            <AvatarImage src={property.host.image || "/placeholder.svg"} />
            <AvatarFallback>
              {property.host.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm">{property.host.name}</span>
          <div className="flex items-center gap-1 ml-auto">
            {renderStars(property.host.rating).slice(0, 1)}
            <span className="text-sm">{property.host.rating}</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-sm font-medium">Amenities</div>
          {renderAmenities(property.amenities, 4)}
        </div>

        <div className="flex gap-2 pt-2">
          <Button variant="outline" size="sm" className="flex-1 bg-transparent">
            <Eye className="h-4 w-4 mr-1" />
            View
          </Button>
          <Button variant="outline" size="sm" className="flex-1 bg-transparent">
            <Edit className="h-4 w-4 mr-1" />
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-destructive hover:text-destructive bg-transparent"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}