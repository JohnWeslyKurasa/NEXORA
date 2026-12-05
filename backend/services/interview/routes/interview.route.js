import express from "express";
import {
  deleteInterview,
  endInterview,
  getInterviewById,
  getUserInterviews,
  startInterview,
  submitAnswer,
} from "../controllers/interview.controller.js";

const interviewRouter = express.Router();

interviewRouter.post("/start", startInterview);
interviewRouter.post("/:id/answer", submitAnswer);
interviewRouter.post("/:id/end", endInterview);
interviewRouter.get("/", getUserInterviews);
interviewRouter.get("/:id", getInterviewById);
interviewRouter.delete("/:id", deleteInterview);

export default interviewRouter;
