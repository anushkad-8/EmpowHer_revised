import ProviderCard from './ProviderCard';

const ProviderList = ({ providers }) => {
  console.log('ProviderList received:', providers);
  console.log('Type:', typeof providers);
  console.log('Is array:', Array.isArray(providers));
  console.log('Length:', providers?.length);

  // Safety checks
  if (!providers) {
    console.log('⚠️ Providers is null/undefined');
    return (
      <div className="card text-center py-12">
        <p className="text-gray-600">Loading providers...</p>
      </div>
    );
  }

  if (!Array.isArray(providers)) {
    console.error('❌ Providers is not an array:', providers);
    return (
      <div className="card text-center py-12">
        <p className="text-red-600">Error: Invalid data format</p>
      </div>
    );
  }

  if (providers.length === 0) {
    console.log('⚠️ Providers array is empty');
    return (
      <div className="card text-center py-12">
        <p className="text-gray-600">No providers found matching your criteria.</p>
        <p className="text-sm text-gray-500 mt-2">Try adjusting your filters</p>
      </div>
    );
  }

  // Filter out any undefined/null items
  const validProviders = providers.filter(p => p && p._id);
  
  if (validProviders.length === 0) {
    console.error('❌ All providers are invalid:', providers);
    return (
      <div className="card text-center py-12">
        <p className="text-red-600">Error: Invalid provider data</p>
      </div>
    );
  }

  console.log(`✅ Rendering ${validProviders.length} valid providers`);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {validProviders.map((provider) => (
        <ProviderCard key={provider._id} provider={provider} />
      ))}
    </div>
  );
};

export default ProviderList;