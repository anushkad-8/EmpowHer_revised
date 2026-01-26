import { useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Baby, MapPin, Users, TrendingUp } from 'lucide-react';
import Navbar from '../components/common/Navbar';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const features = [
    {
      title: 'Childcare Support',
      description: 'Find trusted, verified childcare providers with AI-powered matching',
      icon: Baby,
      color: 'bg-pink-100 text-pink-600',
      action: () => navigate('/childcare'),
      stats: 'Smart Matching Available'
    },
    {
      title: 'Nearby Providers',
      description: 'Discover childcare options near your workplace or home',
      icon: MapPin,
      color: 'bg-blue-100 text-blue-600',
      action: () => navigate('/childcare?view=map'),
      stats: 'Location-Based Search'
    },
    {
      title: 'Community Support',
      description: 'Connect with other parents and share childcare resources',
      icon: Users,
      color: 'bg-green-100 text-green-600',
      action: () => navigate('/childcare?tab=community'),
      stats: 'Coming Soon'
    },
    {
      title: 'Trust Scores',
      description: 'AI-powered trust scoring for peace of mind',
      icon: TrendingUp,
      color: 'bg-purple-100 text-purple-600',
      action: () => navigate('/childcare?tab=verified'),
      stats: 'Verified Providers'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.name}! 👋
          </h1>
          <p className="text-gray-600">
            Your personalized dashboard for finding trusted childcare support
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Organization</p>
                <p className="text-xl font-semibold text-gray-900">{user?.organization}</p>
              </div>
              <div className="h-12 w-12 bg-primary-100 rounded-full flex items-center justify-center">
                <Users className="h-6 w-6 text-primary-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Children</p>
                <p className="text-xl font-semibold text-gray-900">
                  {user?.profile?.numberOfChildren || 0}
                </p>
              </div>
              <div className="h-12 w-12 bg-pink-100 rounded-full flex items-center justify-center">
                <Baby className="h-6 w-6 text-pink-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Location</p>
                <p className="text-xl font-semibold text-gray-900">
                  {user?.location?.address?.split(',')[0] || 'Not set'}
                </p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                <MapPin className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Available Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="card hover:shadow-lg transition-shadow cursor-pointer"
                onClick={feature.action}
              >
                <div className="flex items-start space-x-4">
                  <div className={`p-3 rounded-lg ${feature.color}`}>
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-3">
                      {feature.description}
                    </p>
                    <span className="inline-block px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                      {feature.stats}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="card bg-gradient-to-r from-primary-600 to-pink-600 text-white">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-4 md:mb-0">
              <h3 className="text-2xl font-bold mb-2">Ready to find childcare support?</h3>
              <p className="text-primary-100">
                Get AI-powered recommendations tailored to your needs
              </p>
            </div>
            <button
              onClick={() => navigate('/childcare')}
              className="bg-white text-primary-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Get Started
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;