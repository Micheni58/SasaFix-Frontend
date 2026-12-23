// src/api/quoteService.js

import apiClient from "./apiClient";

export const createGuestRequest = async (data) => {
  const response = await apiClient.post("/quotes/guest-request", data);
  if (!response.data?.request_id) {
    throw new Error("Invalid server response: missing request_id");
  }
  return response.data;
};

export const verifyGuestRequest = async (requestId, otp) => {
  const response = await apiClient.post(`/quotes/guest-request/${requestId}/verify`, { otp });
  if (!response.data?.access_token || !response.data?.user) {
    throw new Error("Invalid server response: missing access_token or user");
  }
  return response.data;
};

const quoteService = {
  createGuestRequest,
  verifyGuestRequest,

  // Client methods
  getQuotesForRequest: async (requestId) => {
    const response = await apiClient.get(`/quotes/requests/${requestId}`);
    return response.data;
  },

  acceptQuote: async (quoteId) => {
    const response = await apiClient.post(`/quotes/${quoteId}/accept`);
    return response.data;
  },

  rejectQuote: async (quoteId) => {
    const response = await apiClient.post(`/quotes/${quoteId}/reject`);
    return response.data;
  },

  // Provider methods
  getMyQuotes: async () => {
    const response = await apiClient.get("/quotes/mine");
    return response.data;
  },

  submitQuote: async (requestId, payload) => {
    const response = await apiClient.post(`/quotes/requests/${requestId}`, payload);
    return response.data;
  },

  withdrawQuote: async (quoteId) => {
    const response = await apiClient.post(`/quotes/${quoteId}/withdraw`);
    return response.data;
  },
};

export default quoteService;