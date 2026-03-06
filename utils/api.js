import axios from "axios";
import * as FileSystem from "expo-file-system";
import { getUserData, removeUserData } from "./localStorage";
import { Platform } from "react-native";
import { API_BASE_URL as ENV_API_URL } from "@env";
import { reset } from "./navigationRef";

export const API_BASE_URL = ENV_API_URL;


const getToken = async () => {
  console.log("Retrieving user token...");
  try {
    const user = await getUserData();
    return user?.token || null;
  } catch (e) {
    return null;
  }
};


/* ---------------------------------------------
   UPLOAD DOCUMENT → status = draft
--------------------------------------------- */

export const uploadDocument = async (fileUri, fileName) => {
  const token = await getToken();

  const formData = new FormData();
  formData.append("file", {
    uri: fileUri,
    type: "application/pdf",
    name: fileName || `upload_${Date.now()}.pdf`,
  });

  const res = await axios.post(
    `${API_BASE_URL}/api/documents/upload`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return res.data;
};

/* -------------------------------------------
   GET SUMMARY → { draft, pending, completed }
--------------------------------------------- */
export const getSummary = async () => {
  const token = await getToken();

  const res = await axios.get(`${API_BASE_URL}/api/documents/summary`, {
    headers: { Authorization: `Bearer ${token}` },
    timeout: 30000, // 30 second timeout
  });

  return res.data;
};

// Send document to recipients
export const sendDocumentToRecipients = async ({ docId, to, subject, message }) => {
  try {
    const token = await getToken();
    const response = await axios.post(
      `${API_BASE_URL}/api/documents/send`,
      { docId, to, subject, message },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Send document error:", error);
    throw error;
  }
};

//  Mark document as opened (for tracking)
export const markDocumentOpened = async (docId) => {
  try {
    const token = await getToken();
    const response = await axios.put(
      `${API_BASE_URL}/api/documents/${docId}/opened`,
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Mark document opened error:", error);
    // Don't throw - tracking is optional
    return null;
  }
};

//    Delete document  
export const deleteDocument = async (docId) => {
  try {
    const token = await getToken();
    const response = await axios.delete(
      `${API_BASE_URL}/api/documents/${docId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Delete document error:", error);
    throw error;
  }
};

/* ---------------------------------------------
   SEND EXISTING DOCUMENT → pending
--------------------------------------------- */
export const sendDocument = async (documentId, to, subject, message) => {
  const token = await getToken();

  const payload = {
    documentId,
    to,
    subject,
    message,
  };

  const res = await axios.post(`${API_BASE_URL}/api/send-email`, payload, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data;
};

/* ---------------------------------------------
   SEND PDF (manual upload)
--------------------------------------------- */
export const sendPdfFile = async (file, to, subject, message) => {
  const token = await getToken();

  const formData = new FormData();
  formData.append("to", to);
  formData.append("subject", subject);
  formData.append("message", message);

  formData.append("file", {
    uri: file.uri,
    name: file.name,
    type: file.type,
  });

  const res = await axios.post(`${API_BASE_URL}/api/send-email`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    },
  });

  return res.data;
};

/* ---------------------------------------------
   COMPLETE DOCUMENT (save signature)
--------------------------------------------- */


export const completeDocument = async (docId, signatures, signedPdfUri) => {
  try {
    const token = await getUserData();
    const userToken = token?.token;

    console.log("Completing document...");
    console.log("Final Signed PDF URI:", signedPdfUri);

    // Convert local PDF → BASE64
    const pdfBase64 = await FileSystem.readAsStringAsync(signedPdfUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    console.log(
      "BASE64 (TRUNCATED):",
      pdfBase64.substring(0, 150) + "... (" + pdfBase64.length + " chars)"
    );

    const payload = {
      docId,
      signatures,
      signedPdfBase64: pdfBase64, // ✓ send base64
    };

    console.log("FINAL PAYLOAD SENT TO BACKEND:", payload);

    const res = await axios.post(
      `${API_BASE_URL}/api/documents/save-signed`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${userToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    return res.data;
  } catch (error) {
    console.error("completeDocument failed:", error.response?.data || error);
    throw error;
  }
};


/* ---------------------------------------------
   (OLD) PROFILE APIS — untouched
--------------------------------------------- */

export const getProfile = async () => {
  const token = await getToken();

  const res = await axios.get(`${API_BASE_URL}/api/profile`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data;
};

export const updateProfile = async (name, photoUri) => {
  const token = await getToken();
  const formData = new FormData();
  formData.append("name", name);

  if (photoUri && photoUri.startsWith("file")) {
    formData.append("photo", {
      uri: photoUri,
      type: "image/jpeg",
      name: "profile.jpg",
    });
  }

  const res = await axios.put(`${API_BASE_URL}/api/profile`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    },
  });

  return res.data.profile;
};

export const updateFcmToken = async (fcmToken) => {
  const token = await getToken();
  if (!token) return;

  try {
    await axios.put(
      `${API_BASE_URL}/api/auth/update-fcm-token`,
      { fcmToken },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    console.log("FCM Token synced with backend");
  } catch (err) {
    console.log("Failed to sync FCM token:", err.response?.data || err.message);
  }
};

export const getSentDocs = async () => {
  const token = await getToken();

  return axios.get(`${API_BASE_URL}/api/documents/sent`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};


export const getReceivedDocs = async () => {
  const token = await getToken();

  return axios.get(`${API_BASE_URL}/api/documents/received`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};


export const fetchDocuments = async () => {
  try {
    const token = await getToken();

    const res = await axios.get(`${API_BASE_URL}/api/documents/summary`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = res.data;

    return [
      ...(data.draft || []),
      ...(data.sent || []),
      ...(data.received || []),
      ...(data.completed || []),
    ];
  } catch (error) {
    console.log("Fetch documents error:", error);
    throw error;
  }
};

/* ---------------------------------------------
   FETCH + MERGE + MAP ALL DOCUMENTS
--------------------------------------------- */
export const getMappedDocuments = async () => {
  try {
    const token = await getToken();

    // User not logged in - return empty data silently (expected behavior)
    if (!token) {
      return { mapped: [], counts: { draft: 0, sent: 0, received: 0, completed: 0 } };
    }

    const summaryRes = await getSummary(); // already uses token

    const drafts = summaryRes?.draft || [];
    const sent = summaryRes?.sent || [];
    const received = summaryRes?.received || [];
    const completed = summaryRes?.completed || [];

    const combined = [...drafts, ...sent, ...received, ...completed];

    const mapped = combined.map((d) => {
      const lastDate = d.completedAt || d.sentAt || d.uploadedAt || d.createdAt;

      // Helper to handle relative paths from production server
      const normalizeUrl = (url) => {
        if (!url) return null;
        if (url.startsWith("http") || url.startsWith("file")) return url;
        if (url.startsWith("/")) return `${API_BASE_URL}${url}`;
        return url;
      };

      const finalFilePath = normalizeUrl(d.filePath);
      const finalSignedUrl = normalizeUrl(d.signedUrl);

      // Safe extraction of name from filePath if fileName is missing
      const derivedName = d.fileName || (finalFilePath ? finalFilePath.split('/').pop().split('?')[0] : null);

      return {
        id: String(d.id),
        name: derivedName,
        fileName: derivedName,
        filePath: finalFilePath,
        uri: finalFilePath,
        signedUrl: finalSignedUrl, // Added signedUrl
        addedAt: lastDate ? new Date(lastDate).toDateString() : "—",
        status: String(d.status || "draft")
          .trim()
          .toLowerCase(),
      };
    });

    return {
      mapped,
      counts: {
        draft: drafts.length,
        sent: sent.length,
        received: received.length,
        completed: completed.length,
      },
    };
  } catch (error) {
    // Check if it's a 401 Unauthorized error (expired/invalid token)
    if (error.response?.status === 401) {
      console.log("Token expired or invalid. Clearing user data...");
      await removeUserData(); // Clear the invalid token
      reset("Login"); // Force navigation to Login
      // Return empty data silently - user needs to log in again
      return { mapped: [], counts: { draft: 0, sent: 0, received: 0, completed: 0 } };
    }

    // Only log error if user is authenticated (unexpected error)
    const token = await getToken();
    if (token) {
      console.error("getMappedDocuments() error:", error);
    }
    // Return empty data gracefully
    return { mapped: [], counts: { draft: 0, sent: 0, received: 0, completed: 0 } };
  }
};

/* ---------------------------------------------
   UPLOAD PDF FILE (used in pickPdf)
--------------------------------------------- */

export const uploadPdfFile = async (fileUri, fileName) => {
  let formData;

  try {
    const token = await getToken();

    const safeName = fileName.replace(/[^\w\.-]+/g, "_");

    console.log("[UPLOAD TRY] Starting Upload");
    console.log("File URI:", fileUri);
    console.log("Raw File Name:", fileName);
    console.log("Safe File Name:", safeName);
    console.log("Token:", token);
    console.log("API URL:", `${API_BASE_URL}/api/documents/upload`);

    formData = new FormData();
    formData.append("file", {
      uri: fileUri,
      name: safeName,
      type: "application/pdf",
    });

    console.log("FormData Prepared:", formData);

    const res = await fetch(`${API_BASE_URL}/api/documents/upload`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (res.status === 413) {
      throw new Error("File too large. Max 10MB allowed.");
    }

    const responseText = await res.text();

    let data;
    try {
      data = JSON.parse(responseText);
    } catch (parseError) {
      console.error("Failed to parse JSON response. Server returned:", responseText.substring(0, 200));
      throw new Error(`Server Error (${res.status}): ${responseText.substring(0, 100)}...`);
    }

    if (!res.ok) {
      throw new Error(data.message || `Upload failed with status ${res.status}`);
    }

    return data;
  } catch (err) {
    console.error("Upload Failed:", err.message);
    throw err;
  }
};

