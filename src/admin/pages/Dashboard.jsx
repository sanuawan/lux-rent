import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Navigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../ui/card";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "../../ui/avatar";
import {
  Car,
  Home,
  Users,
  Calendar,
  Search,
  Bell,
  Settings,
  BarChart3,
  PieChart as LucidePieChart,
  RefreshCw,
  CheckCircle,
  Circle
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";

// Import Firebase - fixed import path
import { db } from '../../firebase';
import {
  collection,
  getDocs,
  doc,
  getDoc
} from 'firebase/firestore';

export default function AdminDashboard() {
  const { currentUser, userRole, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalVehicles: 0,
    totalProperties: 0,
    totalUsers: 0,
    totalBookings: 0
  });

  const [bookingTrends, setBookingTrends] = useState([]);
  const [popularVehicles, setPopularVehicles] = useState([]);
  const [popularProperties, setPopularProperties] = useState([]);
  const [propertyTypes, setPropertyTypes] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser && userRole === 'admin') {
      fetchDashboardData();
    }
  }, [currentUser, userRole]);

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // Redirect if not admin
  if (!currentUser || userRole !== 'admin') {
    return <Navigate to="/" replace />;
  }

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch data from all collections
      const [
        vehiclesSnapshot,
        propertiesSnapshot,
        usersSnapshot,
        vehicleBookingsSnapshot,
        propertyBookingsSnapshot
      ] = await Promise.all([
        getDocs(collection(db, 'vehicles')),
        getDocs(collection(db, 'properties')),
        getDocs(collection(db, 'users')),
        getDocs(collection(db, 'VehicleBooking')),
        getDocs(collection(db, 'PropertiesBooking'))
      ]);

      // Convert snapshots to data arrays
      const vehicles = vehiclesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const properties = propertiesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const users = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const vehicleBookings = vehicleBookingsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const propertyBookings = propertyBookingsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      // Calculate stats
      setStats({
        totalVehicles: vehicles.length,
        totalProperties: properties.length,
        totalUsers: users.length,
        totalBookings: vehicleBookings.length + propertyBookings.length
      });

      // Process booking trends (last 6 months)
      const trends = processBookingTrends(vehicleBookings, propertyBookings);
      setBookingTrends(trends);

      // Process popular vehicles
      const popularVehiclesData = await processPopularVehicles(vehicleBookings, vehicles);
      setPopularVehicles(popularVehiclesData);

      // Process popular properties
      const popularPropertiesData = await processPopularProperties(propertyBookings, properties);
      setPopularProperties(popularPropertiesData);

      // Process property types
      const propertyTypesData = processPropertyTypes(properties);
      setPropertyTypes(propertyTypesData);

      // Process recent activities
      const activities = await processRecentActivities(vehicleBookings, propertyBookings, users, vehicles, properties);
      setRecentActivities(activities);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Helper functions to process data
  const processBookingTrends = (vehicleBookings, propertyBookings) => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const last6Months = [];

    // Get current date
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      // Calculate month and year
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = monthNames[date.getMonth()];
      const year = date.getFullYear();
      const monthKey = `${year}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;

      // Filter bookings for this month
      const monthVehicleBookings = vehicleBookings.filter(booking => {
        const bookingDate = booking.createdAt?.toDate ? booking.createdAt.toDate() : new Date(booking.createdAt);
        const bookingMonth = `${bookingDate.getFullYear()}-${(bookingDate.getMonth() + 1).toString().padStart(2, '0')}`;
        return bookingMonth === monthKey;
      });

      const monthPropertyBookings = propertyBookings.filter(booking => {
        const bookingDate = booking.createdAt?.toDate ? booking.createdAt.toDate() : new Date(booking.createdAt);
        const bookingMonth = `${bookingDate.getFullYear()}-${(bookingDate.getMonth() + 1).toString().padStart(2, '0')}`;
        return bookingMonth === monthKey;
      });

      const totalBookings = monthVehicleBookings.length + monthPropertyBookings.length;
      const revenue = calculateRevenue([...monthVehicleBookings, ...monthPropertyBookings]);

      last6Months.push({
        month: `${month} ${year.toString().slice(2)}`,
        bookings: totalBookings,
        revenue
      });
    }

    return last6Months;
  };

  const calculateRevenue = (bookings) => {
    return bookings.reduce((total, booking) => total + (booking.totalPrice || booking.price || 0), 0);
  };

  const processPopularVehicles = async (vehicleBookings, vehicles) => {
    // Count bookings per vehicle
    const vehicleCounts = {};

    vehicleBookings.forEach(booking => {
      const vehicleId = booking.vehicleId;
      if (vehicleCounts[vehicleId]) {
        vehicleCounts[vehicleId]++;
      } else {
        vehicleCounts[vehicleId] = 1;
      }
    });

    // Get top vehicles and map to their names
    return Object.entries(vehicleCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([vehicleId, count]) => {
        const vehicle = vehicles.find(v => v.id === vehicleId);
        return {
          name: vehicle ? vehicle.name || vehicle.model || vehicle.title || `Vehicle ${vehicleId}` : `Vehicle ${vehicleId}`,
          bookings: count
        };
      });
  };

  const processPopularProperties = async (propertyBookings, properties) => {
    // Count bookings per property
    const propertyCounts = {};

    propertyBookings.forEach(booking => {
      const propertyId = booking.propertyId;
      if (propertyCounts[propertyId]) {
        propertyCounts[propertyId]++;
      } else {
        propertyCounts[propertyId] = 1;
      }
    });

    // Get top properties and map to their names
    return Object.entries(propertyCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([propertyId, count]) => {
        const property = properties.find(p => p.id === propertyId);
        return {
          name: property ? property.name || property.title || `Property ${propertyId}` : `Property ${propertyId}`,
          bookings: count
        };
      });
  };

  const processPropertyTypes = (properties) => {
    // Count properties by type
    const typeCounts = {};
    const colors = [
      "hsl(var(--chart-1))",
      "hsl(var(--chart-2))",
      "hsl(var(--chart-3))",
      "hsl(var(--chart-4))",
      "hsl(var(--chart-5))"
    ];

    properties.forEach(property => {
      const type = property.type || property.category || 'Unknown';
      if (typeCounts[type]) {
        typeCounts[type]++;
      } else {
        typeCounts[type] = 1;
      }
    });

    // Convert to array and calculate percentages
    const total = properties.length;
    let index = 0;
    return Object.entries(typeCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value]) => {
        const percentage = Math.round((value / total) * 100);
        return {
          name,
          value: percentage,
          color: colors[index++ % colors.length]
        };
      });
  };

  const processRecentActivities = async (vehicleBookings, propertyBookings, users, vehicles, properties) => {
    // Combine all bookings
    const allBookings = [
      ...vehicleBookings.map(b => ({ ...b, bookingType: 'vehicle' })),
      ...propertyBookings.map(b => ({ ...b, bookingType: 'property' }))
    ];

    // Sort by date (newest first)
    allBookings.sort((a, b) => {
      const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
      const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
      return dateB - dateA;
    });

    // Get only the 4 most recent
    const recentBookings = allBookings.slice(0, 4);

    // Format for display
    const activities = [];
    for (const booking of recentBookings) {
      const user = users.find(u => u.id === booking.userId) || {};
      const userName = user.name || user.displayName || 'Unknown User';

      let itemName = '';
      if (booking.bookingType === 'vehicle') {
        const vehicle = vehicles.find(v => v.id === booking.vehicleId);
        itemName = vehicle ? vehicle.name || vehicle.model || vehicle.title : 'a vehicle';
      } else {
        const property = properties.find(p => p.id === booking.propertyId);
        itemName = property ? property.name || property.title : 'a property';
      }

      let action = '';
      if (booking.bookingType === 'vehicle') {
        action = `booked ${itemName}`;
      } else {
        action = `booked ${itemName}`;
      }

      // Calculate time ago
      const bookingDate = booking.createdAt?.toDate ? booking.createdAt.toDate() : new Date(booking.createdAt);
      const timeAgo = getTimeAgo(bookingDate);

      // Generate initials for avatar fallback
      const initials = userName
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase();

      // Determine status (random for demo, use actual status if available)
      const isCompleted = Math.random() > 0.3;

      activities.push({
        user: userName,
        action,
        time: timeAgo,
        avatar: user.avatar || user.photoURL || user.image || null,
        initials,
        completed: isCompleted
      });
    }

    return activities;
  };

  const getTimeAgo = (date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return `${diffInSeconds} seconds ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
  };

  // Navigate to different pages
  const navigateTo = (path) => {
    navigate(path);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading dashboard data...</p>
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
            <Button variant="ghost" size="icon" className="md:hidden text-[#015E51]">
              <LucidePieChart className="h-4 w-4 text-[#015E51]" />
            </Button>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#015E51]" />
              <Input
                placeholder="Search..."
                className="pl-10 w-80 text-[#015E51] placeholder:text-[#015E51]/70"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={fetchDashboardData}
              className="text-[#015E51] border-[#015E51] hover:bg-[#015E51] hover:text-white"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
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
        {/* Dashboard Content */}
        <main className="p-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold font-[family-name:var(--font-space-grotesk)] text-foreground">
                Dashboard
              </h1>
              <p className="text-muted-foreground mt-1">
                Welcome back! Here's what's happening with your rental platform.
              </p>
            </div>
          </div>

          {/* Summary Cards - Make them clickable */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigateTo('/admin/vehicles')}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Vehicles</CardTitle>
                <Car className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalVehicles}</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-green-600">+12%</span> from last month
                </p>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigateTo('/admin/properties')}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Properties</CardTitle>
                <Home className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalProperties}</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-green-600">+8%</span> from last month
                </p>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigateTo('/admin/users')}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalUsers}</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-green-600">+23%</span> from last month
                </p>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigateTo('/admin/bookings')}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalBookings}</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-green-600">+18%</span> from last month
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Popular Properties Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-[#015E51]">
                  <Home className="h-5 w-5 text-[#015E51]" />
                  Popular Properties
                </CardTitle>
                <CardDescription>Most booked properties</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={popularProperties}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#015E51" opacity={0.3} />
                    <XAxis
                      dataKey="name"
                      stroke="#015E51"
                      tick={{ fill: '#015E51' }}
                    />
                    <YAxis
                      stroke="#015E51"
                      tick={{ fill: '#015E51' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#015E51',
                        color: 'white',
                        border: 'none'
                      }}
                    />
                    <Bar dataKey="bookings" fill="#015E51" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Popular Vehicles Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-[#015E51]">
                  <Car className="h-5 w-5 text-[#015E51]" />
                  Popular Vehicles
                </CardTitle>
                <CardDescription>Most booked vehicles</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={popularVehicles}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#015E51" opacity={0.3} />
                    <XAxis
                      dataKey="name"
                      stroke="#015E51"
                      tick={{ fill: '#015E51' }}
                    />
                    <YAxis
                      stroke="#015E51"
                      tick={{ fill: '#015E51' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#015E51',
                        color: 'white',
                        border: 'none'
                      }}
                    />
                    <Bar dataKey="bookings" fill="#015E51" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Property Types Distribution and Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="text-[#015E51]">Property Distribution</CardTitle>
                <CardDescription>Breakdown by property type</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={propertyTypes}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {propertyTypes.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill="#015E51" opacity={0.7 + (index * 0.1)} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#015E51',
                        color: 'white',
                        border: 'none'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-4 space-y-2">
                  {propertyTypes.map((type, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-[#015E51]" style={{ opacity: 0.7 + (index * 0.1) }} />
                      <span className="text-sm text-[#015E51]">{type.name}</span>
                      <span className="text-sm text-[#015E51] ml-auto">{type.value}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-[#015E51]">Recent Activity</CardTitle>
                <CardDescription>Latest bookings and user activities</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivities.map((activity, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 rounded-lg border border-[#015E51]/20">
                      <div className="mt-1">
                        {activity.completed ? (
                          <CheckCircle className="h-4 w-4 text-[#015E51]" />
                        ) : (
                          <Circle className="h-4 w-4 text-[#015E51]/50" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-[#015E51]">
                          {activity.action}
                        </p>
                        {activity.customerName && (
                          <p className="text-xs text-[#015E51]/70 mt-1">
                            Customer: <span className="font-medium">{activity.customerName}</span>
                          </p>
                        )}
                        <p className="text-xs text-[#015E51]/70 mt-1">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}