// src/hooks/useMatches.js
// Custom hook — calls the AI matching engine and manages state

import { useState, useCallback } from "react";
import { matchesAPI } from "../services/api";

export function useMatches() {
  const [matches, setMatches]   = useState([]);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);

  const fetchMatches = useCallback(async (needId, weights = null) => {
    setLoading(true);
    setError(null);
    try {
      const results = await matchesAPI.getMatches(needId, 5, weights);
      setMatches(results);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const assignVolunteer = useCallback(async (needId, volunteerId) => {
    await matchesAPI.assign(needId, volunteerId);
    // Remove assigned volunteer from local list
    setMatches(prev => prev.filter(m => m.volunteer_id !== volunteerId));
  }, []);

  return { matches, loading, error, fetchMatches, assignVolunteer };
}
