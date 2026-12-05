
import api from "../utils/axios";

export const getResume = async () => {
  try {
    const response = await api.get("/api/resume/get-resume", {
      withCredentials: true,
    });

    console.log("Resume data:", response.data);
    return response.data;
  } catch (error) {
    console.error("Get Resume Error:", error);
    throw error;
  }
};
