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
  Fuel,
  User,
  Calendar as YearIcon,
  Eye,
  X,
  Upload,
  Loader2,
  Gauge,
  Users as SeatsIcon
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

// Vehicle-specific icons for features
const featureIcons = {
  "Leather Seats": User,
  "Sunroof": Car,
  "Navigation": MapPin,
  "Bluetooth": Settings,
  "Backup Camera": Eye,
  "Autopilot": Car,
  "Premium Audio": Settings,
  "Glass Roof": Home,
  "Supercharging": Fuel,
  "Heated Seats": User,
  "Premium Sound": Settings,
  "Lane Assist": Car,
  "Parking Sensors": Car,
  "Keyless Entry": Settings,
  "Convertible Top": Car,
  "Sport Exhaust": Car,
  "Sport Chrono": Gauge,
  "PASM": Car,
  "Premium Leather": User,
};

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState([]);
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
    features: [],
    fuelType: "",
    mileage: 0,
    seats: 0,
    price: 0,
    rating: 0,
    reviews: 0,
    location: "",
    year: new Date().getFullYear(),
    owner: {
      name: "",
      image: "",
      joinedYear: new Date().getFullYear(),
      vehiclesCount: 0,
      rating: 0
    }
  });

  const [mainImage, setMainImage] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState("");
  const [additionalImages, setAdditionalImages] = useState([]);
  const [additionalImagesPreviews, setAdditionalImagesPreviews] = useState([]);
  const [ownerImage, setOwnerImage] = useState(null);
  const [ownerImagePreview, setOwnerImagePreview] = useState("");
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentVehicleId, setCurrentVehicleId] = useState(null);
  const [featureInput, setFeatureInput] = useState("");

  // Fetch vehicles from Firestore
  useEffect(() => {
    const q = query(collection(db, "vehicles"), orderBy("title"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const vehiclesData = [];
      querySnapshot.forEach((doc) => {
        vehiclesData.push({ id: doc.id, ...doc.data() });
      });
      setVehicles(vehiclesData);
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

  // Filter and sort vehicles
  const filteredVehicles = vehicles
    .filter(
      (vehicle) =>
        vehicle.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vehicle.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vehicle.owner.name.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    .filter((vehicle) => categoryFilter === "all" || vehicle.category === categoryFilter)
    .sort((a, b) => {
      switch (sortBy) {
        case "price":
          return a.price - b.price;
        case "rating":
          return b.rating - a.rating;
        case "year":
          return b.year - a.year;
        default:
          return a.title.localeCompare(b.title);
      }
    });

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${i < Math.floor(rating) ? "fill-green-600 text-green-600" : "text-gray-300"}`}
      />
    ));
  };

  const renderFeatures = (features, limit) => {
    const displayFeatures = limit ? features.slice(0, limit) : features;
    return (
      <div className="flex flex-wrap gap-2">
        {displayFeatures.map((feature, index) => {
          const IconComponent = featureIcons[feature];
          return (
            <div key={index} className="flex items-center gap-1 text-xs bg-muted px-2 py-1 rounded">
              {IconComponent && <IconComponent className="h-3 w-3" />}
              <span>{feature}</span>
            </div>
          );
        })}
        {limit && features.length > limit && (
          <div className="text-xs text-muted-foreground px-2 py-1">+{features.length - limit} more</div>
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

  const handleOwnerImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setOwnerImage(file);
      setOwnerImagePreview(URL.createObjectURL(file));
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

  const handleOwnerInputChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      owner: {
        ...prev.owner,
        [name]: type === 'number' ? Number(value) : value
      }
    }));
  };

  const addFeature = () => {
    if (featureInput.trim() && !formData.features.includes(featureInput.trim())) {
      setFormData(prev => ({
        ...prev,
        features: [...prev.features, featureInput.trim()]
      }));
      setFeatureInput("");
    }
  };

  const removeFeature = (index) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index)
    }));
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      category: "",
      features: [],
      fuelType: "",
      mileage: 0,
      seats: 0,
      price: 0,
      rating: 0,
      reviews: 0,
      location: "",
      year: new Date().getFullYear(),
      owner: {
        name: "",
        image: "",
        joinedYear: new Date().getFullYear(),
        vehiclesCount: 0,
        rating: 0
      }
    });
    setMainImage(null);
    setMainImagePreview("");
    setAdditionalImages([]);
    setAdditionalImagesPreviews([]);
    setOwnerImage(null);
    setOwnerImagePreview("");
    setFeatureInput("");
    setIsEditMode(false);
    setCurrentVehicleId(null);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);

    try {
      let mainImageUrl = formData.image || "";
      let additionalImageUrls = formData.images || [];
      let ownerImageUrl = formData.owner?.image || "";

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

      if (ownerImage) {
        ownerImageUrl = await uploadToCloudinary(ownerImage);
      }

      const vehicleData = {
        ...formData,
        image: mainImageUrl,
        images: additionalImageUrls || [],
        owner: {
          ...formData.owner,
          image: ownerImageUrl,
        },
      };

      console.log("Saving vehicleData:", vehicleData);

      if (isEditMode) {
        await updateDoc(doc(db, "vehicles", currentVehicleId), vehicleData);
      } else {
        await addDoc(collection(db, "vehicles"), vehicleData);
      }

      resetForm();
      setIsDialogOpen(false);

    } catch (error) {
      console.error("Error saving vehicle:", error);
      alert("Error saving vehicle. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  // Handle edit vehicle
  const handleEdit = (vehicle) => {
    setIsEditMode(true);
    setCurrentVehicleId(vehicle.id);

    setFormData({
      title: vehicle.title,
      description: vehicle.description,
      category: vehicle.category,
      features: vehicle.features || [],
      fuelType: vehicle.fuelType,
      mileage: vehicle.mileage,
      seats: vehicle.seats,
      price: vehicle.price,
      rating: vehicle.rating,
      reviews: vehicle.reviews,
      location: vehicle.location,
      year: vehicle.year,
      owner: vehicle.owner || {},
      image: vehicle.image || "",
      images: vehicle.images || []
    });

    setMainImagePreview(vehicle.image || "");
    setAdditionalImagesPreviews(vehicle.images || []);
    setOwnerImagePreview(vehicle.owner?.image || "");

    setIsDialogOpen(true);
  };

  // Handle delete vehicle
  const handleDelete = async (vehicleId) => {
    if (window.confirm("Are you sure you want to delete this vehicle?")) {
      try {
        await deleteDoc(doc(db, "vehicles", vehicleId));
      } catch (error) {
        console.error("Error deleting vehicle:", error);
        alert("Error deleting vehicle. Please try again.");
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-muted-foreground">Loading vehicles...</p>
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
                placeholder="Search vehicles..."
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


        {/* Vehicles Content */}
        <main className="p-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold font-[family-name:var(--font-space-grotesk)] text-foreground">
                Vehicles Management
              </h1>
              <p className="text-muted-foreground mt-1">Manage your vehicle inventory and rental listings.</p>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  className="gap-2 bg-[#015E51] hover:bg-[#01463f] text-white"
                  onClick={() => {
                    resetForm();
                    setIsDialogOpen(true);
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Add Vehicle
                </Button>

              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto z-50 fixed left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-lg shadow-xl">
                <DialogHeader className="flex flex-row items-center justify-between">
                  <div>
                    <DialogTitle>{isEditMode ? "Edit Vehicle" : "Add New Vehicle"}</DialogTitle>
                    <DialogDescription>
                      {isEditMode ? "Edit the vehicle details." : "Add a new vehicle to your rental inventory."}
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
                        placeholder="Vehicle title"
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
                          <SelectItem value="SUV">SUV</SelectItem>
                          <SelectItem value="Sedan">Sedan</SelectItem>
                          <SelectItem value="Sports Car">Sports Car</SelectItem>
                          <SelectItem value="Convertible">Convertible</SelectItem>
                          <SelectItem value="Luxury">Luxury</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label htmlFor="description">Description *</Label>
                      <Textarea
                        id="description"
                        name="description"
                        placeholder="Vehicle description"
                        value={formData.description}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fuelType">Fuel Type *</Label>
                      <Select
                        value={formData.fuelType}
                        onValueChange={(value) =>
                          setFormData((prev) => ({ ...prev, fuelType: value }))
                        }
                        required
                      >
                        <SelectTrigger className="w-full min-w-[200px] pr-8">
                          <SelectValue className="w-full truncate" placeholder="Select fuel type" />
                        </SelectTrigger>
                        <SelectContent className="w-full">
                          <SelectItem value="Gasoline">Gasoline</SelectItem>
                          <SelectItem value="Diesel">Diesel</SelectItem>
                          <SelectItem value="Electric">Electric</SelectItem>
                          <SelectItem value="Hybrid">Hybrid</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="mileage">Mileage</Label>
                      <Input
                        id="mileage"
                        name="mileage"
                        type="number"
                        placeholder="15000"
                        min="0"
                        value={formData.mileage}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="seats">Seats *</Label>
                      <Input
                        id="seats"
                        name="seats"
                        type="number"
                        placeholder="5"
                        min="1"
                        value={formData.seats}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="price">Price per day ($) *</Label>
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
                      <Label htmlFor="year">Year *</Label>
                      <Input
                        id="year"
                        name="year"
                        type="number"
                        placeholder="2023"
                        min="1900"
                        max={new Date().getFullYear() + 1}
                        value={formData.year}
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
                        placeholder="Miami, FL"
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

                  {/* Features */}
                  <div className="space-y-2">
                    <Label htmlFor="features">Features</Label>
                    <div className="flex gap-2 mb-2">
                      <Input
                        value={featureInput}
                        onChange={(e) => setFeatureInput(e.target.value)}
                        placeholder="Add a feature"
                        className="flex-1"
                      />
                      <Button type="button" onClick={addFeature} className="bg-green-700 hover:bg-green-800">Add</Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {formData.features.map((feature, index) => (
                        <Badge key={index} variant="secondary" className="flex items-center gap-1">
                          {feature}
                          <X
                            className="h-3 w-3 cursor-pointer"
                            onClick={() => removeFeature(index)}
                          />
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Owner Information */}
                  <div className="border-t pt-4 mt-4">
                    <h3 className="text-lg font-medium mb-4">Owner Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="ownerName">Owner Name *</Label>
                        <Input
                          id="ownerName"
                          name="name"
                          placeholder="Owner name"
                          value={formData.owner.name}
                          onChange={handleOwnerInputChange}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="ownerVehiclesCount">Vehicles Count</Label>
                        <Input
                          id="ownerVehiclesCount"
                          name="vehiclesCount"
                          type="number"
                          placeholder="3"
                          min="0"
                          value={formData.owner.vehiclesCount}
                          onChange={handleOwnerInputChange}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="ownerJoinedYear">Joined Year</Label>
                        <Input
                          id="ownerJoinedYear"
                          name="joinedYear"
                          type="number"
                          placeholder="2020"
                          min="2000"
                          max={new Date().getFullYear()}
                          value={formData.owner.joinedYear}
                          onChange={handleOwnerInputChange}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="ownerRating">Owner Rating</Label>
                        <Input
                          id="ownerRating"
                          name="rating"
                          type="number"
                          placeholder="4.9"
                          min="0"
                          max="5"
                          step="0.1"
                          value={formData.owner.rating}
                          onChange={handleOwnerInputChange}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="ownerImage">Owner Image</Label>
                        <div className="flex flex-col gap-2">
                          <Input
                            id="ownerImage"
                            type="file"
                            accept="image/*"
                            onChange={handleOwnerImageChange}
                          />
                          {ownerImagePreview && (
                            <div className="mt-2">
                              <img src={ownerImagePreview} alt="Owner preview" className="h-20 w-20 rounded object-cover" />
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
                    <Button type="submit" disabled={uploading} className="bg-green-700 hover:bg-green-800">
                      {uploading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          {isEditMode ? "Updating..." : "Adding..."}
                        </>
                      ) : (
                        <>{isEditMode ? "Update Vehicle" : "Add Vehicle"}</>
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
                  <SelectItem value="SUV">SUV</SelectItem>
                  <SelectItem value="Sedan">Sedan</SelectItem>
                  <SelectItem value="Sports Car">Sports Car</SelectItem>
                  <SelectItem value="Convertible">Convertible</SelectItem>
                  <SelectItem value="Luxury">Luxury</SelectItem>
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
                  <SelectItem value="year">Year</SelectItem>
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
                    ? "bg-[#015E51] hover:bg-[#01463f] text-white"
                    : "text-[#015E51] border-[#015E51] hover:bg-[#015E51] hover:text-white"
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
                    ? "bg-[#015E51] hover:bg-[#01463f] text-white"
                    : "text-[#015E51] border-[#015E51] hover:bg-[#015E51] hover:text-white"
                }
              >
                Table
              </Button>
            </div>

          </div>

          {/* Vehicles Display */}
          {filteredVehicles.length === 0 ? (
            <div className="text-center py-12">
              <Car className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium">No vehicles found</h3>
              <p className="text-muted-foreground mt-1">
                {vehicles.length === 0
                  ? "Get started by adding your first vehicle."
                  : "Try adjusting your search or filter criteria."}
              </p>
            </div>
          ) : viewMode === "cards" ? (
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {filteredVehicles.map((vehicle) => (
    <Card key={vehicle.id} className="overflow-hidden hover:shadow-lg transition-shadow border-green-700 relative">
      <div className="relative">
        <img
          src={vehicle.image || "/placeholder.svg"}
          alt={vehicle.title}
          className="w-full h-48 object-cover"
        />
        <div className="absolute top-2 right-2">
          <Badge variant="secondary" className="bg-green-700">{vehicle.category}</Badge>
        </div>
      </div>

      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{vehicle.title}</CardTitle>
            <div className="flex items-center gap-1 mt-1">
              {renderStars(vehicle.rating)}
              <span className="text-sm text-muted-foreground ml-1">
                {vehicle.rating} ({vehicle.reviews} reviews)
              </span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">${vehicle.price}</div>
            <div className="text-sm text-muted-foreground">per day</div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pb-16"> {/* Added padding at bottom for buttons */}
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{vehicle.description}</p>

        <div className="grid grid-cols-2 gap-2 text-sm mb-4">
          <div className="flex items-center gap-1">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            {vehicle.location}
          </div>
          <div className="flex items-center gap-1">
            <YearIcon className="h-4 w-4 text-muted-foreground" />
            {vehicle.year}
          </div>
          <div className="flex items-center gap-1">
            <SeatsIcon className="h-4 w-4 text-muted-foreground" />
            {vehicle.seats} seats
          </div>
          <div className="flex items-center gap-1">
            <Fuel className="h-4 w-4 text-muted-foreground" />
            {vehicle.fuelType}
          </div>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <Avatar className="h-6 w-6">
            <AvatarImage src={vehicle.owner?.image || "/placeholder.svg"} />
          </Avatar>
          <span className="text-sm">{vehicle.owner?.name}</span>
          <div className="flex items-center gap-1 ml-auto">
            {renderStars(vehicle.owner?.rating || 0).slice(0, 1)}
            <span className="text-sm">{vehicle.owner?.rating}</span>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="text-sm font-medium">Features</div>
          {renderFeatures(vehicle.features || [], 4)}
        </div>
      </CardContent>

      {/* Buttons positioned absolutely at the bottom */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-card border-t">
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 bg-[#015E51] text-white hover:bg-[#01453e]"
          >
            <Eye className="h-4 w-4 mr-1" />
            View
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="flex-1 bg-[#015E51] text-white hover:bg-[#01453e]"
            onClick={() => handleEdit(vehicle)}
          >
            <Edit className="h-4 w-4 mr-1" />
            Edit
          </Button>

          <Button
            variant="outline"
            size="sm"
            className=""
            onClick={() => handleDelete(vehicle.id)}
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
                    <TableHead>Vehicle</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Specs</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredVehicles.map((vehicle) => (
                    <TableRow key={vehicle.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <img
                            src={vehicle.image || "/placeholder.svg"}
                            alt={vehicle.title}
                            className="w-12 h-12 rounded object-cover"
                          />
                          <div>
                            <div className="font-medium">{vehicle.title}</div>
                            <div className="text-sm text-muted-foreground">
                              {vehicle.seats} seats • {vehicle.fuelType}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-green-100 text-green-800">{vehicle.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarImage src={vehicle.owner?.image || "/placeholder.svg"} />
                            <AvatarFallback>
                              {vehicle.owner?.name
                                ?.split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm">{vehicle.owner?.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>{vehicle.location}</TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {vehicle.year} • {vehicle.mileage} miles
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">${vehicle.price}/day</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-green-600 text-green-600" />
                          {vehicle.rating}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            className="bg-green-700 text-white hover:bg-green-800"
                            onClick={() => handleEdit(vehicle)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-destructive hover:text-destructive bg-transparent"
                            onClick={() => handleDelete(vehicle.id)}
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