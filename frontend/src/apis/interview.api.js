import api from "../utils/axios";

export const startInterview = async (data) => {
  const response = await api.post("/api/interview/start", data);
  return response.data;
};

export const submitAnswer = async (id, answer) => {
  const response = await api.post(`/api/interview/${id}/answer`, { answer });
  return response.data;
};

export const endInterview = async (id) => {
  const response = await api.post(`/api/interview/${id}/end`);
  return response.data;
};

export const getUserInterviews = async () => {
  const response = await api.get("/api/interview", {
    params: { t: Date.now() },
  });
  return response.data;
};

export const getInterviewById = async (id) => {
  const response = await api.get(`/api/interview/${id}`);
  return response.data;
};

export const deleteInterview = async (id) => {
  const response = await api.delete(`/api/interview/${id}`);
  return response.data;
};
