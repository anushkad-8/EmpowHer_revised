import { useState, useEffect, useCallback } from "react";
import { PHASES } from "../constants/phases";
import {
  getCurrentPhase,
  updatePhase,
  subscribeToPhaseUpdates
} from "../services/phaseApi";

// Hook for managing employee phase state
export const usePhase = (userId, useApi = true) => {
  const [phase, setPhase] = useState(PHASES.RETURN); // Default to RETURN for demo
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentScreen, setCurrentScreen] = useState(0);

  // Load initial phase
  useEffect(() => {
    const loadPhase = async () => {
      setLoading(true);
      setError(null);

      try {
        if (useApi) {
          const currentPhase = await getCurrentPhase(userId);
          if (currentPhase) {
            setPhase(currentPhase.phase);
          }
        } else {
          // Mock: default phase
          setPhase(PHASES.RETURN);
        }
      } catch (err) {
        console.error("Error loading phase:", err);
        setError(err.message);
        setPhase(PHASES.RETURN); // Fallback
      } finally {
        setLoading(false);
      }
    };

    loadPhase();
  }, [userId, useApi]);

  // Subscribe to real-time phase updates
  useEffect(() => {
    if (!useApi) return;

    const unsubscribe = subscribeToPhaseUpdates(userId, (updatedPhase) => {
      setPhase(updatedPhase.phase);
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [userId, useApi]);

  // Transition to new phase
  const transitionPhase = useCallback(
    async (newPhase, metadata = {}) => {
      if (newPhase === phase) return;

      try {
        setError(null);
        if (useApi) {
          await updatePhase(userId, newPhase, metadata);
        }
        setPhase(newPhase);
        setCurrentScreen(0); // Reset to first screen of new phase
      } catch (err) {
        console.error("Error transitioning phase:", err);
        setError(err.message);
        throw err;
      }
    },
    [userId, phase, useApi]
  );

  // Navigate between screens within phase
  const navigateScreen = useCallback((screenIndex) => {
    setCurrentScreen(screenIndex);
  }, []);

  return {
    phase,
    currentScreen,
    loading,
    error,
    transitionPhase,
    navigateScreen,
    setPhase: transitionPhase
  };
};
