export const normalizeApiError = (error) => {
  const detail = error?.response?.data?.detail;
  if (typeof detail === "string" && detail.trim()) return detail.trim();

  const message = error?.response?.data?.message;
  if (typeof message === "string" && message.trim()) return message.trim();

  if (typeof error?.message === "string" && error.message.trim()) return error.message.trim();
  return "Something went wrong";
};
