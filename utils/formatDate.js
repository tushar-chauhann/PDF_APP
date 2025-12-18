export const formatDate = (dt) => {
  try {
    return dt ? new Date(dt).toDateString() : "—";
  } catch {
    return "—";
  }
};
