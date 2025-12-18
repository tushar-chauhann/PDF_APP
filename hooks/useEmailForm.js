import { useState } from "react";

export default function useEmailForm() {
  const [emails, setEmails] = useState([]);
  const [emailInput, setEmailInput] = useState("");

  const addEmail = (value) => {
    if (!value) return;

    const cleaned = value.trim();

    if (cleaned && !emails.includes(cleaned) && /\S+@\S+\.\S+/.test(cleaned)) {
      setEmails((prev) => [...prev, cleaned]);
    }

    setEmailInput("");
  };

  const removeEmail = (email) => {
    setEmails((prev) => prev.filter((item) => item !== email));
  };

  return {
    emails,
    emailInput,
    setEmailInput,
    addEmail,
    removeEmail,
    setEmails,
  };
}
