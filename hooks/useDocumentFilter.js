import { useEffect, useState } from "react";

export default function useDocumentFilter(docs, activeCategory, searchQuery) {
  const [filteredDocs, setFilteredDocs] = useState([]);

  const applyFilter = (category, query) => {
    let base = docs || [];

    base = base.map((d) => ({
      ...d,
      status: String(d.status || "").trim().toLowerCase(),
    }));

    if (category === "Draft") {
      base = base.filter((d) => d.status === "draft");
    } else if (category === "Sent") {
      base = base.filter((d) => d.status === "sent");
    } else if (category === "Received") {
      base = base.filter((d) => d.status === "received" || d.status === "pending");
    } else if (category === "Completed") {
      base = base.filter((d) => d.status === "completed");
    }

    if (query && query.trim()) {
      base = base.filter((d) =>
        (d.fileName || "").toLowerCase().includes(query.toLowerCase())
      );
    }

    setFilteredDocs(base);
  };

  useEffect(() => {
    applyFilter(activeCategory, searchQuery);
  }, [docs]);

  useEffect(() => {
    applyFilter(activeCategory, searchQuery);
  }, [activeCategory]);

  useEffect(() => {
    applyFilter(activeCategory, searchQuery);
  }, [searchQuery]);

  return {
    filteredDocs,
    setFilteredDocs,
    applyFilter,
  };
}
