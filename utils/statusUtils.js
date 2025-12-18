export const getStatusBadgeStyles = (status) => {
  const s = status?.toLowerCase();

  if (s === "completed") {
    return { color: "bg-[#2EE36D]", text: "Completed" };
  }
  if (s === "sent") {
    return { color: "bg-[#FFD54F]", text: "Sent" };
  }
  if (s === "received") {
    return { color: "bg-[#ADD8FF]", text: "Received" };
  }

  return { color: "bg-gray-200", text: "Draft" };
};
