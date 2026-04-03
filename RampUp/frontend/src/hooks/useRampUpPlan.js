import { useState, useEffect, useCallback } from "react";
import {
  getRampUpPlan,
  createRampUpPlan,
  updateRampUpPlan
} from "../services/rampUpApi";
import { preLeavePlan } from "../data/mockRampDownData";
import { postReturnPlan } from "../data/mockRampUpData";
import { readinessData } from "../data/mockReadinessData";

const fallbackPlan = () => ({ preLeavePlan, postReturnPlan, readinessData, feeling: null });

export const useRampUpPlan = (userId = "demo-user", useApi = false) => {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feeling, setFeeling] = useState(null);

  const fetchPlan = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (useApi) {
        const apiPlan = await getRampUpPlan(userId);
        if (apiPlan) {
          setPlan(apiPlan);
          setFeeling(apiPlan.feeling || null);
        } else {
          setPlan(fallbackPlan());
        }
      } else {
        setPlan(fallbackPlan());
      }
    } catch (err) {
      console.error("Error loading plan:", err);
      setError(err.message);
      setPlan(fallbackPlan());
    } finally {
      setLoading(false);
    }
  }, [userId, useApi]);

  useEffect(() => {
    fetchPlan();
  }, [fetchPlan]);

  // Save plan (with explicit user confirmation)
  const savePlan = async () => {
    if (!plan) return;

    try {
      setLoading(true);
      const planToSave = {
        userId,
        ...plan,
        feeling
      };

      if (useApi) {
        // Try to update existing or create new
        try {
          await updateRampUpPlan(userId, planToSave);
        } catch (updateError) {
          // If update fails, try creating
          await createRampUpPlan(planToSave);
        }
      } else {
        // In mock mode, just log
        console.log("Plan saved (mock mode):", planToSave);
      }

      return { success: true };
    } catch (err) {
      console.error("Error saving plan:", err);
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Update feeling
  const updateFeeling = (newFeeling) => {
    setFeeling(newFeeling);
    if (plan) {
      setPlan({ ...plan, feeling: newFeeling });
    }
  };

  // Update readiness data
  const updateReadinessData = (updates) => {
    if (plan) {
      setPlan({
        ...plan,
        readinessData: {
          ...plan.readinessData,
          ...updates
        }
      });
    }
  };

  // Update ramp-down plan
  const updateRampDownPlan = (updates) => {
    if (plan) {
      setPlan({
        ...plan,
        preLeavePlan: {
          ...plan.preLeavePlan,
          ...updates
        }
      });
    }
  };

  // Update post-return plan
  const updatePostReturnPlan = (updates) => {
    if (plan) {
      setPlan({
        ...plan,
        postReturnPlan: {
          ...plan.postReturnPlan,
          ...updates
        }
      });
    }
  };

  return {
    plan,
    loading,
    error,
    feeling,
    setFeeling: updateFeeling,
    savePlan,
    refetch: fetchPlan,
    updateReadinessData,
    updateRampDownPlan,
    updatePostReturnPlan
  };
};
