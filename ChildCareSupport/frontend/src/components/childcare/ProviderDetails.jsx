import { useState, useContext } from 'react';
import {
  X,
  MapPin,
  Star,
  Shield,
  Clock,
  DollarSign,
  Phone,
  Mail,
  Award,
} from 'lucide-react';
import { ChildcareContext } from '../../context/ChildcareContext';
import TrustScore from './TrustScore';
import toast from 'react-hot-toast';
import LoadingSpinner from '../common/LoadingSpinner';

const ProviderDetails = ({ provider, onClose }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);

  const { addReview } = useContext(ChildcareContext);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await addReview(provider._id, reviewData);
      toast.success('Review submitted successfully!');
      setShowReviewForm(false);
      setReviewData({ rating: 5, comment: '' });
      onClose();
    } catch {
      toast.error('Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">

        {/* HEADER */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between">
          <div>
            <h2 className="text-2xl font-bold">{provider.name}</h2>
            <div className="flex gap-4 text-sm text-gray-600">
              <span className="capitalize">
                {provider.type.replace('-', ' ')}
              </span>
              {provider.verification?.isVerified && (
                <span className="flex items-center gap-1 text-green-600">
                  <Shield size={16} />
                  Verified
                </span>
              )}
            </div>
          </div>

          <button onClick={onClose}>
            <X />
          </button>
        </div>

        {/* TABS */}
        <div className="border-b px-6">
          <div className="flex gap-6">
            {['overview', 'reviews', 'contact'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-3 border-b-2 ${
                  activeTab === tab
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-600'
                }`}
              >
                {tab[0].toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* CONTENT */}
        <div className="p-6">

          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">

              <TrustScore score={provider.trustScore.overall} />

              {/* STATS */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Stat icon={<Star />} label="Reviews" value={provider.ratings.average.toFixed(1)} />
                <Stat icon={<Clock />} label="Age Range" value={`${provider.details.ageRange.min}-${provider.details.ageRange.max}`} />
                <Stat icon={<DollarSign />} label="Price" value={`₹${provider.details.priceRange.min}-${provider.details.priceRange.max}`} />
                <Stat icon={<Award />} label="Experience" value={`${provider.experience?.years || 0} yrs`} />
              </div>

              {/* SPECIALIZATIONS */}
              {provider.details.specializations?.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2">Specializations</h3>
                  <div className="flex flex-wrap gap-2">
                    {provider.details.specializations.map((spec, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="space-y-6">

              <button
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="btn btn-primary"
              >
                Write Review
              </button>

              {showReviewForm && (
                <form onSubmit={handleSubmitReview} className="card">
                  <textarea
                    className="input"
                    rows="4"
                    required
                    value={reviewData.comment}
                    onChange={(e) =>
                      setReviewData({ ...reviewData, comment: e.target.value })
                    }
                  />
                  <button className="btn btn-primary mt-3">
                    {submitting ? <LoadingSpinner size="sm" /> : 'Submit'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* CONTACT */}
          {activeTab === 'contact' && (
            <div className="space-y-4">
              {provider.contact?.phone && (
                <p><Phone size={16} /> {provider.contact.phone}</p>
              )}
              {provider.contact?.email && (
                <p><Mail size={16} /> {provider.contact.email}</p>
              )}
              <p><MapPin size={16} /> {provider.location.address}</p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

/* Small helper component */
const Stat = ({ icon, label, value }) => (
  <div className="text-center p-4 bg-gray-50 rounded">
    <div className="mx-auto mb-2">{icon}</div>
    <div className="font-bold">{value}</div>
    <div className="text-xs text-gray-600">{label}</div>
  </div>
);

export default ProviderDetails;
