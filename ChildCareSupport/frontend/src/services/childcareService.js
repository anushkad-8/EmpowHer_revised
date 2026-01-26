import api from './api';

export const getProviders = async (token, filters = {}) => {
  try {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
        params.append(key, filters[key]);
      }
    });
    
    console.log('🌐 Making API request to /childcare/providers');
    console.log('Query params:', params.toString());
    
    const response = await api.get(`/childcare/providers?${params.toString()}`);
    
    console.log('📥 API Response:', response.data);
    console.log('Providers in response:', response.data?.providers);
    
    // Ensure we return the correct structure
    if (!response.data || !response.data.providers) {
      console.error('❌ Invalid response structure:', response.data);
      return { success: false, count: 0, providers: [] };
    }
    
    return response.data;
  } catch (error) {
    console.error('❌ Get providers error:', error);
    console.error('Error response:', error.response?.data);
    throw error;
  }
};

export const getProviderById = async (token, id) => {
  try {
    const response = await api.get(`/childcare/providers/${id}`);
    return response.data;
  } catch (error) {
    console.error('Get provider error:', error);
    throw error;
  }
};

export const getProvidersByLocation = async (token, lng, lat, maxDistance = 10) => {
  try {
    const response = await api.get(`/childcare/providers/location?lng=${lng}&lat=${lat}&maxDistance=${maxDistance}`);
    return response.data;
  } catch (error) {
    console.error('Get providers by location error:', error);
    throw error;
  }
};

export const addReview = async (token, providerId, reviewData) => {
  try {
    const response = await api.post(`/childcare/providers/${providerId}/review`, reviewData);
    return response.data;
  } catch (error) {
    console.error('Add review error:', error);
    throw error;
  }
};

export const createRequest = async (token, requestData) => {
  try {
    console.log('Creating request with:', requestData);
    const response = await api.post('/matching/requests', requestData);
    console.log('Create request response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Create request service error:', error.response?.data || error);
    throw error;
  }
};

export const getUserRequests = async (token) => {
  try {
    const response = await api.get('/matching/requests');
    return response.data;
  } catch (error) {
    console.error('Get user requests error:', error);
    throw error;
  }
};

export const getMatches = async (token, requestId) => {
  try {
    const response = await api.get(`/matching/requests/${requestId}/matches`);
    return response.data;
  } catch (error) {
    console.error('Get matches error:', error);
    throw error;
  }
};

export const getUserMatches = async (token) => {
  try {
    const response = await api.get('/matching/matches');
    return response.data;
  } catch (error) {
    console.error('Get user matches error:', error);
    throw error;
  }
};

export const updateMatchStatus = async (token, matchId, data) => {
  try {
    const response = await api.put(`/matching/matches/${matchId}`, data);
    return response.data;
  } catch (error) {
    console.error('Update match status error:', error);
    throw error;
  }
};

export const getTrustScoreInsights = async (token, providerId) => {
  try {
    const response = await api.get(`/matching/trust-insights/${providerId}`);
    return response.data;
  } catch (error) {
    console.error('Get trust score insights error:', error);
    throw error;
  }
};
