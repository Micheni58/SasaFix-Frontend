import axios from "axios";

const API_URL = "/api";

const client = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function handleError(error) {
  if (error.response) {
    const { data = {}, status } = error.response;
    const message = data.detail || data.message || "An error occurred";

    if (status === 401) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      window.location.href = "/login";
      return { status, message: "Session expired. Please login again." };
    }
    if (status === 403) return { status, message: "You don't have permission to perform this action." };
    if (status === 404) return { status, message: "Resource not found." };
    if (status === 400) return { status, message: data.detail || "Invalid request." };
    if (status === 500) return { status, message: "Server error. Please try again later." };
    return { status, message, data };
  }

  if (error.request) {
    return { status: 503, message: "Network error. Please check your connection." };
  }
  return { status: 500, message: error.message || "An unexpected error occurred" };
}

const unwrap = (payload, keys = []) => {
  let value = payload?.data ?? payload;
  for (const key of keys) {
    if (value?.[key] !== undefined) {
      value = value[key];
      break;
    }
  }
  return value;
};

const listFrom = (payload, keys = []) => {
  const value = unwrap(payload, keys);
  if (Array.isArray(value)) return value;
  for (const key of ["items", "results", "bookings", "reviews", "subscriptions", "notes", "audit", "transactions", "history", "payments"]) {
    if (Array.isArray(value?.[key])) return value[key];
  }
  return [];
};

export async function getUserDetails(userId) {
  try {
    const response = await client.get(`/users/${userId}`);
    const user = unwrap(response.data, ["user"]) || {};

    try {
      const detailsResponse = await client.get(`/users/${userId}/details`);
      const detailsPayload = detailsResponse.data?.data ?? detailsResponse.data ?? {};
      const aggregateUser = detailsPayload.user ?? detailsPayload.details?.user ?? {};
      const details = detailsPayload.details ?? detailsPayload;
      return {
        ...user,
        ...aggregateUser,
        ...details,
        ...(detailsPayload.stats ? { stats: detailsPayload.stats } : {}),
        stats: details.stats ?? detailsPayload.stats ?? null,
      };
    } catch (error) {
      if (error.response?.status === 404) return { ...user, stats: null };
      throw error;
    }
  } catch (error) {
    throw handleError(error);
  }
}

export async function getUserBookings(userId, role = "client") {
  try {
    const response = await client.get(`/users/${userId}/bookings`, { params: { role } });
    const data = response.data || {};
    return {
      bookings: Array.isArray(data.bookings) ? data.bookings : [],
      topCounterparties: Array.isArray(data.top_counterparties) ? data.top_counterparties : [],
    };
  } catch (error) {
    if (error.response?.status === 404) return { bookings: [], topCounterparties: [] };
    throw handleError(error);
  }
}

export async function getUserReviews(userId) {
  try {
    const response = await client.get(`/users/${userId}/reviews`);
    return listFrom(response.data, ["reviews"]);
  } catch (error) {
    if (error.response?.status === 404) return [];
    throw handleError(error);
  }
}

export async function getUserSubscriptions(userId) {
  try {
    const response = await client.get(`/users/${userId}/subscriptions`);
    const data = unwrap(response.data, ["subscriptions"]) || {};
    if (Array.isArray(data)) {
      return { current: data.find((item) => item.is_current || item.status === "active") || null, history: data, payments: [] };
    }
    return {
      current: data.current ?? data.current_subscription ?? null,
      history: Array.isArray(data.history) ? data.history : Array.isArray(data.subscriptions) ? data.subscriptions : [],
      payments: Array.isArray(data.payments) ? data.payments : [],
    };
  } catch (error) {
    if (error.response?.status === 404) return { current: null, history: [], payments: [] };
    throw handleError(error);
  }
}

export async function getUserNotes(userId) {
  try {
    const response = await client.get(`/users/${userId}/notes`);
    return listFrom(response.data, ["notes"]);
  } catch (error) {
    if (error.response?.status === 404) return [];
    throw handleError(error);
  }
}

export async function addUserNote(userId, note) {
  try {
    const response = await client.post(`/users/${userId}/notes`, { note });
    return unwrap(response.data, ["note"]) || response.data;
  } catch (error) {
    throw handleError(error);
  }
}

export async function getUserAudit(userId) {
  try {
    const response = await client.get(`/users/${userId}/audit`);
    return listFrom(response.data, ["audit", "entries"]);
  } catch (error) {
    if (error.response?.status === 404) return [];
    throw handleError(error);
  }
}

const adminUserService = {
  getUserDetails,
  getUserBookings,
  getUserReviews,
  getUserSubscriptions,
  getUserNotes,
  addUserNote,
  getUserAudit,
};

export default adminUserService;
