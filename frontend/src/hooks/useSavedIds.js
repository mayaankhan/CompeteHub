import { useState, useEffect, useCallback } from "react";
import {
  getSavedIds,
  saveCompetition,
  removeSaved,
} from "../services/registrationService";

export default function useSavedIds() {
  const [savedIds, setSavedIds] = useState([]);

  useEffect(() => {
    getSavedIds()
      .then(setSavedIds)
      .catch(() => {});
  }, []);

  const toggleSave = useCallback(
    async (id) => {
      const wasSaved = savedIds.includes(id);
      setSavedIds(
        wasSaved ? savedIds.filter((s) => s !== id) : [...savedIds, id],
      );
      try {
        if (wasSaved) await removeSaved(id);
        else await saveCompetition(id);
      } catch {
        setSavedIds(savedIds); // undo if it failed
      }
    },
    [savedIds],
  );

  return { savedIds, toggleSave };
}
