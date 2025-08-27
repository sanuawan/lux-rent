import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "../../ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../ui/dialog";
import { Label } from "../../ui/label";
import { Textarea } from "../../ui/textarea";
import {
  Car,
  Home,
  Users,
  Calendar,
  Search,
  Bell,
  Settings,
  BarChart3,
  Edit,
  Trash2,
  Plus,
  Star,
  MapPin,
  Bed,
  Bath,
  Wifi,
  ParkingCircle,
  Waves,
  Utensils,
  Tv,
  Wind,
  Coffee,
  Dumbbell,
  Eye,
  UserCheck,
  X,
  Upload,
  Loader2
} from "lucide-react";
import { db } from "../../firebase";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy
} from "firebase/firestore";
import { uploadToCloudinary } from "../../utils/cloudinary";

const amenityIcons = {
  WiFi: Wifi,
  Pool: Waves,
  Parking: ParkingCircle,
  Kitchen: Utensils,
  AC: Wind,
  TV: Tv,
  Gym: Dumbbell,
  Coffee: Coffee,
};

export default function PropertiesPage() {
  const [properties, setProperties] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("title");
  const [viewMode, setViewMode] = useState("cards");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    bedrooms: 0,
    bathrooms: 0,
    guests: 0,
    price: 0,
    rating: 0,
    reviews: 0,
    location: "",
    amenities: [],
    image: "",
    images: [],
    host: {
      name: "",
      image: "",
      joinedYear: new Date().getFullYear(),
      properties: 0,
      rating: 0
    }
  });

  const [mainImage, setMainImage] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState("");
  const [additionalImages, setAdditionalImages] = useState([]);
  const [additionalImagesPreviews, setAdditionalImagesPreviews] = useState([]);
  const [hostImage, setHostImage] = useState(null);
  const [hostImagePreview, setHostImagePreview] = useState("");
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentPropertyId, setCurrentPropertyId] = useState(null);
  const [amenityInput, setAmenityInput] = useState("");

  // Fetch properties from Firestore
  useEffect(() => {
    const q = query(collection(db, "properties"), orderBy("title"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const propertiesData = [];
      querySnapshot.forEach((doc) => {
        propertiesData.push({ id: doc.id, ...doc.data() });
      });
      setProperties(propertiesData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const uploadToCloudinary = async (file) => {
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", "rental_upload");

    try {
      const res = await fetch(
        "https://api.cloudinary.com/v1_1/dh7zzxp9y/image/upload",
        {
          method: "POST",
          body: data,
        }
      );

      const result = await res.json();
      console.log("Cloudinary raw response:", result);

      if (result.secure_url) {
        return result.secure_url;
      } else {
        throw new Error(result.error?.message || "Upload failed");
      }
    } catch (err) {
      console.error("Cloudinary fetch error:", err);
      throw err;
    }
  };

  // Filter and sort properties
  const filteredProperties = properties
    .filter(
      (property) =>
        property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.host.name.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    .filter((property) => categoryFilter === "all" || property.category === categoryFilter)
    .sort((a, b) => {
      switch (sortBy) {
        case "price":
          return a.price - b.price;
        case "rating":
          return b.rating - a.rating;
        case "bedrooms":
          return b.bedrooms - a.bedrooms;
        default:
          return a.title.localeCompare(b.title);
      }
    });

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${i < Math.floor(rating) ? "fill-[#016F64] text-[#016F64]" : "text-gray-300"}`}
      />
    ));
  };

  const renderAmenities = (amenities, limit) => {
    const displayAmenities = limit ? amenities.slice(0, limit) : amenities;
    return (
      <div className="flex flex-wrap gap-2">
        {displayAmenities.map((amenity, index) => {
          const IconComponent = amenityIcons[amenity];
          return (
            <div key={index} className="flex items-center gap-1 text-xs bg-muted px-2 py-1 rounded">
              {IconComponent && <IconComponent className="h-3 w-3" />}
              <span>{amenity}</span>
            </div>
          );
        })}
        {limit && amenities.length > limit && (
          <div className="text-xs text-muted-foreground px-2 py-1">+{amenities.length - limit} more</div>
        )}
      </div>
    );
  };

  // Handle image uploads
  const handleMainImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMainImage(file);
      setMainImagePreview(URL.createObjectURL(file));
    }
  };

  const handleAdditionalImagesChange = (e) => {
    const files = Array.from(e.target.files);

    if (files.length > 0) {
      setAdditionalImages(prev => {
        const combined = [...prev, ...files];
        return combined.slice(0, 5);
      });

      setAdditionalImagesPreviews(prev => {
        const combined = [...prev, ...files.map(file => URL.createObjectURL(file))];
        return combined.slice(0, 5);
      });
    }
  };

  const handleHostImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setHostImage(file);
      setHostImagePreview(URL.createObjectURL(file));
    }
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }));
  };

  const handleHostInputChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      host: {
        ...prev.host,
        [name]: type === 'number' ? Number(value) : value
      }
    }));
  };

  const addAmenity = () => {
    if (amenityInput.trim() && !formData.amenities.includes(amenityInput.trim())) {
      setFormData(prev => ({
        ...prev,
        amenities: [...prev.amenities, amenityInput.trim()]
      }));
      setAmenityInput("");
    }
  };

  const removeAmenity = (index) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.filter((_, i) => i !== index)
    }));
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      category: "",
      bedrooms: 0,
      bathrooms: 0,
      guests: 0,
      price: 0,
      rating: 0,
      reviews: 0,
      location: "",
      amenities: [],
      host: {
        name: "",
        image: "",
        joinedYear: new Date().getFullYear(),
        properties: 0,
        rating: 0
      }
    });
    setMainImage(null);
    setMainImagePreview("");
    setAdditionalImages([]);
    setAdditionalImagesPreviews([]);
    setHostImage(null);
    setHostImagePreview("");
    setAmenityInput("");
    setIsEditMode(false);
    setCurrentPropertyId(null);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);

    try {
      let mainImageUrl = formData.image || "";
      let additionalImageUrls = formData.images || [];
      let hostImageUrl = formData.host?.image || "";

      if (mainImage) {
        mainImageUrl = await uploadToCloudinary(mainImage);
      }

      if (additionalImages && additionalImages.length > 0) {
        console.log("Uploading additional images:", additionalImages);
        const uploadPromises = additionalImages.map((file) =>
          uploadToCloudinary(file)
        );
        const uploadedUrls = await Promise.all(uploadPromises);
        additionalImageUrls = [...uploadedUrls];
      }

      if (hostImage) {
        hostImageUrl = await uploadToCloudinary(hostImage);
      }

      const propertyData = {
        ...formData,
        image: mainImageUrl,
        images: additionalImageUrls || [],
        host: {
          ...formData.host,
          image: hostImageUrl,
        },
      };

      console.log("Saving propertyData:", propertyData);

      if (isEditMode) {
        await updateDoc(doc(db, "properties", currentPropertyId), propertyData);
      } else {
        await addDoc(collection(db, "properties"), propertyData);
      }

      resetForm();
      setIsDialogOpen(false);

    } catch (error) {
      console.error("Error saving property:", error);
      alert("Error saving property. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  // Handle edit property
  const handleEdit = (property) => {
    setIsEditMode(true);
    setCurrentPropertyId(property.id);

    setFormData({
      title: property.title,
      description: property.description,
      category: property.category,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      guests: property.guests,
      price: property.price,
      rating: property.rating,
      reviews: property.reviews,
      location: property.location,
      amenities: property.amenities || [],
      host: property.host || {},
      image: property.image || "",
      images: property.images || []
    });

    setMainImagePreview(property.image || "");
    setAdditionalImagesPreviews(property.images || []);
    setHostImagePreview(property.host?.image || "");

    setIsDialogOpen(true);
  };

  // Handle delete property
  const handleDelete = async (propertyId) => {
    if (window.confirm("Are you sure you want to delete this property?")) {
      try {
        await deleteDoc(doc(db, "properties", propertyId));
      } catch (error) {
        console.error("Error deleting property:", error);
        alert("Error deleting property. Please try again.");
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-muted-foreground">Loading properties...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">

      {/* Main Content */}
      <div className="min-h-screen bg-background p-6">
        {/* Top Bar */}
        <header className="h-16 bg-card border-b border-border flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#015E51]" />
              <Input
                placeholder="Search properties..."
                className="pl-10 w-80 text-[#015E51] placeholder:text-[#015E51]/70"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              className="text-[#015E51] border-[#015E51] hover:bg-[#015E51] hover:text-white"
            >
              <Bell className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="text-[#015E51] border-[#015E51] hover:bg-[#015E51] hover:text-white"
            >
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </header>

        {/* Properties Content */}
        <main className="p-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold font-[family-name:var(--font-space-grotesk)] text-foreground">
                Properties Management
              </h1>
              <p className="text-muted-foreground mt-1">Manage your property inventory and rental listings.</p>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2 bg-[#016F64] hover:bg-[#01554b]" onClick={() => { resetForm(); setIsDialogOpen(true); }}>
                  <Plus className="h-4 w-4" />
                  Add Property
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto z-50 fixed left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-lg shadow-xl">
                <DialogHeader className="flex flex-row items-center justify-between">
                  <div>
                    <DialogTitle>{isEditMode ? "Edit Property" : "Add New Property"}</DialogTitle>
                    <DialogDescription>
                      {isEditMode ? "Edit the property details." : "Add a new property to your rental inventory."}
                    </DialogDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsDialogOpen(false)}
                    className="h-8 w-8 p-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Title *</Label>
                      <Input
                        id="title"
                        name="title"
                        placeholder="Property title"
                        value={formData.title}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category">Category *</Label>
                      <Select
                        value={formData.category}
                        onValueChange={(value) =>
                          setFormData((prev) => ({ ...prev, category: value }))
                        }
                        required
                      >
                        <SelectTrigger className="w-full min-w-[200px] pr-8">
                          <SelectValue className="w-full truncate" placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent className="w-full">
                          <SelectItem value="all">All Categories</SelectItem>
                          <SelectItem value="Villa">Villa</SelectItem>
                          <SelectItem value="Apartment">Apartment</SelectItem>
                          <SelectItem value="House">House</SelectItem>
                          <SelectItem value="Penthouse">Penthouse</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label htmlFor="description">Description *</Label>
                      <Textarea
                        id="description"
                        name="description"
                        placeholder="Property description"
                        value={formData.description}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bedrooms">Bedrooms *</Label>
                      <Input
                        id="bedrooms"
                        name="bedrooms"
                        type="number"
                        placeholder="3"
                        min="0"
                        value={formData.bedrooms}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bathrooms">Bathrooms *</Label>
                      <Input
                        id="bathrooms"
                        name="bathrooms"
                        type="number"
                        placeholder="2"
                        min="0"
                        value={formData.bathrooms}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="guests">Max Guests *</Label>
                      <Input
                        id="guests"
                        name="guests"
                        type="number"
                        placeholder="6"
                        min="0"
                        value={formData.guests}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="price">Price per night ($) *</Label>
                      <Input
                        id="price"
                        name="price"
                        type="number"
                        placeholder="299"
                        min="0"
                        value={formData.price}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="rating">Rating</Label>
                      <Input
                        id="rating"
                        name="rating"
                        type="number"
                        placeholder="4.8"
                        min="0"
                        max="5"
                        step="0.1"
                        value={formData.rating}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reviews">Number of Reviews</Label>
                      <Input
                        id="reviews"
                        name="reviews"
                        type="number"
                        placeholder="150"
                        min="0"
                        value={formData.reviews}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="location">Location *</Label>
                      <Input
                        id="location"
                        name="location"
                        placeholder="Malibu, CA"
                        value={formData.location}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    {/* Main Image Upload */}
                    <div className="space-y-2">
                      <Label htmlFor="mainImage">Main Image *</Label>
                      <div className="flex flex-col gap-2">
                        <Input
                          id="mainImage"
                          type="file"
                          accept="image/*"
                          onChange={handleMainImageChange}
                          required={!isEditMode}
                        />
                        {mainImagePreview && (
                          <div className="mt-2">
                            <img src={mainImagePreview} alt="Main preview" className="h-20 w-20 rounded object-cover" />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Additional Images Upload */}
                    <div className="space-y-2">
                      <Label htmlFor="additionalImages">Additional Images</Label>
                      <div className="flex flex-col gap-2">
                        <Input
                          id="additionalImages"
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleAdditionalImagesChange}
                        />

                        {additionalImagesPreviews.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-2">
                            {additionalImagesPreviews.map((preview, index) => (
                              <div key={index} className="relative">
                                <img
                                  src={preview}
                                  alt={`Preview ${index}`}
                                  className="h-20 w-20 rounded object-cover"
                                />
                                <button
                                  type="button"
                                  className="absolute top-0 right-0 bg-red-500 text-white rounded-full px-1 text-xs"
                                  onClick={() => {
                                    setAdditionalImages(prev => prev.filter((_, i) => i !== index));
                                    setAdditionalImagesPreviews(prev => prev.filter((_, i) => i !== index));
                                  }}
                                >
                                  ✕
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Amenities */}
                  <div className="space-y-2">
                    <Label htmlFor="amenities">Amenities</Label>
                    <div className="flex gap-2 mb-2">
                      <Input
                        value={amenityInput}
                        onChange={(e) => setAmenityInput(e.target.value)}
                        placeholder="Add an amenity"
                        className="flex-1"
                      />
                      <Button type="button" onClick={addAmenity} className="bg-[#016F64] hover:bg-[#01554b]">Add</Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {formData.amenities.map((amenity, index) => (
                        <Badge key={index} variant="secondary" className="flex items-center gap-1">
                          {amenity}
                          <X
                            className="h-3 w-3 cursor-pointer"
                            onClick={() => removeAmenity(index)}
                          />
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Host Information */}
                  <div className="border-t pt-4 mt-4">
                    <h3 className="text-lg font-medium mb-4">Host Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="hostName">Host Name *</Label>
                        <Input
                          id="hostName"
                          name="name"
                          placeholder="Host name"
                          value={formData.host.name}
                          onChange={handleHostInputChange}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="hostProperties">Properties Count</Label>
                        <Input
                          id="hostProperties"
                          name="properties"
                          type="number"
                          placeholder="3"
                          min="0"
                          value={formData.host.properties}
                          onChange={handleHostInputChange}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="hostJoinedYear">Joined Year</Label>
                        <Input
                          id="hostJoinedYear"
                          name="joinedYear"
                          type="number"
                          placeholder="2020"
                          min="2000"
                          max={new Date().getFullYear()}
                          value={formData.host.joinedYear}
                          onChange={handleHostInputChange}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="hostRating">Host Rating</Label>
                        <Input
                          id="hostRating"
                          name="rating"
                          type="number"
                          placeholder="4.9"
                          min="0"
                          max="5"
                          step="0.1"
                          value={formData.host.rating}
                          onChange={handleHostInputChange}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="hostImage">Host Image</Label>
                        <div className="flex flex-col gap-2">
                          <Input
                            id="hostImage"
                            type="file"
                            accept="image/*"
                            onChange={handleHostImageChange}
                          />
                          {hostImagePreview && (
                            <div className="mt-2">
                              <img src={hostImagePreview} alt="Host preview" className="h-20 w-20 rounded object-cover" />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={uploading} className="bg-[#016F64] hover:bg-[#01554b]">
                      {uploading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          {isEditMode ? "Updating..." : "Adding..."}
                        </>
                      ) : (
                        <>{isEditMode ? "Update Property" : "Add Property"}</>
                      )}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Filters and Controls */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="Villa">Villa</SelectItem>
                  <SelectItem value="Apartment">Apartment</SelectItem>
                  <SelectItem value="House">House</SelectItem>
                  <SelectItem value="Penthouse">Penthouse</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="title">Title</SelectItem>
                  <SelectItem value="price">Price</SelectItem>
                  <SelectItem value="rating">Rating</SelectItem>
                  <SelectItem value="bedrooms">Bedrooms</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === "cards" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("cards")}
                className={
                  viewMode === "cards"
                    ? "bg-[#016F64] text-white hover:bg-[#01554b]"
                    : "text-[#016F64] border-[#016F64] hover:bg-[#016F64] hover:text-white"
                }
              >
                Cards
              </Button>
              <Button
                variant={viewMode === "table" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("table")}
                className={
                  viewMode === "table"
                    ? "bg-[#016F64] text-white hover:bg-[#01554b]"
                    : "text-[#016F64] border-[#016F64] hover:bg-[#016F64] hover:text-white"
                }
              >
                Table
              </Button>
            </div>

          </div>

          {/* Properties Display */}
          {filteredProperties.length === 0 ? (
            <div className="text-center py-12">
              <Home className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium">No properties found</h3>
              <p className="text-muted-foreground mt-1">
                {properties.length === 0
                  ? "Get started by adding your first property."
                  : "Try adjusting your search or filter criteria."}
              </p>
            </div>
          ) : viewMode === "cards" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProperties.map((property) => (
                <Card key={property.id} className="overflow-hidden hover:shadow-lg transition-shadow relative">
                  <div className="relative">
                    <img
                      src={property.image || "/placeholder.svg"}
                      alt={property.title}
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute top-2 right-2">
                      <Badge variant="secondary" className="bg-[#016F64]">{property.category}</Badge>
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

                  <CardContent className="pb-16"> {/* Added padding at bottom for buttons */}
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{property.description}</p>

                    <div className="grid grid-cols-3 gap-2 text-sm mb-4">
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

                    <div className="flex items-center gap-1 text-sm mb-4">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      {property.location}
                    </div>

                    <div className="flex items-center gap-2 mb-4">
                      <img
                        src={property.host?.image || "/placeholder.svg"}
                        alt="Host"
                        className="h-6 w-6 rounded-full object-cover"
                      />
                      <span className="text-sm">{property.host?.name}</span>
                      <div className="flex items-center gap-1 ml-auto">
                        {renderStars(property.host?.rating || 0).slice(0, 1)}
                        <span className="text-sm">{property.host?.rating}</span>
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="text-sm font-medium">Amenities</div>
                      {renderAmenities(property.amenities || [], 4)}
                    </div>
                  </CardContent>

                  {/* Buttons positioned absolutely at the bottom */}
                  <div className="absolute bottom-0 left-0 right-0 p-4 bg-card border-t">
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 bg-[#016F64] text-white hover:bg-[#01554b]"
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 bg-[#016F64] text-white hover:bg-[#01554b]"
                        onClick={() => handleEdit(property)}
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:text-destructive bg-transparent"
                        onClick={() => handleDelete(property.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Property</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Host</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Specs</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProperties.map((property) => (
                    <TableRow key={property.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <img
                            src={property.image || "/placeholder.svg"}
                            alt={property.title}
                            className="w-12 h-12 rounded object-cover"
                          />
                          <div>
                            <div className="font-medium">{property.title}</div>
                            <div className="text-sm text-muted-foreground">{property.guests} guests max</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{property.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <img
                            src={property.host?.image || "/placeholder.svg"}
                            alt="Host"
                            className="h-6 w-6 rounded-full object-cover"
                          />
                          <span className="text-sm">{property.host?.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>{property.location}</TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {property.bedrooms}bd • {property.bathrooms}ba
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">${property.price}/night</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-[#016F64] text-[#016F64]" />
                          {property.rating}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            className="bg-[#016F64] text-white hover:bg-[#01554b]"
                            onClick={() => handleEdit(property)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-destructive hover:text-destructive bg-transparent"
                            onClick={() => handleDelete(property.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}