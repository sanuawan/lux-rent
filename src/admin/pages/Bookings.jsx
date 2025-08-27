import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "../../ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../ui/dialog";
import { Label } from "../../ui/label";
import {
  Search,
  Calendar,
  Car,
  Building2,
  Eye,
  MessageSquare,
  CheckCircle,
  XCircle,
  Clock,
  BarChart3,
  Home,
  Users,
  Bell,
  Settings,
  Plus,
  X,
  Loader2,
  Phone
} from 'lucide-react';
import { db } from "../../firebase";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  where,
  serverTimestamp,
  getDocs
} from "firebase/firestore";

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("createdAt");
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [stats, setStats] = useState({
    pending: 0,
    confirmed: 0,
    active: 0,
    revenue: 0
  });

  // Form state
  const [formData, setFormData] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    itemName: "",
    itemType: "vehicle",
    startDate: "",
    endDate: "",
    amount: 0,
    status: "pending"
  });

  const [isEditMode, setIsEditMode] = useState(false);
  const [currentBookingId, setCurrentBookingId] = useState(null);

  // Modify the data mapping to use userName instead of customerName and include dates
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        
        // Fetch vehicle bookings
        const vehicleBookingsQuery = query(collection(db, "VehicleBooking"), orderBy("createdAt", "desc"));
        const vehicleSnapshot = await getDocs(vehicleBookingsQuery);
        const vehicleBookings = vehicleSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          itemType: "vehicle",
          // Use userName field for customer name
          customerName: doc.data().userName || "Unknown",
          // Map dates for vehicles
          startDate: doc.data().startDate || doc.data().pickUp || "",
          endDate: doc.data().endDate || doc.data().dropOff || ""
        }));

        // Fetch property bookings
        const propertyBookingsQuery = query(collection(db, "PropertiesBooking"), orderBy("createdAt", "desc"));
        const propertySnapshot = await getDocs(propertyBookingsQuery);
        const propertyBookings = propertySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          itemType: "property",
          // Use userName field for customer name
          customerName: doc.data().userName || "Unknown",
          // Map dates for properties
          startDate: doc.data().startDate || doc.data().checkIn || "",
          endDate: doc.data().endDate || doc.data().checkOut || ""
        }));

        // Combine both bookings
        const allBookings = [...vehicleBookings, ...propertyBookings];
        setBookings(allBookings);
        
        // Calculate stats
        calculateStats(allBookings);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching bookings:", error);
        setLoading(false);
      }
    };

    fetchBookings();

    // Real-time listeners for updates
    const vehicleUnsubscribe = onSnapshot(
      query(collection(db, "VehicleBooking"), orderBy("createdAt", "desc")),
      (snapshot) => {
        const vehicleBookings = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          itemType: "vehicle",
          customerName: doc.data().userName || "Unknown",
          startDate: doc.data().startDate || doc.data().checkIn || "",
          endDate: doc.data().endDate || doc.data().checkOut || ""
        }));
        
        // Update bookings with latest vehicle bookings
        setBookings(prev => {
          const propertyBookings = prev.filter(b => b.itemType === "property");
          const updatedBookings = [...vehicleBookings, ...propertyBookings];
          calculateStats(updatedBookings);
          return updatedBookings;
        });
      }
    );

    const propertyUnsubscribe = onSnapshot(
      query(collection(db, "PropertiesBooking"), orderBy("createdAt", "desc")),
      (snapshot) => {
        const propertyBookings = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          itemType: "property",
          customerName: doc.data().userName || "Unknown",
          startDate: doc.data().startDate || doc.data().checkIn || "",
          endDate: doc.data().endDate || doc.data().checkOut || ""
        }));
        
        // Update bookings with latest property bookings
        setBookings(prev => {
          const vehicleBookings = prev.filter(b => b.itemType === "vehicle");
          const updatedBookings = [...vehicleBookings, ...propertyBookings];
          calculateStats(updatedBookings);
          return updatedBookings;
        });
      }
    );

    return () => {
      vehicleUnsubscribe();
      propertyUnsubscribe();
    };
  }, []);

  // Calculate statistics
  const calculateStats = (bookings) => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const pending = bookings.filter(b => b.status === "pending").length;
    const confirmed = bookings.filter(b => b.status === "confirmed").length;
    const active = bookings.filter(b => b.status === "active").length;
    
    // Calculate revenue from completed and active bookings this month
    const revenue = bookings
      .filter(b => {
        const bookingDate = b.createdAt?.toDate();
        return bookingDate && 
               bookingDate.getMonth() === currentMonth && 
               bookingDate.getFullYear() === currentYear &&
               (b.status === "confirmed" || b.status === "active" || b.status === "completed");
      })
      .reduce((sum, booking) => sum + (parseFloat(booking.amount) || 0), 0);
    
    setStats({ pending, confirmed, active, revenue });
  };

  // Filter and sort bookings
  const filteredBookings = bookings
    .filter(
      (booking) =>
        (booking.customerName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (booking.customerEmail || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (booking.customerPhone || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (booking.itemName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (booking.id || "").toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter((booking) => statusFilter === "all" || booking.status === statusFilter)
    .filter((booking) => typeFilter === "all" || booking.itemType === typeFilter)
    .sort((a, b) => {
      switch (sortBy) {
        case "customerName":
          return (a.customerName || "").localeCompare(b.customerName || "");
        case "amount":
          return (parseFloat(b.amount) || 0) - (parseFloat(a.amount) || 0);
        case "startDate":
          return new Date(a.startDate || 0) - new Date(b.startDate || 0);
        default:
          return new Date(b.createdAt?.toDate() || 0) - new Date(a.createdAt?.toDate() || 0);
      }
    });

  const getStatusBadge = (status) => {
    const config = {
      pending: { variant: 'outline', icon: Clock, color: 'text-orange-600 bg-orange-100' },
      confirmed: { variant: 'secondary', icon: CheckCircle, color: 'text-blue-600 bg-blue-100' },
      active: { variant: 'default', icon: CheckCircle, color: 'text-green-600 bg-green-100' },
      cancelled: { variant: 'destructive', icon: XCircle, color: 'text-red-600 bg-red-100' },
      completed: { variant: 'default', icon: CheckCircle, color: 'text-purple-600 bg-purple-100' }
    };
    
    const { variant, icon: Icon, color } = config[status] || config.pending;
    
    return (
      <Badge variant={variant} className={`capitalize ${color}`}>
        <Icon className="w-3 h-3 mr-1" />
        {status}
      </Badge>
    );
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }));
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      itemName: "",
      itemType: "vehicle",
      startDate: "",
      endDate: "",
      amount: 0,
      status: "pending"
    });
    setIsEditMode(false);
    setCurrentBookingId(null);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);

    try {
      const bookingData = {
        ...formData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      // Determine which collection to use based on itemType
      const collectionName = formData.itemType === "vehicle" ? "VehicleBooking" : "PropertiesBooking";

      if (isEditMode) {
        await updateDoc(doc(db, collectionName, currentBookingId), bookingData);
      } else {
        await addDoc(collection(db, collectionName), bookingData);
      }

      resetForm();
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Error saving booking:", error);
      alert("Error saving booking. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  // Handle edit booking
  const handleEdit = (booking) => {
    setIsEditMode(true);
    setCurrentBookingId(booking.id);
    setFormData({
      customerName: booking.customerName || "",
      customerEmail: booking.customerEmail || "",
      customerPhone: booking.customerPhone || "",
      itemName: booking.itemName || "",
      itemType: booking.itemType || "vehicle",
      startDate: booking.startDate || "",
      endDate: booking.endDate || "",
      amount: booking.amount || 0,
      status: booking.status || "pending"
    });
    setIsDialogOpen(true);
  };

  // Handle delete booking
  const handleDelete = async (booking) => {
    if (window.confirm("Are you sure you want to delete this booking?")) {
      try {
        const collectionName = booking.itemType === "vehicle" ? "VehicleBooking" : "PropertiesBooking";
        await deleteDoc(doc(db, collectionName, booking.id));
      } catch (error) {
        console.error("Error deleting booking:", error);
        alert("Error deleting booking. Please try again.");
      }
    }
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      // Handle Firebase Timestamp objects
      if (dateString.toDate) {
        const date = dateString.toDate();
        return date.toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric"
        });
      }
      
      // Handle string dates
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
      });
    } catch (error) {
      return "Invalid Date";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-muted-foreground">Loading bookings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Main Content */}
      <div className="min-h-screen bg-background p-6">
        {/* Top Bar */}
        <header className="h-16 bg-card border-b border-border flex items-center justify-between px-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search bookings..."
                className="pl-10 w-80"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="icon"
            >
              <Bell className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
            >
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </header>

        {/* Bookings Content */}
        <main className="p-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold font-[family-name:var(--font-space-grotesk)] text-foreground">
                Bookings Management
              </h1>
              <p className="text-muted-foreground mt-1">Manage customer reservations</p>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  className="gap-2 bg-[#015E51] hover:bg-[#014239] text-white"
                  onClick={() => {
                    resetForm();
                    setIsDialogOpen(true);
                  }}
                >
                  <Calendar className="h-4 w-4" />
                  New Booking
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader className="flex flex-row items-center justify-between">
                  <div>
                    <DialogTitle>{isEditMode ? "Edit Booking" : "Add New Booking"}</DialogTitle>
                    <DialogDescription>
                      {isEditMode ? "Edit the booking details." : "Add a new booking to the system."}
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
                      <Label htmlFor="customerName">Customer Name *</Label>
                      <Input
                        id="customerName"
                        name="customerName"
                        placeholder="Customer name"
                        value={formData.customerName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="customerEmail">Customer Email *</Label>
                      <Input
                        id="customerEmail"
                        name="customerEmail"
                        type="email"
                        placeholder="customer@example.com"
                        value={formData.customerEmail}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="customerPhone">Customer Phone</Label>
                      <Input
                        id="customerPhone"
                        name="customerPhone"
                        placeholder="+1 (555) 123-4567"
                        value={formData.customerPhone}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="itemType">Item Type *</Label>
                      <Select
                        value={formData.itemType}
                        onValueChange={(value) =>
                          setFormData((prev) => ({ ...prev, itemType: value }))
                        }
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="vehicle">Vehicle</SelectItem>
                          <SelectItem value="property">Property</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="itemName">Item Name *</Label>
                      <Input
                        id="itemName"
                        name="itemName"
                        placeholder="Item name"
                        value={formData.itemName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="startDate">Start Date *</Label>
                      <Input
                        id="startDate"
                        name="startDate"
                        type="date"
                        value={formData.startDate}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="endDate">End Date *</Label>
                      <Input
                        id="endDate"
                        name="endDate"
                        type="date"
                        value={formData.endDate}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="amount">Amount ($) *</Label>
                      <Input
                        id="amount"
                        name="amount"
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.amount}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="status">Status *</Label>
                      <Select
                        value={formData.status}
                        onValueChange={(value) =>
                          setFormData((prev) => ({ ...prev, status: value }))
                        }
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="confirmed">Confirmed</SelectItem>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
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
                        <>{isEditMode ? "Update Booking" : "Add Booking"}</>
                      )}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.pending}</div>
                <p className="text-xs text-muted-foreground">Awaiting approval</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Confirmed</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.confirmed}</div>
                <p className="text-xs text-muted-foreground">Ready to start</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.active}</div>
                <p className="text-xs text-muted-foreground">Currently ongoing</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                <span className="text-primary text-sm">$</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${stats.revenue.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">This month</p>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card className="mb-8">
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input 
                      placeholder="Search bookings by customer, item, or booking ID..."
                      className="pl-10"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="vehicle">Vehicles</SelectItem>
                    <SelectItem value="property">Properties</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="createdAt">Newest</SelectItem>
                    <SelectItem value="startDate">Start Date</SelectItem>
                    <SelectItem value="customerName">Customer</SelectItem>
                    <SelectItem value="amount">Amount</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Bookings Table */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Bookings</CardTitle>
            </CardHeader>
            <CardContent>
              {filteredBookings.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium">No bookings found</h3>
                  <p className="text-muted-foreground mt-1">
                    {bookings.length === 0
                      ? "Get started by adding your first booking."
                      : "Try adjusting your search or filter criteria."}
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Booking ID</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Item</TableHead>
                      <TableHead>Dates</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBookings.map((booking) => (
                      <TableRow key={booking.id}>
                        <TableCell className="font-medium">#{booking.id.slice(0, 8)}</TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="font-medium">{booking.customerName || "Unknown"}</div>
                            <div className="text-sm text-muted-foreground">{booking.customerEmail}</div>
                            {booking.customerPhone && (
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Phone className="w-3 h-3" />
                                {booking.customerPhone}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                              {booking.itemType === "vehicle" ? (
                                <Car className="w-6 h-6 text-[#015E51]" />
                              ) : (
                                <Building2 className="w-6 h-6 text-[#015E51]" />
                              )}
                            </div>
                            <div>
                              <div className="font-medium">{booking.itemName}</div>
                              <div className="text-sm text-muted-foreground capitalize">
                                {booking.itemType}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{formatDate(booking.startDate)}</div>
                            <div className="text-muted-foreground">
                              to {formatDate(booking.endDate)}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          ${(parseFloat(booking.amount) || 0).toLocaleString()}
                        </TableCell>
                        <TableCell>{getStatusBadge(booking.status)}</TableCell>
                        <TableCell>
                          <div className="flex gap-2 justify-end">
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-[#015E51] border-[#015E51] hover:bg-[#015E51] hover:text-white"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEdit(booking)}
                              className="text-[#015E51] border-[#015E51] hover:bg-[#015E51] hover:text-white"
                            >
                              <MessageSquare className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(booking)}
                              className="text-red-600 border-red-400 hover:bg-red-500 hover:text-white"
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}