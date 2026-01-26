import { createContext, useState, useContext } from 'react';
import { AuthContext } from './AuthContext';
import * as childcareService from '../services/childcareService';

export const ChildcareContext = createContext();

export const ChildcareProvider = ({ children }) => {
  const { token } = useContext(AuthContext);
  const [providers, setProviders] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [requests, setRequests] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchProviders = async (filters = {}) => {
    if (!token) {
      console.log('⚠️ No token available, skipping fetch');
      return [];
    }

    setLoading(true);
    try {
      console.log('📡 Fetching providers with filters:', filters);
      console.log('🔑 Using token:', token ? 'Available' : 'Missing');
      
      const data = await childcareService.getProviders(token, filters);
      
      console.log('📦 Received data from API:', data);
      console.log('👥 Number of providers:', data.providers?.length || 0);
      
      if (data.providers && data.providers.length > 0) {
        setProviders(data.providers);
        console.log('✅ Providers set in context:', data.providers.length);
      } else {
        setProviders([]);
        console.log('⚠️ No providers in response');
      }
      
      return data.providers || [];
    } catch (error) {
      console.error('❌ Fetch providers error:', error);
      console.error('Error details:', error.response?.data || error.message);
      setProviders([]);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const fetchProviderById = async (id) => {
    if (!token) return null;

    setLoading(true);
    try {
      const data = await childcareService.getProviderById(token, id);
      setSelectedProvider(data.provider);
      return data.provider;
    } catch (error) {
      console.error('Fetch provider error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const createRequest = async (requestData) => {
    if (!token) throw new Error('Not authenticated');

    setLoading(true);
    try {
      const data = await childcareService.createRequest(token, requestData);
      setRequests([data.request, ...requests]);
      return data.request;
    } catch (error) {
      console.error('Create request error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const fetchMatches = async (requestId) => {
    if (!token) throw new Error('Not authenticated');

    setLoading(true);
    try {
      const data = await childcareService.getMatches(token, requestId);
      setMatches(data.matches || []);
      return data;
    } catch (error) {
      console.error('Fetch matches error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const fetchUserRequests = async () => {
    if (!token) return [];

    setLoading(true);
    try {
      const data = await childcareService.getUserRequests(token);
      setRequests(data.requests || []);
      return data.requests;
    } catch (error) {
      console.error('Fetch user requests error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const addReview = async (providerId, reviewData) => {
    if (!token) throw new Error('Not authenticated');

    try {
      const data = await childcareService.addReview(token, providerId, reviewData);
      return data;
    } catch (error) {
      console.error('Add review error:', error);
      throw error;
    }
  };

  const updateMatchStatus = async (matchId, status, notes) => {
    if (!token) throw new Error('Not authenticated');

    try {
      const data = await childcareService.updateMatchStatus(token, matchId, { status, notes });
      return data;
    } catch (error) {
      console.error('Update match status error:', error);
      throw error;
    }
  };

  return (
    <ChildcareContext.Provider value={{
      providers,
      selectedProvider,
      requests,
      matches,
      loading,
      fetchProviders,
      fetchProviderById,
      createRequest,
      fetchMatches,
      fetchUserRequests,
      addReview,
      updateMatchStatus,
      setSelectedProvider
    }}>
      {children}
    </ChildcareContext.Provider>
  );
};