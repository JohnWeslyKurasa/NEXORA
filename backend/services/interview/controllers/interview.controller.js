import redis from "../../../shared/redis.js/redis.js";
import {
  compileFinalReport,
  evaluateAnswerAndMaybeReport,
  generateNextQuestion,
} from "../agents/interview.agent.js";
import Interview from "../models/interview.model.js";

const INTERVIEW_CACHE_TTL = 24 * 60 * 60; // 24 hours

export const startInterview = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const {
      role,
      experience = "Fresher",
      interviewType = "Technical",
      difficulty = "Medium",
      avatar = "female",
      totalQuestions = 5,
    } = req.body;

    if (!role || !role.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Job role is required" });
    }

    let resumeContext = "";
    try {
      const cachedResume = await redis.get(`resume:${userId}`);
      if (cachedResume) {
        const parsedResume = JSON.parse(cachedResume);
        resumeContext = [
          parsedResume.suggestedRole
            ? `Target Domain: ${parsedResume.suggestedRole}`
            : "",
          parsedResume.strengths?.length
            ? `Core Skills: ${parsedResume.strengths.join(", ")}`
            : "",
        ]
          .filter(Boolean)
          .join("\n");
      }
    } catch (err) {
      console.warn("Redis resume lookup skipped:", err.message);
    }

    const questionCount = Math.min(10, Math.max(3, Number(totalQuestions) || 5));

    const firstQuestion = await generateNextQuestion({
      role: role.trim(),
      experience,
      interviewType,
      difficulty,
      resumeContext,
      history: [],
      questionNumber: 1,
      totalQuestions: questionCount,
    });

    const interview = await Interview.create({
      userId,
      role: role.trim(),
      experience,
      interviewType,
      difficulty,
      avatar: avatar === "male" ? "male" : "female",
      totalQuestions: questionCount,
      currentQuestionIndex: 0,
      status: "ongoing",
      resumeContext,
      questions: [
        {
          question: firstQuestion.question,
          topic: firstQuestion.topic,
        },
      ],
    });

    await redis.set(
      `interview:${interview._id}`,
      JSON.stringify(interview),
      "EX",
      INTERVIEW_CACHE_TTL
    );

    return res.status(201).json({
      success: true,
      message: "Interview started",
      interview,
    });
  } catch (error) {
    console.error("Start Interview Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to start interview",
      error: error.message,
    });
  }
};

export const submitAnswer = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    const { id } = req.params;
    const { answer } = req.body;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const interview = await Interview.findOne({ _id: id, userId });
    if (!interview) {
      return res
        .status(404)
        .json({ success: false, message: "Interview not found" });
    }

    if (interview.status === "completed") {
      return res.status(400).json({
        success: false,
        message: "Interview is already completed",
        interview,
      });
    }

    const idx = interview.currentQuestionIndex;
    const currentQ = interview.questions[idx];
    if (!currentQ) {
      return res.status(400).json({
        success: false,
        message: "No active question found",
      });
    }

    const isLastQuestion = idx + 1 >= interview.totalQuestions;

    const { evaluation, report } = await evaluateAnswerAndMaybeReport({
      role: interview.role,
      experience: interview.experience,
      interviewType: interview.interviewType,
      difficulty: interview.difficulty,
      question: currentQ.question,
      topic: currentQ.topic,
      answer: answer || "",
      allQuestions: interview.questions.map((q) => q.toObject()),
      isLastQuestion,
    });

    interview.questions[idx].answer = answer || "";
    interview.questions[idx].score = evaluation.score;
    interview.questions[idx].feedback = evaluation.feedback;
    interview.questions[idx].idealAnswer = evaluation.idealAnswer;

    if (isLastQuestion) {
      interview.status = "completed";
      interview.report = report;
    } else {
      const nextQ = await generateNextQuestion({
        role: interview.role,
        experience: interview.experience,
        interviewType: interview.interviewType,
        difficulty: interview.difficulty,
        resumeContext: interview.resumeContext,
        history: interview.questions.map((q) => q.toObject()),
        questionNumber: idx + 2,
        totalQuestions: interview.totalQuestions,
      });

      interview.questions.push({
        question: nextQ.question,
        topic: nextQ.topic,
      });
      interview.currentQuestionIndex = idx + 1;
    }

    interview.markModified("questions");
    if (interview.report) {
      interview.markModified("report");
    }
    await interview.save();

    await redis.set(
      `interview:${interview._id}`,
      JSON.stringify(interview),
      "EX",
      INTERVIEW_CACHE_TTL
    );

    return res.status(200).json({
      success: true,
      evaluation,
      interview,
    });
  } catch (error) {
    console.error("Submit Answer Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to submit answer",
      error: error.message,
    });
  }
};

export const endInterview = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    const { id } = req.params;

    const interview = await Interview.findOne({ _id: id, userId });
    if (!interview) {
      return res
        .status(404)
        .json({ success: false, message: "Interview not found" });
    }

    if (interview.status === "completed" && interview.report) {
      return res.status(200).json({ success: true, interview });
    }

    const report = await compileFinalReport({
      role: interview.role,
      experience: interview.experience,
      interviewType: interview.interviewType,
      difficulty: interview.difficulty,
      allQuestions: interview.questions.map((q) => q.toObject()),
    });

    interview.status = "completed";
    interview.report = report;
    interview.markModified("questions");
    if (interview.report) {
      interview.markModified("report");
    }
    await interview.save();

    await redis.set(
      `interview:${interview._id}`,
      JSON.stringify(interview),
      "EX",
      INTERVIEW_CACHE_TTL
    );

    return res.status(200).json({
      success: true,
      interview,
    });
  } catch (error) {
    console.error("End Interview Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to end interview",
      error: error.message,
    });
  }
};

export const getUserInterviews = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const interviews = await Interview.find({ userId: String(userId) })
      .sort({ createdAt: -1 })
      .select("-resumeContext");

    res.set("Cache-Control", "no-store");
    return res.status(200).json({
      success: true,
      interviews,
    });
  } catch (error) {
    console.error("Get User Interviews Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch interviews",
      error: error.message,
    });
  }
};

export const getInterviewById = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const cached = await redis.get(`interview:${id}`);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (String(parsed.userId) === String(userId)) {
        return res.status(200).json({ success: true, interview: parsed });
      }
    }

    const interview = await Interview.findOne({ _id: id, userId });
    if (!interview) {
      return res
        .status(404)
        .json({ success: false, message: "Interview not found" });
    }

    await redis.set(
      `interview:${interview._id}`,
      JSON.stringify(interview),
      "EX",
      INTERVIEW_CACHE_TTL
    );

    return res.status(200).json({
      success: true,
      interview,
    });
  } catch (error) {
    console.error("Get Interview By Id Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch interview",
      error: error.message,
    });
  }
};

export const deleteInterview = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    const { id } = req.params;

    const deleted = await Interview.findOneAndDelete({ _id: id, userId });
    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, message: "Interview not found" });
    }

    await redis.del(`interview:${id}`);

    return res.status(200).json({
      success: true,
      message: "Interview deleted",
    });
  } catch (error) {
    console.error("Delete Interview Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete interview",
      error: error.message,
    });
  }
};
