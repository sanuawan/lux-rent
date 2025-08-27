"use client"
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react"
import { Link, useLocation } from "react-router-dom"
import { Moon, Sun, Menu, X, LogIn, LogOut } from "lucide-react"
import { auth } from "../firebase" // your Firebase config
import { onAuthStateChanged, signOut } from "firebase/auth"

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [user, setUser] = useState(null) // ✅ Track logged in user
  const location = useLocation()
  const navigate = useNavigate(); 

  useEffect(() => {
    const isDark = localStorage.getItem('darkMode') === 'true' || 
                  (window.matchMedia('(prefers-color-scheme: dark)').matches)
    setDarkMode(isDark)
    document.documentElement.classList.toggle('dark', isDark)
  }, [])

  // ✅ Listen for auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
    })
    return () => unsubscribe()
  }, [])

  const handleLogout = async () => {
    await signOut(auth)
    navigate("/") // redirect to home after logout
  }

  const navItems = [
    { name: "Home", path: "/" },
    { name: "Properties", path: "/properties" },
    { name: "Vehicles", path: "/vehicles" },
    { name: "About Us", path: "/about" },
    { name: "Contact", path: "/contact" },
  ]

  const toggleDarkMode = () => {
    const newMode = !darkMode
    setDarkMode(newMode)
    localStorage.setItem('darkMode', newMode)
    document.documentElement.classList.toggle('dark', newMode)
  }

  return (
<nav className="bg-gray-100 dark:bg-gray-900 shadow-sm fixed w-full top-0 z-50">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div className="flex justify-between items-center h-20">
      <Link to="/" className="flex items-center">
        <span className="text-2xl font-playfair font-bold text-[#02958C] dark:text-[#02BCB6]">LuxRent</span>
      </Link>

      {/* Desktop Navigation */}
      <div className="hidden md:flex items-center space-x-8">
        {navItems.map((item) => (
          <Link
            key={item.name}
            to={item.path}
            className={`text-sm font-medium transition-colors duration-200 ${
              location.pathname === item.path
                ? "text-[#02958C] border-b-2 border-[#02958C] pb-1 dark:text-[#02BCB6] dark:border-[#02BCB6]"
                : "text-gray-700 hover:text-[#02958C] dark:text-gray-300 dark:hover:text-[#02BCB6]"
            }`}
          >
            {item.name}
          </Link>
        ))}

        <button 
          onClick={toggleDarkMode}
          className="p-2 rounded-full focus:outline-none hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          {darkMode ? <Sun className="w-5 h-5 text-gray-300" /> : <Moon className="w-5 h-5 text-gray-700" />}
        </button>

        {/* ✅ Conditional Login / Logout button */}
        {user ? (
          <button
            onClick={handleLogout}
            className="bg-[#02958C] dark:bg-[#02BCB6] text-white px-6 py-2 rounded-full hover:bg-[#027a73] dark:hover:bg-[#029690] transition-colors duration-200 font-medium flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        ) : (
          <button
            onClick={() => navigate('/auth')}
            className="bg-[#02958C] dark:bg-[#02BCB6] text-white px-6 py-2 rounded-full hover:bg-[#027a73] dark:hover:bg-[#029690] transition-colors duration-200 font-medium flex items-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            Login
          </button>
        )}
      </div>

      {/* Mobile menu button */}
      <div className="md:hidden flex items-center space-x-4">
        <button onClick={toggleDarkMode} className="p-2 rounded-full focus:outline-none">
          {darkMode ? <Sun className="w-5 h-5 text-gray-300" /> : <Moon className="w-5 h-5 text-gray-700" />}
        </button>
        <button onClick={() => setIsOpen(!isOpen)} className="p-2 rounded-full text-gray-700 dark:text-gray-300 hover:text-[#02958C] dark:hover:text-[#02BCB6] focus:outline-none">
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
    </div>

    {/* Mobile Navigation */}
    {isOpen && (
      <div className="md:hidden">
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
          {navItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className={`block px-3 py-2 text-base font-medium transition-colors duration-200 ${
                location.pathname === item.path
                  ? "text-[#02958C] bg-gray-100 dark:text-[#02BCB6] dark:bg-gray-700"
                  : "text-gray-700 hover:text-[#02958C] hover:bg-gray-100 dark:text-gray-300 dark:hover:text-[#02BCB6] dark:hover:bg-gray-700"
              }`}
              onClick={() => setIsOpen(false)}
            >
              {item.name}
            </Link>
          ))}

          {user ? (
            <button
              onClick={() => { handleLogout(); setIsOpen(false); }}
              className="w-full mt-4 bg-[#02958C] dark:bg-[#02BCB6] text-white px-6 py-2 rounded-full hover:bg-[#027a73] dark:hover:bg-[#029690] transition-colors duration-200 font-medium flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          ) : (
            <button
              onClick={() => { navigate('/auth'); setIsOpen(false); }}
              className="w-full mt-4 bg-[#02958C] dark:bg-[#02BCB6] text-white px-6 py-2 rounded-full hover:bg-[#027a73] dark:hover:bg-[#029690] transition-colors duration-200 font-medium flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              Login
            </button>
          )}
        </div>
      </div>
    )}
  </div>
</nav>

  )
}

export default Navbar