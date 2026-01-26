import { useState, useContext } from 'react';
import { X, Sparkles, AlertCircle } from 'lucide-react';
import { ChildcareContext } from '../../context/ChildcareContext';
import { AuthContext } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const MatchingForm = ({ onClose }) => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { createRequest, fetchMatches } = useContext(ChildcareContext);
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    childDetails: {
      age: '',
      specialNeeds: '',
      medicalConditions: '',
      allergies: ''
    },
    preferences: {
      type: [],
      caregiverGender: '',
      languages: [],
      location: {
        maxDistance: 10,
        preferredAreas: []
      },
      schedule: {
        days: [],
        hours: {
          start: '08:00',
          end: '18:00'
        }
      },
      budget: {
        min: 5000,
        max: 20000
      }
    },
    urgency: 'flexible'
  });

  const handleInputChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleNestedInputChange = (section, subsection, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [subsection]: {
          ...prev[section][subsection],
          [field]: value
        }
      }
    }));
  };

  const handleArrayToggle = (section, field, value) => {
    setFormData(prev => {
      const currentArray = prev[section][field] || [];
      const newArray = currentArray.includes(value)
        ? currentArray.filter(item => item !== value)
        : [...currentArray, value];
      
      return {
        ...prev,
        [section]: {
          ...prev[section],
          [field]: newArray
        }
      };
    });
  };

  // Fixed function for nested array toggle (for schedule.days)
  const handleNestedArrayToggle = (section, subsection, field, value) => {
    setFormData(prev => {
      const currentArray = prev[section]?.[subsection]?.[field] || [];
      const newArray = currentArray.includes(value)
        ? currentArray.filter(item => item !== value)
        : [...currentArray, value];
      
      return {
        ...prev,
        [section]: {
          ...prev[section],
          [subsection]: {
            ...prev[section][subsection],
            [field]: newArray
          }
        }
      };
    });
  };

  // const handleSubmit = async () => {
  //   if (!formData.childDetails.age) {
  //     toast.error('Please enter child age');
  //     return;
  //   }

  //   setLoading(true);
  //   try {
  //     const request = await createRequest(formData);
  //     toast.success('Request created! Finding matches...');
      
  //     // Fetch matches
  //     const matchData = await fetchMatches(request._id);
      
  //     toast.success(`Found ${matchData.matches.length} matches!`);
  //     onClose();
      
  //     // Navigate to results page or show results
  //     navigate('/childcare?view=matches');
  //   } catch (error) {
  //     console.error('Submit error:', error);
  //     toast.error('Failed to create request');
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleSubmit = async () => {
  if (!formData.childDetails.age) {
    toast.error('Please enter child age');
    return;
  }

  setLoading(true);
  try {
    console.log('Submitting request with data:', formData);
    
    const request = await createRequest(formData);
    console.log('Request created:', request);
    
    toast.success('Request created! Finding matches...');
    
    // Fetch matches
    try {
      const matchData = await fetchMatches(request._id);
      console.log('Matches found:', matchData);
      
      if (matchData.matches && matchData.matches.length > 0) {
        toast.success(`Found ${matchData.matches.length} matches!`);
      } else {
        toast.success('Request created! Check back later for matches.');
      }
    } catch (matchError) {
      console.error('Match error:', matchError);
      toast.success('Request created! Matches will be generated shortly.');
    }
    
    onClose();
    
    // Reload the provider list
    window.location.reload();
  } catch (error) {
    console.error('Submit error:', error);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to create request';
    toast.error(errorMessage);
  } finally {
    setLoading(false);
  }
};

  const renderStep1 = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">Child Information</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Child's Age (years) *
        </label>
        <input
          type="number"
          value={formData.childDetails.age}
          onChange={(e) => handleInputChange('childDetails', 'age', Number(e.target.value))}
          className="input"
          placeholder="e.g., 3"
          min="0"
          max="18"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Special Needs (if any)
        </label>
        <textarea
          value={formData.childDetails.specialNeeds}
          onChange={(e) => handleInputChange('childDetails', 'specialNeeds', e.target.value)}
          className="input"
          rows="2"
          placeholder="Describe any special needs or requirements"
        ></textarea>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Medical Conditions
        </label>
        <textarea
          value={formData.childDetails.medicalConditions}
          onChange={(e) => handleInputChange('childDetails', 'medicalConditions', e.target.value)}
          className="input"
          rows="2"
          placeholder="Any medical conditions to be aware of"
        ></textarea>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Allergies
        </label>
        <input
          type="text"
          value={formData.childDetails.allergies}
          onChange={(e) => handleInputChange('childDetails', 'allergies', e.target.value)}
          className="input"
          placeholder="List any allergies"
        />
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">Care Preferences</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Type of Care Needed
        </label>
        <div className="grid grid-cols-2 gap-2">
          {['daycare', 'nanny', 'babysitter', 'after-school', 'shared-care'].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => handleArrayToggle('preferences', 'type', type)}
              className={`py-2 px-4 rounded-lg border-2 transition-all ${
                formData.preferences.type.includes(type)
                  ? 'border-primary-600 bg-primary-50 text-primary-700'
                  : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
              }`}
            >
              {type.replace('-', ' ').charAt(0).toUpperCase() + type.replace('-', ' ').slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Caregiver Gender Preference
        </label>
        <select
          value={formData.preferences.caregiverGender}
          onChange={(e) => handleInputChange('preferences', 'caregiverGender', e.target.value)}
          className="input"
        >
          <option value="">No Preference</option>
          <option value="female">Female</option>
          <option value="male">Male</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Preferred Languages
        </label>
        <div className="grid grid-cols-3 gap-2">
          {['English', 'Hindi', 'Marathi'].map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => handleArrayToggle('preferences', 'languages', lang)}
              className={`py-2 px-4 rounded-lg border-2 transition-all ${
                formData.preferences.languages.includes(lang)
                  ? 'border-primary-600 bg-primary-50 text-primary-700'
                  : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Maximum Distance (km)
        </label>
        <input
          type="range"
          min="1"
          max="25"
          value={formData.preferences.location.maxDistance}
          onChange={(e) => handleNestedInputChange('preferences', 'location', 'maxDistance', Number(e.target.value))}
          className="w-full"
        />
        <div className="flex justify-between text-sm text-gray-600 mt-1">
          <span>1 km</span>
          <span className="font-semibold text-primary-600">
            {formData.preferences.location.maxDistance} km
          </span>
          <span>25 km</span>
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">Schedule & Budget</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Days Needed
        </label>
        <div className="grid grid-cols-4 gap-2">
          {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
            <button
              key={day}
              type="button"
              onClick={() => handleNestedArrayToggle('preferences', 'schedule', 'days', day)}
              className={`py-2 px-2 rounded-lg border-2 text-sm transition-all ${
                formData.preferences.schedule.days.includes(day)
                  ? 'border-primary-600 bg-primary-50 text-primary-700'
                  : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
              }`}
            >
              {day.slice(0, 3)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Start Time
          </label>
          <input
            type="time"
            value={formData.preferences.schedule.hours.start}
            onChange={(e) => {
              setFormData(prev => ({
                ...prev,
                preferences: {
                  ...prev.preferences,
                  schedule: {
                    ...prev.preferences.schedule,
                    hours: {
                      ...prev.preferences.schedule.hours,
                      start: e.target.value
                    }
                  }
                }
              }));
            }}
            className="input"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            End Time
          </label>
          <input
            type="time"
            value={formData.preferences.schedule.hours.end}
            onChange={(e) => {
              setFormData(prev => ({
                ...prev,
                preferences: {
                  ...prev.preferences,
                  schedule: {
                    ...prev.preferences.schedule,
                    hours: {
                      ...prev.preferences.schedule.hours,
                      end: e.target.value
                    }
                  }
                }
              }));
            }}
            className="input"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Budget Range (Monthly)
        </label>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-600 mb-1">Minimum</label>
            <input
              type="number"
              value={formData.preferences.budget.min}
              onChange={(e) => handleNestedInputChange('preferences', 'budget', 'min', Number(e.target.value))}
              className="input"
              placeholder="Min budget"
              step="1000"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">Maximum</label>
            <input
              type="number"
              value={formData.preferences.budget.max}
              onChange={(e) => handleNestedInputChange('preferences', 'budget', 'max', Number(e.target.value))}
              className="input"
              placeholder="Max budget"
              step="1000"
            />
          </div>
        </div>
        <p className="text-sm text-gray-600 mt-2">
          ₹{formData.preferences.budget.min.toLocaleString()} - ₹{formData.preferences.budget.max.toLocaleString()}
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Urgency
        </label>
        <select
          value={formData.urgency}
          onChange={(e) => setFormData({ ...formData, urgency: e.target.value })}
          className="input"
        >
          <option value="immediate">Immediate (within days)</option>
          <option value="within-week">Within a week</option>
          <option value="within-month">Within a month</option>
          <option value="flexible">Flexible</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 bg-gradient-to-r from-primary-600 to-pink-600 rounded-full flex items-center justify-center">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">AI-Powered Matching</h2>
              <p className="text-sm text-gray-600">Step {step} of 3</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="px-6 pt-4">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-primary-600 to-pink-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-start space-x-3">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-blue-900">
              <p className="font-medium mb-1">AI-Powered Recommendations</p>
              <p className="text-blue-700">
                Our AI will analyze your requirements and match you with the best childcare providers based on trust scores, location, availability, and your specific needs.
              </p>
            </div>
          </div>

          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-between">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="btn btn-secondary"
            >
              Previous
            </button>
          ) : (
            <div></div>
          )}
          
          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="btn btn-primary"
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="btn btn-primary flex items-center space-x-2"
            >
              {loading ? (
                <>
                  <LoadingSpinner size="sm" />
                  <span>Finding Matches...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5" />
                  <span>Find Matches</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MatchingForm;