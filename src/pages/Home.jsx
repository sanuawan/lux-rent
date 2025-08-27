import Hero from "../components/Hero";
import { Link } from "react-router-dom"
// import { ArrowRight } from "lucide-react"
// import { Button } from "../ui/button"
import FeaturedListing from '../components/FeaturedListing/FeaturedListing';
import premiumVehicle from '../assets/images/premium-vehicle.jpg';
import luxuryProperty from '../assets/images/luxury-property.jpg';
import MarqueeText from "../components/MarqueeText";
import sarah from "../assets/images/ceo-headshot.jpg";

import {
  Shield,
  Clock,
  Zap,
  Award,
  Building,
  Car,
  Users,
  Star,
  HomeIcon,
  ArrowRight,
  Sparkles
} from "lucide-react"
import { motion } from "framer-motion"
import Card from "../ui/card";
import Button from "../ui/button";
import Input from "../ui/input";

const Home = () => {
  const features = [
    {
      icon: Shield,
      title: "Verified & Secure",
      description: "All properties and vehicles undergo rigorous quality checks and background verification."
    },
    {
      icon: Clock,
      title: "24/7 Concierge",
      description: "Round-the-clock support from our dedicated luxury concierge team."
    },
    {
      icon: Zap,
      title: "Instant Booking",
      description: "Book your luxury experience instantly with our streamlined reservation system."
    },
    {
      icon: Award,
      title: "Award Winning",
      description: "Recognized globally for excellence in luxury rental services and customer satisfaction."
    }
  ]

  const stats = [
    { value: "2,500+", label: "Properties Listed", icon: Building, description: "Luxury properties worldwide" },
    { value: "800+", label: "Luxury Vehicles", icon: Car, description: "Premium and exotic cars" },
    { value: "15,000+", label: "Happy Clients", icon: Users, description: "Satisfied customers globally" },
    { value: "12+", label: "Years Experience", icon: Award, description: "Industry expertise" }
  ]

  const testimonials = [
    {
      name: "Sarah Chen",
      role: "Tech Executive",
      content: "LuxRent made our corporate retreat unforgettable. The Malibu villa was pristine and their concierge service was exceptional.",
      rating: 5,
      Image: sarah
    },
    {
      name: "Marcus Johnson",
      role: "Investment Banker",
      content: "The Lamborghini Huracán rental exceeded all expectations. Professional service and an incredible driving experience.",
      rating: 5
    },
    {
      name: "Isabella Rodriguez",
      role: "Film Producer",
      content: "We use LuxRent for all our high-end production needs. Their Beverly Hills properties are simply stunning.",
      rating: 4
    }
  ]

  return (
    <div className="pt-20">
      <Hero />
      {/* <FeaturedListing /> */}

      {/* Services Section */}
      <section className="py-20 bg-gray-50 dark:bg-dark-800 transition-colors duration-300">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-playfair font-bold mb-4 dark:text-white">
              We <span style={{ color: '#015e51' }}>Provide</span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Comprehensive luxury rental solutions tailored to your lifestyle
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">

            {/* Luxury Properties */}
            <motion.div
              initial={{ opacity: 0, x: -100, rotate: -8, scale: 0.9 }}
              whileInView={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
              transition={{ duration: 1.8, ease: "easeInOut" }}
              viewport={{ once: true }}
              whileHover={{ y: -12, scale: 1.02, transition: { duration: 0.3, ease: "easeOut" } }}
              whileTap={{ scale: 0.98 }}
            >
              <Card className="group overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl transition-shadow duration-500">
                <div className="relative h-64">
                  <img
                    src={luxuryProperty}
                    alt="Luxury Property"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-6 left-6 text-white">
                    <HomeIcon className="h-8 w-8 mb-3" />
                    <h3 className="text-2xl font-semibold mb-2">Luxury Properties</h3>
                    <p className="text-white/90">From oceanfront villas to city penthouses</p>
                  </div>
                </div>
                <div className="p-8 text-center">
                  <Link to="/properties">
                    <Button variant="outline" className="border-teal-700 text-teal-700 hover:bg-teal-700 hover:text-white group">
                      Explore Properties
                      <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </div>
              </Card>
            </motion.div>

            {/* Premium Vehicles */}
            <motion.div
              initial={{ opacity: 0, x: 100, rotate: 8, scale: 0.9 }}
              whileInView={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
              transition={{ duration: 1.8, ease: "easeInOut", delay: 0.3 }}
              viewport={{ once: true }}
              whileHover={{ y: -12, scale: 1.02, transition: { duration: 0.3, ease: "easeOut" } }}
              whileTap={{ scale: 0.98 }}
            >
              <Card className="group overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl transition-shadow duration-500">
                <div className="relative h-64">
                  <img
                    src={premiumVehicle}
                    alt="Premium Vehicle"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-6 left-6 text-white">
                    <Car className="h-8 w-8 mb-3" />
                    <h3 className="text-2xl font-semibold mb-2">Premium Vehicles</h3>
                    <p className="text-white/90">Supercars and exotic vehicles</p>
                  </div>
                </div>
                <div className="p-8 text-center">
                  <Link to="/vehicles">
                    <Button
                      variant="outline"
                      className="border-teal-700 text-teal-700 hover:bg-teal-700 hover:text-white group"
                    >
                      View Vehicles
                      <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </div>
              </Card>
            </motion.div>





          </div>
        </div>
      </section>



      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-dark-900 transition-colors duration-300">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
<MarqueeText />


            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Experience the difference that sets us apart in luxury rentals
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 items-stretch">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.8, rotate: -5, y: 50 }}
                  whileInView={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
                  transition={{ duration: 0.9, delay: index * 0.2, ease: "easeInOut" }}
                  viewport={{ once: true }}
                  className="h-full"
                >
                  <motion.div
                    whileHover={{
                      y: -10,
                      scale: 1.05,
                      boxShadow: "0px 15px 30px rgba(0,0,0,0.2)",
                      transition: { duration: 0.3, ease: "easeOut" }
                    }}
                    whileTap={{ scale: 0.98 }}
                    className="h-full"
                  >
                    <Card className="text-center p-8 h-full dark:bg-dark-800 rounded-2xl border border-gray-200 dark:border-gray-700 flex flex-col">
                      <div className="w-16 h-16 bg-gradient-to-r from-teal-700 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                        <Icon className="h-8 w-8 text-white" />
                      </div>
                      <h3 className="text-xl font-semibold mb-4 dark:text-white">{feature.title}</h3>
                      <p className="text-gray-600 dark:text-gray-300 leading-relaxed flex-grow">{feature.description}</p>
                    </Card>
                  </motion.div>
                </motion.div>
              )
            })}
          </div>

        </div>
      </section>




      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-r from-teal-700 to-teal-500 text-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat, index) => {
              const Icon = stat.icon
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="flex flex-col items-center"
                >
                  <Icon className="h-12 w-12 mb-4 text-gold-500" />
                  <div className="text-4xl font-bold mb-2">{stat.value}</div>
                  <div className="text-white/90 font-medium mb-1">{stat.label}</div>
                  <div className="text-white/70 text-sm">{stat.description}</div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-white dark:bg-dark-900 transition-colors duration-300">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-playfair font-bold mb-4 dark:text-white">
              Client    <span style={{ color: '#015e51' }}>Testimonials</span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Hear what our discerning clients say about their luxury experiences
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="p-8 h-full dark:bg-dark-800">
                  <div className="flex mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 fill-gold-500 text-gold-500 mr-1" />
                    ))}
                  </div>
                  <p className="text-gray-600 dark:text-gray-300 mb-6 italic">"{testimonial.content}"</p>
                  <div className="flex items-center">
                    <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700 mr-4"></div>
                    <div>
                      <div className="font-semibold dark:text-white">{testimonial.name}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">{testimonial.role}</div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>





      {/* Newsletter Section */}
      <section className="py-20 bg-gradient-to-br from-teal-700 to-teal-500 text-white">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Sparkles className="h-12 w-12 mx-auto mb-6 text-gold-500" />
            <h2 className="text-4xl md:text-5xl font-playfair font-bold mb-6">Stay in the Loop</h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Get exclusive access to new luxury properties, vehicles, and special offers
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
              <Input
                placeholder="Enter your email"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/60 h-12"
              />
              <Button className="bg-white text-teal-700 hover:bg-white/90 h-12 px-8">
                Subscribe
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}

export default Home