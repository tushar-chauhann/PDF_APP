import { useState, useEffect, useContext, useCallback } from "react";
import { AppContext } from "../context/AppContext";
import { getMappedDocuments } from "../utils/api";
import { useFocusEffect } from "@react-navigation/native";

export default function useDocuments() {
  const { setDocs } = useContext(AppContext);

  const [loading, setLoading] = useState(false);
  const [filteredDocs, setFilteredDocs] = useState([]);

  const [draftCount, setDraftCount] = useState(0);
  const [sentCount, setSentCount] = useState(0);
  const [receivedCount, setReceivedCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);

  const fetchDocs = async () => {
    try {
      setLoading(true);

      const { mapped, counts } = await getMappedDocuments();

      // Set counts (will be 0 if user not logged in)
      setDraftCount(counts?.draft || 0);
      setSentCount(counts?.sent || 0);
      setReceivedCount(counts?.received || 0);
      setCompletedCount(counts?.completed || 0);

      // Set documents (will be empty array if user not logged in)
      setDocs(mapped || []);
      setFilteredDocs(mapped || []);
    } catch (e) {
      // Silently handle errors - getMappedDocuments already logs if needed
      setDocs([]);
      setFilteredDocs([]);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------------------------------------
     FETCH DOCS ON FOCUS
  --------------------------------------------- */
  useFocusEffect(
    useCallback(() => {
      fetchDocs();
    }, [])
  );

  return {
    loading,
    filteredDocs,
    setFilteredDocs,
    draftCount,
    sentCount,
    receivedCount,
    completedCount,
    fetchDocs,
  };
}
