import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "../../ui/button";
import { Car, Home, Users, Calendar, BarChart3, LogOut, Globe } from "lucide-react";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: BarChart3, path: "/admin" },
    { id: "vehicles", label: "Vehicles", icon: Car, path: "/admin/vehicles" },
    { id: "properties", label: "Properties", icon: Home, path: "/admin/properties" },
    { id: "users", label: "Users", icon: Users, path: "/admin/users" },
    { id: "bookings", label: "Bookings", icon: Calendar, path: "/admin/bookings" },
  ];

  const handleLogout = () => {
    // 👇 yahan logout ka logic lagana hoga (firebase/auth ya jo use kar rahe ho)
    console.log("Logging out...");
    navigate("/login");
  };

  return (
    <div className="fixed inset-y-0 left-0 z-50 w-64 
  bg-gradient-to-b from-[#015E51] via-green-700 to-[#015E51] 
  border-r border-green-800 text-white flex flex-col justify-between">


      {/* Top Section */}
      <div>
        {/* Header */}
        <div className="flex h-16 items-center px-6 border-b border-green-800">
          <h1 className="text-xl font-bold font-[family-name:var(--font-space-grotesk)] 
            bg-gradient-to-r from-white via-green-100 to-green-300 bg-clip-text text-transparent">
            RentalAdmin
          </h1>
        </div>

        {/* Menu */}
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Button
                key={item.id}
                variant={isActive ? "secondary" : "ghost"}
                className={`w-full justify-start gap-3 
                  ${isActive
                    ? "bg-white text-[#015E51] hover:bg-gray-100"
                    : "text-white hover:bg-green-800 hover:text-green-100"
                  }`}
                onClick={() => navigate(item.path)}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section */}
      <div className="p-4 space-y-2 border-t border-green-800">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-white hover:bg-green-800 hover:text-green-100"
          onClick={() => window.open("/", "_blank")}
        >
          <Globe className="h-4 w-4" />
          View Website
        </Button>
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-white hover:bg-green-800 hover:text-green-100"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  );
}
