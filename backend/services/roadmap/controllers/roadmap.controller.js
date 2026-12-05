import redis from "../../../shared/redis.js/redis.js";
import { generateRoadmapPlan } from "../agents/roadmap.agent.js";
import Roadmap from "../models/roadmap.model.js";

export const generateRoadmap = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const {
      targetRole,
      currentLevel = "Beginner",
      durationWeeks = 8,
    } = req.body;

    if (!targetRole || !targetRole.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Target role is required" });
    }

    let resumeContext = "";
    try {
      const cachedResume = await redis.get(`resume:${userId}`);
      if (cachedResume) {
        const parsed = JSON.parse(cachedResume);
        resumeContext = [
          parsed.suggestedRole ? `Suggested Role: ${parsed.suggestedRole}` : "",
          parsed.missingSkills?.length
            ? `Missing Skills: ${parsed.missingSkills.join(", ")}`
            : "",
          parsed.weaknesses?.length
            ? `Weaknesses: ${parsed.weaknesses.join(", ")}`
            : "",
        ]
          .filter(Boolean)
          .join("\n");
      }
    } catch (err) {
      console.warn("Redis resume lookup skipped:", err.message);
    }

    const weeks = Math.min(24, Math.max(2, Number(durationWeeks) || 8));

    const plan = await generateRoadmapPlan({
      targetRole: targetRole.trim(),
      currentLevel,
      durationWeeks: weeks,
      resumeContext,
    });

    const roadmap = await Roadmap.create({
      userId,
      targetRole: targetRole.trim(),
      currentLevel,
      durationWeeks: weeks,
      summary: plan.summary,
      phases: plan.phases,
    });

    await redis.set(
      `roadmap:${roadmap._id}`,
      JSON.stringify(roadmap),
      "EX",
      24 * 60 * 60
    );

    return res.status(201).json({
      success: true,
      message: "Roadmap generated successfully",
      roadmap,
    });
  } catch (error) {
    console.error("Generate Roadmap Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to generate roadmap",
      error: error.message,
    });
  }
};

export const getUserRoadmaps = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const roadmaps = await Roadmap.find({ userId }).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      roadmaps,
    });
  } catch (error) {
    console.error("Get Roadmaps Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch roadmaps",
      error: error.message,
    });
  }
};

export const deleteRoadmap = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    const { id } = req.params;

    const deleted = await Roadmap.findOneAndDelete({ _id: id, userId });
    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, message: "Roadmap not found" });
    }

    await redis.del(`roadmap:${id}`);
    return res.status(200).json({ success: true, message: "Roadmap deleted" });
  } catch (error) {
    console.error("Delete Roadmap Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete roadmap",
      error: error.message,
    });
  }
};
