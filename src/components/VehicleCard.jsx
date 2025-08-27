    const VehicleCard = ({ vehicle }) => {
  return (
    <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-lg overflow-hidden hover:scale-105 transition-transform duration-300">
      <div className="relative h-64">
        <img
          src={vehicle.image}
          alt={vehicle.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-4 left-4 bg-black/60 text-white px-3 py-1 rounded-full">
          {vehicle.category}
        </div>
        <div className="absolute top-4 right-4 bg-[#027A73] text-white px-3 py-1 rounded-full">
          ${vehicle.price}/day
        </div>
      </div>
      <div className="p-6">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          {vehicle.name}
        </h3>
        <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">
          {vehicle.description}
        </p>
        <button className="w-full bg-[#027A73] text-white py-2 rounded-lg hover:bg-[#015e51] transition-colors">
          Rent Now
        </button>
      </div>
    </div>
  )
}

export default VehicleCard
