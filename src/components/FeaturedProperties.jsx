import { motion } from "framer-motion"
import { Building, Car, ArrowRight } from "lucide-react"

const FeaturedListings = () => {
  const properties = [
    {
      id: 1,
      title: "Oceanfront Villa",
      location: "Malibu, California",
      price: "$1,200/night",
      image: "/malibu-villa.jpg"
    },
    {
      id: 2,
      title: "Luxury Penthouse",
      location: "New York, NY",
      price: "$2,500/night",
      image: "/ny-penthouse.jpg"
    },
    {
      id: 3,
      title: "Mountain Retreat",
      location: "Aspen, Colorado",
      price: "$950/night",
      image: "/aspen-retreat.jpg"
    }
  ]

  const vehicles = [
    {
      id: 1,
      title: "Lamborghini Huracán",
      type: "Sports Car",
      price: "$1,500/day",
      image: "/lamborghini.jpg"
    },
    {
      id: 2,
      title: "Rolls Royce Phantom",
      type: "Luxury Sedan",
      price: "$1,200/day",
      image: "/rolls-royce.jpg"
    },
    {
      id: 3,
      title: "Mercedes G-Wagon",
      type: "Luxury SUV",
      price: "$900/day",
      image: "/g-wagon.jpg"
    }
  ]

  return (
    <section className="py-20 bg-cream-100 dark:bg-dark-800 transition-colors duration-300">
      <div className="container mx-auto px-4">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl md:text-5xl font-playfair font-bold mb-4 dark:text-white">
            Featured <span className="text-gold-500">Luxury</span>
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Discover our handpicked selection of extraordinary properties and premium vehicles
          </p>
        </motion.div>

        {/* Properties */}
        <div className="mb-20">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-2xl font-semibold dark:text-white flex items-center">
              <Building className="h-6 w-6 mr-2 text-gold-500" />
              Luxury Properties
            </h3>
            <button className="text-gold-500 hover:text-gold-600 dark:hover:text-gold-400 font-medium flex items-center">
              View All Properties
              <ArrowRight className="h-4 w-4 ml-1" />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {properties.map((property) => (
              <motion.div
                key={property.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
                className="bg-white dark:bg-dark-900 rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-shadow"
              >
                <div className="h-48 bg-gray-200 dark:bg-gray-700 relative">
                  {/* Image would be here */}
                </div>
                <div className="p-6">
                  <h4 className="text-xl font-semibold mb-1 dark:text-white">{property.title}</h4>
                  <p className="text-gray-600 dark:text-gray-300 mb-3">{property.location}</p>
                  <p className="text-gold-500 font-medium">{property.price}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Vehicles */}
        <div>
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-2xl font-semibold dark:text-white flex items-center">
              <Car className="h-6 w-6 mr-2 text-gold-500" />
              Premium Vehicles
            </h3>
            <button className="text-gold-500 hover:text-gold-600 dark:hover:text-gold-400 font-medium flex items-center">
              View All Vehicles
              <ArrowRight className="h-4 w-4 ml-1" />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {vehicles.map((vehicle) => (
              <motion.div
                key={vehicle.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
                className="bg-white dark:bg-dark-900 rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-shadow"
              >
                <div className="h-48 bg-gray-200 dark:bg-gray-700 relative">
                  {/* Image would be here */}
                </div>
                <div className="p-6">
                  <h4 className="text-xl font-semibold mb-1 dark:text-white">{vehicle.title}</h4>
                  <p className="text-gray-600 dark:text-gray-300 mb-3">{vehicle.type}</p>
                  <p className="text-gold-500 font-medium">{vehicle.price}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default FeaturedListings