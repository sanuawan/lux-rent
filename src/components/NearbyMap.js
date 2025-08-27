import React, { useEffect, useState } from "react";

export default function NearbyMap({ latitude, longitude, dealers }) {
  const [map, setMap] = useState(null);

  useEffect(() => {
    if (!window.google) return;

    const center = { lat: latitude, lng: longitude };
    const mapInstance = new window.google.maps.Map(
      document.getElementById("map"),
      { center, zoom: 13 }
    );

    // User location marker
    new window.google.maps.Marker({
      position: center,
      map: mapInstance,
      title: "You are here",
      icon: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png",
    });

    // Dealer markers
    dealers.forEach((dealer) => {
      new window.google.maps.Marker({
        position: { lat: dealer.lat, lng: dealer.lng },
        map: mapInstance,
        title: dealer.name,
        icon: "http://maps.google.com/mapfiles/ms/icons/red-dot.png",
      });
    });

    setMap(mapInstance);
  }, [latitude, longitude, dealers]);

  return <div id="map" className="w-full h-96 rounded" />;
}
