import { useContext } from 'react';
import { ChildcareContext } from '../../context/ChildcareContext';
import { MapPin, Star, Shield, Clock, DollarSign } from 'lucide-react';
import TrustScore from './TrustScore';

const ProviderCard = ({ provider, matchScore }) => {
  const { setSelectedProvider } = useContext(ChildcareContext);

  const getTypeColor = (type) => {
    const colors = {
      daycare: 'bg-blue-100 text-blue-800',
      nanny: 'bg-pink-100 text-pink-800',
      babysitter: 'bg-purple-100 text-purple-800',
      'after-school': 'bg-green-100 text-green-800',
      'shared-care': 'bg-orange-100 text-orange-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div
      onClick={() => setSelectedProvider(provider)}
      className="card hover:shadow-xl transition-all cursor-pointer border border-transparent hover:border-primary-300"
    >
      {/* Match Score */}
      {matchScore !== undefined && (
        <div className="mb-3">
          <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
            {matchScore}% Match
          </span>
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            {provider.name}
          </h3>
          <span
            className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(
              provider.type
            )}`}
          >
            {provider.type.replace('-', ' ').toUpperCase()}
          </span>
        </div>
        {provider.verification?.isVerified && (
          <Shield className="h-6 w-6 text-green-500" />
        )}
      </div>

      {/* Trust Score */}
      <div className="mb-4">
        <TrustScore score={provider.trustScore.overall} compact />
      </div>

      {/* Location */}
      <div className="flex items-start space-x-2 text-sm text-gray-600 mb-3">
        <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
        <span className="line-clamp-2">{provider.location.address}</span>
      </div>

      {/* Rating */}
      <div className="flex items-center space-x-2 mb-3">
        <div className="flex items-center space-x-1">
          <Star className="h-4 w-4 text-yellow-400 fill-current" />
          <span className="text-sm font-medium text-gray-900">
            {provider.ratings.average.toFixed(1)}
          </span>
        </div>
        <span className="text-sm text-gray-500">
          ({provider.ratings.count} reviews)
        </span>
      </div>

      {/* Details */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600 flex items-center space-x-1">
            <Clock className="h-4 w-4" />
            <span>Age Range</span>
          </span>
          <span className="font-medium text-gray-900">
            {provider.details.ageRange.min}-{provider.details.ageRange.max} years
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600 flex items-center space-x-1">
            <DollarSign className="h-4 w-4" />
            <span>Price Range</span>
          </span>
          <span className="font-medium text-gray-900">
            ₹{provider.details.priceRange.min}-{provider.details.priceRange.max}
          </span>
        </div>
      </div>

      {/* Specializations */}
      {provider.details.specializations?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {provider.details.specializations.slice(0, 3).map((spec, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
            >
              {spec}
            </span>
          ))}
        </div>
      )}

      {/* CTA */}
      <button className="w-full mt-4 bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 transition-colors font-medium">
        View Details
      </button>
    </div>
  );
};

export default ProviderCard;
