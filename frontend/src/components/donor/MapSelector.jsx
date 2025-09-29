import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import { motion } from 'framer-motion';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default markers in React Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom component to handle map clicks
function LocationMarker({ position, setPosition }) {
  const map = useMapEvents({
    click(e) {
      setPosition(e.latlng);
      map.flyTo(e.latlng, map.getZoom());
    },
  });

  return position === null ? null : (
    <Marker position={position}>
      <Popup>
        <div className="text-center p-2">
          <strong className="text-green-600">📍 Pickup Location</strong>
          <br />
          <span className="text-sm text-gray-600">
            Lat: {position.lat.toFixed(4)}, Lng: {position.lng.toFixed(4)}
          </span>
          <div className="mt-2">
            <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
              Selected Location
            </span>
          </div>
        </div>
      </Popup>
    </Marker>
  );
}

/**
 * Premium MapSelector Component
 * 
 * Enhanced interactive map component for selecting pickup location
 * Features:
 * - Elegant glass morphism design
 * - Click to select location with smooth animations
 * - Current location detection
 * - Nearby NGOs display with premium styling
 * - Responsive design matching the form theme
 */

const MapSelector = ({ onLocationSelect, selectedLocation, isActive }) => {
  const [position, setPosition] = useState(selectedLocation || null);
  const [userLocation, setUserLocation] = useState(null);
  const [nearbyNGOs, setNearbyNGOs] = useState([]);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  // Sample NGO data (to be replaced with real data)
  const sampleNGOs = [
    {
      id: 1,
      name: "Hope Foundation",
      lat: 28.6139,
      lng: 77.2090,
      address: "Connaught Place, New Delhi",
      contact: "+91 98765 43210",
      rating: 4.8,
      pickupsToday: 12
    },
    {
      id: 2,
      name: "Food for All NGO",
      lat: 28.6304,
      lng: 77.2177,
      address: "Karol Bagh, New Delhi",
      contact: "+91 98765 43211",
      rating: 4.9,
      pickupsToday: 8
    },
    {
      id: 3,
      name: "Helping Hands",
      lat: 28.5245,
      lng: 77.1855,
      address: "Gurgaon, Haryana",
      contact: "+91 98765 43212",
      rating: 4.7,
      pickupsToday: 15
    }
  ];

  // Get user's current location
  const getCurrentLocation = () => {
    setIsLoadingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const newPosition = { lat: latitude, lng: longitude };
          setUserLocation(newPosition);
          setPosition(newPosition);
          onLocationSelect && onLocationSelect(newPosition);
          setIsLoadingLocation(false);
        },
        (error) => {
          console.error("Error getting location:", error);
          // Default to Delhi, India if location access is denied
          const defaultPosition = { lat: 28.6139, lng: 77.2090 };
          setPosition(defaultPosition);
          onLocationSelect && onLocationSelect(defaultPosition);
          setIsLoadingLocation(false);
        }
      );
    } else {
      setIsLoadingLocation(false);
    }
  };

  // Load nearby NGOs (placeholder function)
  useEffect(() => {
    setNearbyNGOs(sampleNGOs);
  }, []);

  // Update parent component when position changes
  useEffect(() => {
    if (position && onLocationSelect) {
      onLocationSelect(position);
    }
  }, [position, onLocationSelect]);

  // Create custom icon for NGOs
  const ngoIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });

  return (
    <motion.div 
      className="w-full"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Map Controls Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-bold text-gray-700 gradient-text mb-2">
            📍 Select Pickup Location
          </h3>
          <p className="text-sm text-gray-500">
            Click anywhere on the map to set your pickup point
          </p>
        </div>
        <motion.button
          type="button"
          onClick={getCurrentLocation}
          disabled={isLoadingLocation}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-semibold rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 flex items-center space-x-2 shadow-lg hover:shadow-xl"
        >
          {isLoadingLocation ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
              />
              <span>Locating...</span>
            </>
          ) : (
            <>
              <span className="text-lg">📍</span>
              <span>Use My Location</span>
            </>
          )}
        </motion.button>
      </div>

      {/* Map Container */}
      <motion.div 
        className="rounded-2xl overflow-hidden shadow-2xl border-4 border-white/50 relative"
        whileHover={{ scale: 1.01 }}
        transition={{ duration: 0.3 }}
      >
        {/* Map Loading Overlay */}
        <div className="absolute top-4 left-4 z-10">
          <div className="glass-effect bg-white/90 px-3 py-2 rounded-lg text-sm font-medium text-gray-700">
            🗺️ Interactive Map
          </div>
        </div>

        <MapContainer
          center={position || [28.6139, 77.2090]} // Default to Delhi
          zoom={13}
          style={{ height: '450px', width: '100%' }}
          className="rounded-2xl"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {/* Location Marker */}
          <LocationMarker position={position} setPosition={setPosition} />
          
          {/* Nearby NGOs */}
          {nearbyNGOs.map((ngo) => (
            <Marker
              key={ngo.id}
              position={[ngo.lat, ngo.lng]}
              icon={ngoIcon}
            >
              <Popup>
                <div className="p-3 min-w-[200px]">
                  <h4 className="font-bold text-green-700 text-lg mb-2 flex items-center">
                    <span className="mr-2">🏢</span>
                    {ngo.name}
                  </h4>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600 flex items-center">
                      <span className="mr-2">📍</span>
                      {ngo.address}
                    </p>
                    <p className="text-sm text-blue-600 flex items-center">
                      <span className="mr-2">📞</span>
                      {ngo.contact}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <span className="mr-1">⭐</span>
                        <span className="text-sm font-semibold text-yellow-600">{ngo.rating}</span>
                      </div>
                      <div className="text-xs text-green-600 font-medium">
                        {ngo.pickupsToday} pickups today
                      </div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <span className="inline-block bg-green-100 text-green-800 text-xs px-3 py-1 rounded-full font-medium">
                      🤝 Trusted Partner
                    </span>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </motion.div>

      {/* Location Info */}
      {position && (
        <motion.div 
          className="mt-6 glass-effect bg-white/80 p-6 rounded-2xl border border-white/30"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <h4 className="font-bold text-gray-700 mb-3 flex items-center">
            <span className="mr-2 text-xl">✅</span>
            Selected Location
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                <strong>Coordinates:</strong>
              </p>
              <p className="text-lg font-mono text-green-600">
                {position.lat.toFixed(4)}, {position.lng.toFixed(4)}
              </p>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse mr-2"></div>
              <span className="text-sm text-gray-600">
                Location confirmed for pickup
              </span>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-3 flex items-center">
            <span className="mr-2">💡</span>
            Tip: Click anywhere on the map to change the pickup location
          </p>
        </motion.div>
      )}

      {/* Nearby NGOs Info */}
      <motion.div 
        className="mt-6 glass-effect bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-2xl border border-green-200/50"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <h4 className="font-bold text-green-700 mb-4 flex items-center">
          <span className="mr-2 text-xl">🏢</span>
          Nearby NGO Partners
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {nearbyNGOs.slice(0, 2).map((ngo, index) => (
            <motion.div 
              key={ngo.id}
              className="bg-white/80 p-4 rounded-xl border border-white/50 hover:shadow-lg transition-all duration-300"
              whileHover={{ scale: 1.02, y: -2 }}
            >
              <div className="flex items-center justify-between mb-2">
                <h5 className="font-semibold text-gray-800">{ngo.name}</h5>
                <div className="flex items-center">
                  <span className="text-yellow-500 mr-1">⭐</span>
                  <span className="text-sm font-bold text-gray-700">{ngo.rating}</span>
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-2">{ngo.address}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                  Active Today
                </span>
                <span className="text-xs text-green-600 font-semibold">
                  {ngo.pickupsToday} pickups
                </span>
              </div>
            </motion.div>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-4 text-center flex items-center justify-center">
          <span className="mr-2">🌟</span>
          Green markers on the map show our trusted NGO partner locations
        </p>
      </motion.div>
    </motion.div>
  );
};

export default MapSelector;