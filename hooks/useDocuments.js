import { useState, useEffect, useContext } from "react";
import { AppContext } from "../context/AppContext";
import { getMappedDocuments } from "../utils/api";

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

      setDraftCount(counts.draft || 0);
      setSentCount(counts.sent || 0);
      setReceivedCount(counts.received || 0);
      setCompletedCount(counts.completed || 0);

      setDocs(mapped);
      setFilteredDocs(mapped);
    } catch (e) {
      console.log("❌ useDocuments fetch error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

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
