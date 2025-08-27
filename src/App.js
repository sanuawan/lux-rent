import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Auth from './pages/Auth/Auth';
import Properties from "./pages/Properties";
import PropertyDetail from "./pages/PropertyDetail";
import About from "./pages/About";
import PropertyPayment from './pages/PropertyPayment';
import VehiclePayment from './pages/VehiclePayment';
import Contact from "./pages/Contact";
import Vehicles from "./pages/Vehicles";
import VehicleDetail from "./pages/VehicleDetail";
import AdminLayout from "./admin/AdminLayout";
// import './utils/uploadVehicles';
// import './utils/uploadProperties';

// Admin imports
import PropertiesPage from "./admin/pages/PropertiesPage";
import VehiclesPage from "./admin/pages/VehiclesPage";
import Loading from "./admin/pages/Loading";
import AdminDashboard from './admin/pages/Dashboard';
import BookingsPage from './admin/pages/Bookings';
import UsersPage from './admin/pages/Users';

// Auth Context
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import "./index.css";

function AppContent() {
  const location = useLocation();
  const isAuthPage = location.pathname === '/auth' || location.pathname.startsWith('/admin');

  return (
    <div className="App">
      {!location.pathname.startsWith('/admin') && <Navbar />}
      <main>
        <Routes>
          {/* User routes */}
          <Route path="/" element={<Home />} />
          <Route path="/properties" element={<Properties />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/property/:id" element={<PropertyDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/vehicles" element={<Vehicles />} />
          <Route path="/vehicles/:id" element={<VehicleDetail />} />
          <Route path="/property/:id/payment" element={<PropertyPayment />} />
          <Route path="/vehicle/:id/payment" element={<VehiclePayment />} />

          {/* Admin routes - Protected with admin role */}
          <Route path="/admin" element={
            <ProtectedRoute adminOnly={true}>
              <AdminLayout>
                <AdminDashboard />
              </AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/properties" element={
            <ProtectedRoute adminOnly={true}>
              <AdminLayout>
                <PropertiesPage />
              </AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/vehicles" element={
            <ProtectedRoute adminOnly={true}>
              <AdminLayout>
                <VehiclesPage />
              </AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/bookings" element={
            <ProtectedRoute adminOnly={true}>
              <AdminLayout>
                <BookingsPage />
              </AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute adminOnly={true}>
              <AdminLayout>
                <UsersPage />
              </AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/loading" element={
            <ProtectedRoute adminOnly={true}>
              <AdminLayout>
                <Loading />
              </AdminLayout>
            </ProtectedRoute>
          } />
        </Routes>
      </main>
      {!isAuthPage && <Footer />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;