import api from "../utils/axios";

export const getBillingPlans = async () => {
  const response = await api.get("/api/billing/plans");
  return response.data;
};

export const createBillingOrder = async (planId) => {
  const response = await api.post("/api/billing/create-order", { planId });
  return response.data;
};

export const verifyBillingPayment = async (data) => {
  const response = await api.post("/api/billing/verify", data);
  return response.data;
};

export const getBillingHistory = async () => {
  const response = await api.get("/api/billing/history");
  return response.data;
};
