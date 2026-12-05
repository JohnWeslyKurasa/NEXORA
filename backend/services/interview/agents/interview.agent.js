import { Annotation, END, START, StateGraph } from "@langchain/langgraph";
import llm from "../config/llm.js";

const safeJsonParse = (text, fallback) => {
  try {
    const cleaned = text
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();
    return JSON.parse(cleaned);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
};

// 1. Question Generator LangGraph
const QuestionState = Annotation.Root({
  role: Annotation(),
  experience: Annotation(),
  interviewType: Annotation(),
  difficulty: Annotation(),
  resumeContext: Annotation(),
  history: Annotation(),
  questionNumber: Annotation(),
  totalQuestions: Annotation(),
  generatedQuestion: Annotation(),
  generatedTopic: Annotation(),
});

const interviewerNode = async (state) => {
  const historyText =
    state.history && state.history.length > 0
      ? state.history
          .map(
            (q, i) =>
              `Q${i + 1} (${q.topic}): ${q.question}\nCandidate Answer: ${
                q.answer || "No answer"
              }\nScore: ${q.score}/10`
          )
          .join("\n\n")
      : "No previous questions yet. This is the opening question.";

  const prompt = `You are an expert AI Interviewer conducting a ${state.difficulty} ${state.interviewType} interview for a "${state.role}" position (Experience level: ${state.experience}).
${state.resumeContext ? `Candidate Background Skills:\n${state.resumeContext}\n` : ""}
This is question ${state.questionNumber} of ${state.totalQuestions}.

Previous Q&A History:
${historyText}

Instructions:
- Ask ONE clear, focused CONCEPTUAL interview question for "${state.role}" appropriate for question #${state.questionNumber} and "${state.difficulty}" difficulty.
- Focus on core technical concepts, fundamentals, how things work under the hood, design principles, trade-offs, debugging, or scenario-based conceptual reasoning.
- Do NOT ask about the candidate's past projects, resume project details, or "tell me about a project you worked on".
- Do NOT repeat any previous question or topic.
- Keep the question concise (1-3 sentences) so it sounds natural when spoken aloud.

Return ONLY valid JSON in this exact format:
{
  "question": "Your conceptual interview question here",
  "topic": "Short 1-3 word concept name"
}`;

  const response = await llm.invoke(prompt);
  const parsed = safeJsonParse(response.content, {
    question: `Explain the core architectural principles and key performance trade-offs you consider when building a ${state.role} system.`,
    topic: "Core Concepts",
  });

  return {
    generatedQuestion: parsed.question,
    generatedTopic: parsed.topic || "Core Concepts",
  };
};

const questionGraph = new StateGraph(QuestionState)
  .addNode("interviewer", interviewerNode)
  .addEdge(START, "interviewer")
  .addEdge("interviewer", END)
  .compile();

export const generateNextQuestion = async (input) => {
  const result = await questionGraph.invoke(input);
  return {
    question: result.generatedQuestion,
    topic: result.generatedTopic,
  };
};

// 2. Evaluator + Report Compiler LangGraph
const EvaluationState = Annotation.Root({
  role: Annotation(),
  experience: Annotation(),
  interviewType: Annotation(),
  difficulty: Annotation(),
  question: Annotation(),
  topic: Annotation(),
  answer: Annotation(),
  allQuestions: Annotation(),
  isLastQuestion: Annotation(),
  evaluation: Annotation(),
  report: Annotation(),
});

const evaluatorNode = async (state) => {
  const prompt = `You are an expert technical interviewer evaluating a candidate's answer for a "${state.role}" (${state.experience}, ${state.difficulty}) interview.

Question (${state.topic}): ${state.question}
Candidate's Answer: ${state.answer || "(No answer provided)"}

Evaluate the answer objectively on a scale from 0 to 10.
Provide concise, constructive feedback (2-3 sentences) and a strong ideal answer summary (2-4 sentences).

Return ONLY valid JSON in this exact format:
{
  "score": 7,
  "feedback": "Constructive feedback here.",
  "idealAnswer": "A strong model answer here."
}`;

  const response = await llm.invoke(prompt);
  const parsed = safeJsonParse(response.content, {
    score: state.answer?.trim() ? 6 : 0,
    feedback: state.answer?.trim()
      ? "Decent attempt. Try to include more concrete technical details and examples."
      : "No answer was provided for this question.",
    idealAnswer:
      "A strong answer clearly explains the core concept, trade-offs, and a real-world example.",
  });

  const numericScore = Math.min(10, Math.max(0, Number(parsed.score) || 0));
  const evaluation = {
    score: numericScore,
    feedback: parsed.feedback,
    idealAnswer: parsed.idealAnswer,
  };

  const updatedQuestions = (state.allQuestions || []).map((q, idx, arr) =>
    idx === arr.length - 1
      ? { ...q, answer: state.answer, ...evaluation }
      : q
  );

  return {
    evaluation,
    allQuestions: updatedQuestions,
  };
};

const reportNode = async (state) => {
  const transcript = (state.allQuestions || [])
    .map(
      (q, i) =>
        `Q${i + 1} [${q.topic}] (Score: ${q.score}/10): ${q.question}\nAnswer: ${
          q.answer || "No answer"
        }\nFeedback: ${q.feedback}`
    )
    .join("\n\n");

  const prompt = `You are a Senior Hiring Manager & AI Feedback Agent compiling the final interview report for a "${state.role}" (${state.experience}, ${state.interviewType}, ${state.difficulty}) candidate.

Full Interview Transcript & Question Scores:
${transcript}

Generate a comprehensive, honest, actionable final evaluation report.
All scores must be integers from 0 to 100.
"verdict" must be one of: "Strong Hire", "Hire", "Lean Hire", or "Needs Improvement".

Return ONLY valid JSON in this exact format:
{
  "overallScore": 75,
  "technicalScore": 78,
  "communicationScore": 74,
  "problemSolvingScore": 72,
  "confidenceScore": 76,
  "summary": "2-4 sentence executive summary of the candidate's performance.",
  "strengths": ["Strength 1", "Strength 2", "Strength 3"],
  "weaknesses": ["Area to improve 1", "Area to improve 2"],
  "recommendations": ["Actionable recommendation 1", "Actionable recommendation 2", "Actionable recommendation 3"],
  "verdict": "Hire"
}`;

  const response = await llm.invoke(prompt);

  const avgOutOf10 =
    state.allQuestions && state.allQuestions.length > 0
      ? state.allQuestions.reduce((sum, q) => sum + (Number(q.score) || 0), 0) /
        state.allQuestions.length
      : 5;
  const fallbackScore = Math.round(avgOutOf10 * 10);

  const parsed = safeJsonParse(response.content, {
    overallScore: fallbackScore,
    technicalScore: fallbackScore,
    communicationScore: fallbackScore,
    problemSolvingScore: fallbackScore,
    confidenceScore: fallbackScore,
    summary:
      "The candidate completed the interview and demonstrated foundational understanding of the role.",
    strengths: ["Completed the interview session", "Clear willingness to engage"],
    weaknesses: ["Could provide deeper technical examples"],
    recommendations: [
      "Practice structured problem-solving (STAR / system breakdown)",
      "Review core concepts for the target role",
    ],
    verdict: fallbackScore >= 70 ? "Hire" : "Needs Improvement",
  });

  const clamp100 = (n) => Math.min(100, Math.max(0, Math.round(Number(n) || 0)));

  return {
    report: {
      overallScore: clamp100(parsed.overallScore),
      technicalScore: clamp100(parsed.technicalScore),
      communicationScore: clamp100(parsed.communicationScore),
      problemSolvingScore: clamp100(parsed.problemSolvingScore),
      confidenceScore: clamp100(parsed.confidenceScore),
      summary: parsed.summary || "",
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
      weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses : [],
      recommendations: Array.isArray(parsed.recommendations)
        ? parsed.recommendations
        : [],
      verdict: parsed.verdict || "Needs Improvement",
    },
  };
};

const shouldGenerateReport = (state) => {
  return state.isLastQuestion ? "generateReport" : END;
};

const evaluationGraph = new StateGraph(EvaluationState)
  .addNode("evaluator", evaluatorNode)
  .addNode("generateReport", reportNode)
  .addEdge(START, "evaluator")
  .addConditionalEdges("evaluator", shouldGenerateReport, {
    generateReport: "generateReport",
    [END]: END,
  })
  .addEdge("generateReport", END)
  .compile();

export const evaluateAnswerAndMaybeReport = async (input) => {
  const result = await evaluationGraph.invoke(input);
  return {
    evaluation: result.evaluation,
    report: result.report || null,
  };
};

const reportOnlyGraph = new StateGraph(EvaluationState)
  .addNode("generateReport", reportNode)
  .addEdge(START, "generateReport")
  .addEdge("generateReport", END)
  .compile();

export const compileFinalReport = async (input) => {
  const result = await reportOnlyGraph.invoke(input);
  return result.report;
};
