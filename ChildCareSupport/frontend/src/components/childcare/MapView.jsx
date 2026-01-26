import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import { useContext } from 'react';
import { ChildcareContext } from '../../context/ChildcareContext';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const MapView = ({ providers, userLocation }) => {
  const { setSelectedProvider } = useContext(ChildcareContext);

  // Default to Pune if no user location
  const center = userLocation?.coordinates 
    ? [userLocation.coordinates[1], userLocation.coordinates[0]]
    : [18.5204, 73.8567]; // Pune coordinates

  const createCustomIcon = (trustScore) => {
    const color = trustScore >= 85 ? '#10b981' : trustScore >= 70 ? '#3b82f6' : '#eab308';
    
    return L.divIcon({
      className: 'custom-marker',
      html: `
        <div style="
          background-color: ${color};
          width: 30px;
          height: 30px;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: bold;
          font-size: 12px;
        ">
          ${Math.round(trustScore)}
        </div>
      `,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      popupAnchor: [0, -15]
    });
  };

  const userIcon = L.divIcon({
    className: 'user-marker',
    html: `
      <div style="
        background-color: #d946ef;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        border: 4px solid white;
        box-shadow: 0 2px 12px rgba(217, 70, 239, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
      ">
        YOU
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 20]
  });

  return (
    <div className="card p-0 overflow-hidden" style={{ height: '600px' }}>
      <MapContainer
        center={center}
        zoom={12}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* User Location */}
        {userLocation?.coordinates && (
          <>
            <Marker 
              position={[userLocation.coordinates[1], userLocation.coordinates[0]]}
              icon={userIcon}
            >
              <Popup>
                <div className="text-center">
                  <p className="font-semibold">Your Location</p>
                  <p className="text-sm text-gray-600">{userLocation.address}</p>
                </div>
              </Popup>
            </Marker>
            <Circle
              center={[userLocation.coordinates[1], userLocation.coordinates[0]]}
              radius={10000} // 10km radius
              pathOptions={{
                color: '#d946ef',
                fillColor: '#d946ef',
                fillOpacity: 0.1
              }}
            />
          </>
        )}

        {/* Provider Markers */}
        {providers.map((provider) => (
          <Marker
            key={provider._id}
            position={[provider.location.coordinates[1], provider.location.coordinates[0]]}
            icon={createCustomIcon(provider.trustScore.overall)}
            eventHandlers={{
              click: () => setSelectedProvider(provider)
            }}
          >
            <Popup>
              <div className="min-w-[200px]">
                <h3 className="font-semibold text-gray-900 mb-1">{provider.name}</h3>
                <p className="text-xs text-gray-600 mb-2">{provider.type}</p>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-600">Trust Score:</span>
                  <span className="font-semibold text-primary-600">
                    {provider.trustScore.overall}/100
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm mb-3">
                  <span className="text-gray-600">Rating:</span>
                  <span className="font-semibold">
                    ⭐ {provider.ratings.average.toFixed(1)}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedProvider(provider)}
                  className="w-full bg-primary-600 text-white text-sm py-1 px-3 rounded hover:bg-primary-700"
                >
                  View Details
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;