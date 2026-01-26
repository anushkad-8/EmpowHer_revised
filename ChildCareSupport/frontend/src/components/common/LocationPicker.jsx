import { useState, useEffect } from 'react';
import { MapPin, Loader, Navigation } from 'lucide-react';

const LocationPicker = ({ value, onChange }) => {
  const [address, setAddress] = useState(value?.address || '');
  const [coordinates, setCoordinates] = useState(value?.coordinates || [73.8567, 18.5204]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (value?.address) setAddress(value.address);
    if (value?.coordinates) setCoordinates(value.coordinates);
  }, [value]);

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }

    setLoading(true);
    setError('');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        
        setCoordinates([lng, lat]);
        
        // Reverse geocoding to get address
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
          );
          const data = await response.json();
          const displayName = data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
          setAddress(displayName);
          
          onChange({
            type: 'Point',
            coordinates: [lng, lat],
            address: displayName
          });
        } catch (err) {
          console.error('Reverse geocoding error:', err);
          setAddress(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
          onChange({
            type: 'Point',
            coordinates: [lng, lat],
            address: `${lat.toFixed(4)}, ${lng.toFixed(4)}`
          });
        }
        
        setLoading(false);
      },
      (err) => {
        setError('Unable to retrieve your location. Please enter manually.');
        setLoading(false);
        console.error('Geolocation error:', err);
      }
    );
  };

  const handleAddressChange = async (e) => {
    const newAddress = e.target.value;
    setAddress(newAddress);
    
    // Debounced geocoding - only update coordinates when user stops typing
    // For now, just update the address
    onChange({
      type: 'Point',
      coordinates: coordinates,
      address: newAddress
    });
  };

  const searchLocation = async () => {
    if (!address.trim()) return;

    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`
      );
      const data = await response.json();

      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        
        setCoordinates([lng, lat]);
        setAddress(data[0].display_name);
        
        onChange({
          type: 'Point',
          coordinates: [lng, lat],
          address: data[0].display_name
        });
      } else {
        setError('Location not found. Please try a different search.');
      }
    } catch (err) {
      console.error('Geocoding error:', err);
      setError('Failed to search location. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      searchLocation();
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            value={address}
            onChange={handleAddressChange}
            onKeyPress={handleKeyPress}
            className="input pl-10"
            placeholder="Enter your address or city"
          />
        </div>
        <button
          type="button"
          onClick={searchLocation}
          disabled={loading || !address.trim()}
          className="btn btn-secondary"
        >
          {loading ? <Loader className="h-5 w-5 animate-spin" /> : 'Search'}
        </button>
      </div>

      <button
        type="button"
        onClick={getCurrentLocation}
        disabled={loading}
        className="w-full flex items-center justify-center space-x-2 px-4 py-2 border-2 border-primary-300 text-primary-700 rounded-lg hover:bg-primary-50 transition-colors"
      >
        {loading ? (
          <>
            <Loader className="h-5 w-5 animate-spin" />
            <span>Getting location...</span>
          </>
        ) : (
          <>
            <Navigation className="h-5 w-5" />
            <span>Use Current Location</span>
          </>
        )}
      </button>

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      {coordinates && (
        <p className="text-xs text-gray-600">
          Coordinates: {coordinates[1].toFixed(4)}, {coordinates[0].toFixed(4)}
        </p>
      )}
    </div>
  );
};

export default LocationPicker;