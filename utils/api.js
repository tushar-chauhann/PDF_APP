import axios from "axios";
import * as FileSystem from "expo-file-system";
import { getUserData } from "./localStorage";
import { Platform } from "react-native";

export const API_BASE_URL = "https://docsapi.probeyservices.tech";


const getToken = async () => {
  console.log("🌐 Retrieving user token...");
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
  });

  return res.data;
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

    console.log("🔥 Completing document...");
    console.log("📄 Final Signed PDF URI:", signedPdfUri);

    // Convert local PDF → BASE64
    const pdfBase64 = await FileSystem.readAsStringAsync(signedPdfUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    console.log(
      "📄 BASE64 (TRUNCATED):",
      pdfBase64.substring(0, 150) + "... (" + pdfBase64.length + " chars)"
    );

    const payload = {
      docId,
      signatures,
      signedPdfBase64: pdfBase64, // ✓ send base64
    };

    console.log("📤 FINAL PAYLOAD SENT TO BACKEND:", payload);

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
    console.error("❌ completeDocument failed:", error.response?.data || error);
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
    if (!token) return [];

    const summaryRes = await getSummary(); // already uses token

    const drafts = summaryRes?.draft || [];
    const sent = summaryRes?.sent || [];
    const received = summaryRes?.received || [];
    const completed = summaryRes?.completed || [];

    const combined = [...drafts, ...sent, ...received, ...completed];

    const mapped = combined.map((d) => {
      const lastDate = d.completedAt || d.sentAt || d.uploadedAt || d.createdAt;

      return {
        id: String(d.id),
        name: d.fileName,
        fileName: d.fileName,
        filePath: d.filePath,
        uri: d.filePath,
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
    console.error("❌ getMappedDocuments() error:", error);
    return { mapped: [], counts: {} };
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

    console.log("🔵 [UPLOAD TRY] Starting Upload");
    console.log("🔵 File URI:", fileUri);
    console.log("🔵 Raw File Name:", fileName);
    console.log("🔵 Safe File Name:", safeName);
    console.log("🔵 Token:", token);
    console.log("🔵 API URL:", `${API_BASE_URL}/api/documents/upload`);

    formData = new FormData();
    formData.append("file", {
      uri: fileUri,
      name: safeName,
      type: "application/pdf",
    });

    console.log("🔵 FormData Prepared:", formData);

    const res = await fetch(`${API_BASE_URL}/api/documents/upload`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
      body: formData,
    });

    console.log("🟢 [UPLOAD TRY] Upload Response Status:", res.status);

    const data = await res.json();

    console.log("🟢 [UPLOAD TRY] Upload Response JSON:", data);

    return data;
  } catch (err) {
    console.error("❌ [UPLOAD CATCH] Upload Failed:", err);
    console.log("❌ File URI:", fileUri);
    console.log("❌ File Name:", fileName);
    console.log("❌ Safe File Name:", safeName);
    console.log("❌ Token:", await getToken());
    console.log("❌ API URL:", `${API_BASE_URL}/api/documents/upload`);
    console.log("❌ FormData:", formData);
    console.log("❌ Error Message:", err.message);
    throw err;
  }
};
