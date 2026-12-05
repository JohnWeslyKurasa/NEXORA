import express from "express";
import {
  deleteRoadmap,
  generateRoadmap,
  getUserRoadmaps,
} from "../controllers/roadmap.controller.js";

const roadmapRouter = express.Router();

roadmapRouter.post("/generate", generateRoadmap);
roadmapRouter.get("/", getUserRoadmaps);
roadmapRouter.delete("/:id", deleteRoadmap);

export default roadmapRouter;
