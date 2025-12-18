import { useState, useEffect } from "react";
import { getUserData } from "../utils/localStorage";
import { API_BASE_URL } from "@env";
import axios from "axios";

export default function useDocumentFetcher(docId) {
  const [documentData, setDocumentData] = useState(null);
  const [completedReceivers, setCompletedReceivers] = useState([]);

  const fetchUpdatedDocument = async () => {
    try {
      const user = await getUserData();
      const token = user?.token;

      const res = await axios.get(`${API_BASE_URL}/api/documents/${docId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = res.data;
      setDocumentData(data.document || data);
    } catch (err) {
      console.log("Failed to fetch updated document", err);
    }
  };

  const fetchCompletedReceivers = async () => {
    try {
      const user = await getUserData();
      const token = user?.token;

      const res = await axios.get(
        `${API_BASE_URL}/api/documents/${docId}/completed-receivers`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const data = res.data;

      if (data.success) {
        setCompletedReceivers(data.completedReceivers);
      }
    } catch (error) {
      console.log("Error fetching receivers:", error);
    }
  };

  useEffect(() => {
    if (docId) {
      fetchUpdatedDocument();
      fetchCompletedReceivers();
    }
  }, [docId]);

  return { documentData, completedReceivers };
}
