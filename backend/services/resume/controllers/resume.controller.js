
import redis from "../../../shared/redis.js/redis.js";
import { resumeAgent } from "../agents/resume.agent.js";
import extractText from "../config/pdf.js";
import Resume from "../models/resume.model.js";
import fs from "fs";

export const uploadResume = async (req, res) => {
  let file;

  try {
    file = req.file;

    if (!file) {
      return res.status(400).json({
        success: false,
        message: "Resume PDF is required",
      });
    }

    const userId = req.headers["x-user-id"];

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "userId is required",
      });
    }

    const resumeText = await extractText(file.path);

    const resumeData = await resumeAgent(resumeText);

        console.log("AI Resume Score:", resumeData.score);
        console.log("AI Resume Evaluation:", {
        strengths: resumeData.strengths,
        weaknesses: resumeData.weaknesses,
        missingSkills: resumeData.missingSkills,
        suggestedRole: resumeData.suggestedRole,
        recommendations: resumeData.recommendations,
        });

    let resume = await Resume.findOne({ userId });

    if (resume) {
      Object.assign(resume, {
        ...resumeData,
        extractedText: resumeText,
      });

      await resume.save();
    } else {
      resume = await Resume.create({
        userId,
        extractedText: resumeText,
        ...resumeData,
      });
    }

    await redis.set(`resume:${userId}`, JSON.stringify(resume));

    return res.status(200).json({
      success: true,
      message: "Resume analyzed successfully",
      data: resume,
    });

  } catch (error) {
    console.error("Resume Upload Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  } finally {
    if (file?.path && fs.existsSync(file.path)) {
      try {
        fs.unlinkSync(file.path);
      } catch (error) {
        console.error("File cleanup error:", error);
      }
    }
  }
};


export const getResume = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "userId is required",
      });
    }

    const cache = await redis.get(`resume:${userId}`);

    if (cache) {
      return res.status(200).json({
        success: true,
        source: "redis",
        data: JSON.parse(cache),
      });
    }

    const resume = await Resume.findOne({ userId });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    await redis.set(`resume:${userId}`, JSON.stringify(resume));

    return res.status(200).json({
      success: true,
      source: "mongodb",
      data: resume,
    });

  } catch (error) {
    console.error("Get Resume Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
