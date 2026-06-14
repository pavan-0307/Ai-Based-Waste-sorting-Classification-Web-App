import React, { useState, useCallback, useEffect } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';
import { MapPin, Clock, Star, Filter, Search, Navigation, AlertTriangle } from 'lucide-react';

interface DisposalCenter {
  id: string;
  name: string;
  address: string;
  phone: string;
  rating: number;
  distance: string;
  hours: string;
  acceptedMaterials: string[];
  specialServices: string[];
  coordinates: { lat: number; lng: number };
}

const containerStyle = {
  width: '100%',
  height: '100%',
  borderRadius: '0.75rem'
};

const defaultCenter = {
  lat: 40.7128,
  lng: -74.0060
};

const libraries: ("places")[] = ["places"];

const Maps: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [selectedCenter, setSelectedCenter] = useState<DisposalCenter | null>(null);
  const [centers, setCenters] = useState<DisposalCenter[]>([]);
  const [userLocation, setUserLocation] = useState(defaultCenter);
  const [map, setMap] = useState<google.maps.Map | null>(null);

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: "AIzaSyCagKsi6sVeOoxN3STXteqkTAm-SHyBrUY",
    libraries: libraries
  });

  const onLoad = useCallback(function callback(map: google.maps.Map) {
    setMap(map);
  }, []);

  const onUnmount = useCallback(function callback(_map: google.maps.Map) {
    setMap(null);
  }, []);

  // Get User Location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        () => {
          console.log("Geolocation permission denied or error.");
        }
      );
    }
  }, []);

  // Fetch Places
  useEffect(() => {
    if (isLoaded && map) {
      const service = new google.maps.places.PlacesService(map);
      const request = {
        location: userLocation,
        radius: 30000, // 30km radius
        keyword: 'recycling'
      };

      service.nearbySearch(request, (results, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && results) {
          const mappedCenters: DisposalCenter[] = results.map((place) => ({
            id: place.place_id || Math.random().toString(),
            name: place.name || 'Unknown Center',
            address: place.vicinity || 'Address not available',
            phone: 'Contact info unavailable', // Places API Basic doesn't always return phone in nearbySearch
            rating: place.rating || 0,
            distance: 'Nearby', // Calculation requires Distance Matrix API
            hours: place.opening_hours?.isOpen() ? 'Open Now' : 'Closed',
            acceptedMaterials: ['General Recycling'], // Placeholder as API doesn't give specific materials easily
            specialServices: [],
            coordinates: {
              lat: place.geometry?.location?.lat() || 0,
              lng: place.geometry?.location?.lng() || 0
            }
          }));
          setCenters(mappedCenters);
        } else {
          console.error("Places API Search failed:", status);
          if (status === google.maps.places.PlacesServiceStatus.ZERO_RESULTS) {
            // Don't alert for zero results, just let the UI show "Found 0 centers"
          } else {
            alert(`Places API Error: ${status}. Check console for details.`);
          }
        }
      });
    }
  }, [isLoaded, map, userLocation]);


  const handleSearch = () => {
    if (!searchQuery.trim() || !map) return;

    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ address: searchQuery }, (results, status) => {
      if (status === google.maps.GeocoderStatus.OK && results && results[0]) {
        const location = results[0].geometry.location;
        const newPos = { lat: location.lat(), lng: location.lng() };
        setUserLocation(newPos);
        map.panTo(newPos);
        map.setZoom(14);
      } else {
        alert('Location not found. Please try a different search term.');
      }
    });
  };

  const handleUseMyLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newPos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(newPos);
          map?.panTo(newPos);
          map?.setZoom(14);
        },
        (error) => {
          alert(`Error: ${error.message}`);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      alert("Error: Your browser doesn't support geolocation.");
    }
  };

  const filters = [
    { id: 'all', label: 'All Centers', count: centers.length },
    { id: 'recycling', label: 'Recycling', count: centers.length }, // Simplified for real-time demo
  ];

  const filteredCenters = centers.filter(_center => {
    // Since we are searching by location now, we might not want to filter by name strictly unless the user wants to filter the *results*
    // For now, let's keep the name filter but it applies to the *fetched* results.
    // If the user searched for a city, searchQuery is the city name.
    // We should probably clear searchQuery or have a separate state for "location search" vs "filter search".
    // For simplicity in this iteration, let's assume searchQuery is for location if they press Enter, 
    // but we still use it for filtering if they just type. 
    // Actually, if they search for a city, we don't want to filter the results by the city name because the results might not have the city name in the exact format.
    // Let's relax the filter: if the search query was used for geocoding (we can't easily know this without more state), 
    // maybe we should just return all centers if we just moved location.
    // A better UX: The input is for "Search location". 
    return true;
  });

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Disposal & Recycling Centers
          </h1>
          <p className="text-lg text-gray-600">
            Find nearby facilities to properly dispose of your waste items
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search Bar */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  placeholder="Search by city or location (Press Enter)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleSearch();
                    }
                  }}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5 text-gray-500" />
              <div className="flex flex-wrap gap-2">
                {filters.map((filter) => (
                  <button
                    key={filter.id}
                    onClick={() => setSelectedFilter(filter.id)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedFilter === filter.id
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                  >
                    {filter.label} ({filter.count})
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Centers List */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                Found {filteredCenters.length} centers
              </h2>
              <button
                onClick={handleUseMyLocation}
                className="flex items-center text-emerald-600 hover:text-emerald-700 font-medium"
              >
                <Navigation className="h-4 w-4 mr-1" />
                Use My Location
              </button>
            </div>

            {filteredCenters.length === 0 ? (
              <div className="bg-white rounded-xl shadow-lg p-6 text-center text-gray-500">
                No centers found. Please ensure your Google Maps API Key is valid and has "Places API" enabled.
              </div>
            ) : (
              filteredCenters.map((center) => (
                <div
                  key={center.id}
                  className={`bg-white rounded-xl shadow-lg p-6 cursor-pointer transition-all hover:shadow-xl ${selectedCenter?.id === center.id ? 'ring-2 ring-emerald-500' : ''
                    }`}
                  onClick={() => {
                    setSelectedCenter(center);
                    map?.panTo(center.coordinates);
                    map?.setZoom(15);
                  }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {center.name}
                      </h3>
                      <div className="flex items-center text-gray-600 text-sm">
                        <MapPin className="h-4 w-4 mr-1" />
                        {center.address}
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="ml-1 text-sm font-medium text-gray-700">
                        {center.rating}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center text-sm text-gray-600 mb-4">
                    <Clock className="h-4 w-4 mr-1" />
                    {center.hours}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Google Map */}
          <div className="lg:sticky lg:top-24 lg:h-fit">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden h-96">
              {isLoaded ? (
                <GoogleMap
                  mapContainerStyle={containerStyle}
                  center={userLocation}
                  zoom={12}
                  onLoad={onLoad}
                  onUnmount={onUnmount}
                >
                  {filteredCenters.map((center) => (
                    <Marker
                      key={center.id}
                      position={center.coordinates}
                      onClick={() => setSelectedCenter(center)}
                    />
                  ))}

                  {selectedCenter && (
                    <InfoWindow
                      position={selectedCenter.coordinates}
                      onCloseClick={() => setSelectedCenter(null)}
                    >
                      <div className="p-2">
                        <h3 className="font-semibold">{selectedCenter.name}</h3>
                        <p className="text-sm">{selectedCenter.address}</p>
                        <div className="flex space-x-3 mt-2">
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${selectedCenter.coordinates.lat},${selectedCenter.coordinates.lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded-lg text-sm font-medium text-center transition-colors"
                          >
                            Get Directions
                          </a>
                        </div>
                      </div>
                    </InfoWindow>
                  )}
                </GoogleMap>
              ) : (
                <div className="h-full flex flex-col items-center justify-center bg-gray-100 p-8 text-center">
                  <AlertTriangle className="h-12 w-12 text-yellow-500 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Map Unavailable
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Please configure your Google Maps API key in the code to view the interactive map.
                  </p>
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm text-yellow-800">
                    Open <code>src/pages/Maps.tsx</code> and replace <code>YOUR_GOOGLE_MAPS_API_KEY</code> with your actual key.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Debug Info */}
      <div className="mt-8 p-4 bg-gray-100 rounded-lg text-xs font-mono text-gray-600">
        <p><strong>Debug Info:</strong></p>
        <p>Current Location: {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}</p>
        <p>Centers Found: {centers.length}</p>
        <p>API Loaded: {isLoaded ? 'Yes' : 'No'}</p>
      </div>
    </div>

  );
};

export default Maps;