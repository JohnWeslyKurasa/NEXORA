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

const RoadmapState = Annotation.Root({
  targetRole: Annotation(),
  currentLevel: Annotation(),
  durationWeeks: Annotation(),
  resumeContext: Annotation(),
  roadmapSummary: Annotation(),
  roadmapPhases: Annotation(),
});

const roadmapBuilderNode = async (state) => {
  const phaseCount = state.durationWeeks <= 4 ? 4 : state.durationWeeks <= 8 ? 4 : 6;

  const prompt = `You are an expert Career Mentor & Technical Architect.
Create a practical, step-by-step ${state.durationWeeks}-week learning roadmap for someone aiming to become a "${state.targetRole}" (Current level: ${state.currentLevel}).
${state.resumeContext ? `Candidate Resume Context:\n${state.resumeContext}\n` : ""}

Break the roadmap into ${phaseCount} clear phases covering ${state.durationWeeks} weeks total.
For each phase, include:
- weekRange (e.g. "Weeks 1-2")
- title (concise phase title)
- goal (1 sentence objective)
- topics (3-5 specific technical topics/skills)
- resources (2-3 concrete learning resources or documentation/practice sites)
- projectIdea (1 hands-on mini-project to build in this phase)

Return ONLY valid JSON in this exact format:
{
  "summary": "2-3 sentence overview of the roadmap strategy.",
  "phases": [
    {
      "weekRange": "Weeks 1-2",
      "title": "Core Foundations",
      "goal": "Master the essential building blocks.",
      "topics": ["Topic 1", "Topic 2", "Topic 3"],
      "resources": ["Official Docs", "Practice Platform"],
      "projectIdea": "Build a small project applying these concepts."
    }
  ]
}`;

  const response = await llm.invoke(prompt);
  const parsed = safeJsonParse(response.content, {
    summary: `A structured ${state.durationWeeks}-week roadmap tailored for ${state.targetRole} (${state.currentLevel} level).`,
    phases: [
      {
        weekRange: `Weeks 1-${Math.max(2, Math.floor(state.durationWeeks / 2))}`,
        title: "Core Fundamentals & Tooling",
        goal: `Build a solid foundation for ${state.targetRole}.`,
        topics: ["Core Language & Syntax", "Data Structures", "Git & Debugging"],
        resources: ["MDN / Official Docs", "LeetCode / HackerRank"],
        projectIdea: "Build a CLI or starter web app with clean architecture.",
      },
      {
        weekRange: `Weeks ${Math.max(2, Math.floor(state.durationWeeks / 2)) + 1}-${state.durationWeeks}`,
        title: "Production Projects & Interview Prep",
        goal: "Ship a portfolio project and practice mock interviews.",
        topics: ["System Design Basics", "Testing & Deployment", "Mock Interviews"],
        resources: ["System Design Primer", "FresherAI Mock Interviews"],
        projectIdea: "Deploy a full-featured portfolio project with Docker.",
      },
    ],
  });

  return {
    roadmapSummary: parsed.summary || "",
    roadmapPhases: Array.isArray(parsed.phases) ? parsed.phases : [],
  };
};

const roadmapGraph = new StateGraph(RoadmapState)
  .addNode("generateRoadmapNode", roadmapBuilderNode)
  .addEdge(START, "generateRoadmapNode")
  .addEdge("generateRoadmapNode", END)
  .compile();

export const generateRoadmapPlan = async (input) => {
  const result = await roadmapGraph.invoke(input);
  return {
    summary: result.roadmapSummary,
    phases: result.roadmapPhases,
  };
};
