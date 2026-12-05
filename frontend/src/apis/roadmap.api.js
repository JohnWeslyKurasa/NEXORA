import api from "../utils/axios";

export const generateRoadmap = async (data) => {
  const response = await api.post("/api/roadmap/generate", data);
  return response.data;
};

export const getUserRoadmaps = async () => {
  const response = await api.get("/api/roadmap");
  return response.data;
};

export const deleteRoadmap = async (id) => {
  const response = await api.delete(`/api/roadmap/${id}`);
  return response.data;
};
