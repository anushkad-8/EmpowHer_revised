import { useState, useContext, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChildcareContext } from '../../context/ChildcareContext';
import { AuthContext } from '../../context/AuthContext';
import Navbar from '../common/Navbar';
import ProviderList from './ProviderList';
import MapView from './MapView';
import MatchingForm from './MatchingForm';
import ProviderDetails from './ProviderDetails';
import { Map, List, Search, Sparkles } from 'lucide-react';
import LoadingSpinner from '../common/LoadingSpinner';
import toast, { Toaster } from 'react-hot-toast';

const ChildcareMain = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'list');
  const [showMatchingForm, setShowMatchingForm] = useState(false);
  const [filters, setFilters] = useState({
    type: '',
    minTrustScore: 0,
    maxDistance: 10
  });

  const { user, token } = useContext(AuthContext);
  const { 
    providers, 
    selectedProvider, 
    loading, 
    fetchProviders,
    setSelectedProvider 
  } = useContext(ChildcareContext);

  // Initial load
  useEffect(() => {
    console.log('🔄 Component mounted, user:', user?.name, 'token:', token ? 'yes' : 'no');
    if (user && token) {
      console.log('✅ User and token available, loading providers...');
      loadProviders();
    } else {
      console.log('⏳ Waiting for user/token...');
    }
  }, [user, token]);

  const loadProviders = async () => {
    try {
      console.log('🚀 Loading providers...');
      console.log('User organization:', user?.organization);
      console.log('User location:', user?.location);

      const filterParams = {};

      // Add organization filter - TEMPORARILY COMMENTED FOR TESTING
      // if (user?.organization) {
      //   filterParams.organization = user.organization;
      // }

      // Only add filters if they have values
      if (filters.type) {
        filterParams.type = filters.type;
      }
      
      if (filters.minTrustScore > 0) {
        filterParams.minTrustScore = filters.minTrustScore;
      }

      if (user?.location?.coordinates && filters.maxDistance) {
        filterParams.userLat = user.location.coordinates[1];
        filterParams.userLng = user.location.coordinates[0];
        filterParams.maxDistance = filters.maxDistance;
      }

      console.log('📋 Filter params:', filterParams);
      
      const result = await fetchProviders(filterParams);
      console.log('📊 Result:', result?.length || 0, 'providers');
      
      if (!result || result.length === 0) {
        toast('No providers found. Database might be empty.', { icon: '⚠️' });
      } else {
        toast.success(`Loaded ${result.length} providers`);
      }
    } catch (error) {
      console.error('❌ Load providers error:', error);
      toast.error('Failed to load providers');
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const handleFilterChange = (key, value) => {
    console.log(`Filter changed: ${key} = ${value}`);
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleApplyFilters = () => {
    console.log('🔍 Applying filters:', filters);
    loadProviders();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Toaster position="top-right" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Childcare Support Intelligence
          </h1>
          <p className="text-gray-600">
            AI-powered matching to find trusted, verified childcare providers
          </p>
          {providers.length > 0 && (
            <p className="text-sm text-primary-600 mt-1">
              {providers.length} provider{providers.length !== 1 ? 's' : ''} available
            </p>
          )}
        </div>

        {/* Debug Info */}
        <div className="card mb-6 bg-blue-50 border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-2">Debug Info:</h3>
          <div className="text-sm text-blue-800 space-y-1">
            <p>• User: {user?.name || 'Not loaded'}</p>
            <p>• Organization: {user?.organization || 'Not set'}</p>
            <p>• Token: {token ? '✅ Available' : '❌ Missing'}</p>
            <p>• Providers loaded: {providers.length}</p>
            <p>• Loading: {loading ? 'Yes' : 'No'}</p>
          </div>
          <button 
            onClick={loadProviders}
            className="mt-3 btn btn-primary text-sm"
          >
            🔄 Reload Providers
          </button>
        </div>

        {/* Actions */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
          <div className="flex space-x-2">
            <button
              onClick={() => handleTabChange('list')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'list'
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              <List className="h-5 w-5" />
              <span>List View</span>
            </button>
            <button
              onClick={() => handleTabChange('map')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'map'
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Map className="h-5 w-5" />
              <span>Map View</span>
            </button>
          </div>

          <button
            onClick={() => setShowMatchingForm(true)}
            className="flex items-center space-x-2 bg-gradient-to-r from-primary-600 to-pink-600 text-white px-6 py-2 rounded-lg hover:from-primary-700 hover:to-pink-700 transition-all"
          >
            <Sparkles className="h-5 w-5" />
            <span>Find Smart Match</span>
          </button>
        </div>

        {/* Filters */}
        <div className="card mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Search className="h-5 w-5 text-gray-400" />
              <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
            </div>
            <button
              onClick={() => {
                setFilters({ type: '', minTrustScore: 0, maxDistance: 10 });
                setTimeout(loadProviders, 100);
              }}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              Reset Filters
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Care Type
              </label>
              <select
                value={filters.type}
                onChange={(e) => handleFilterChange('type', e.target.value)}
                className="input"
              >
                <option value="">All Types</option>
                <option value="daycare">Daycare</option>
                <option value="nanny">Nanny</option>
                <option value="babysitter">Babysitter</option>
                <option value="after-school">After School</option>
                <option value="shared-care">Shared Care</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Min Trust Score
              </label>
              <select
                value={filters.minTrustScore}
                onChange={(e) => handleFilterChange('minTrustScore', Number(e.target.value))}
                className="input"
              >
                <option value="0">Any Score</option>
                <option value="50">50+</option>
                <option value="70">70+</option>
                <option value="85">85+</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Distance (km)
              </label>
              <select
                value={filters.maxDistance}
                onChange={(e) => handleFilterChange('maxDistance', Number(e.target.value))}
                className="input"
              >
                <option value="5">5 km</option>
                <option value="10">10 km</option>
                <option value="15">15 km</option>
                <option value="25">25 km</option>
                <option value="50">50 km</option>
                <option value="100">100 km</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleApplyFilters}
            className="mt-4 btn btn-primary w-full sm:w-auto"
          >
            Apply Filters
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <>
            {activeTab === 'list' && (
              <ProviderList providers={providers} />
            )}
            {activeTab === 'map' && (
              <MapView providers={providers} userLocation={user?.location} />
            )}
          </>
        )}

        {/* Matching Form Modal */}
        {showMatchingForm && (
          <MatchingForm onClose={() => setShowMatchingForm(false)} />
        )}

        {/* Provider Details Modal */}
        {selectedProvider && (
          <ProviderDetails
            provider={selectedProvider}
            onClose={() => setSelectedProvider(null)}
          />
        )}
      </div>
    </div>
  );
};

export default ChildcareMain;