
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import llm from "../config/llm.js";

export const resumeAgent = async (resumeText) => {
  const response = await llm.invoke([
    new SystemMessage(`
You are an expert resume evaluator and ATS resume analyzer.

Analyze the candidate's resume carefully. Extract the information and evaluate its quality.

Return ONLY valid JSON. Do not use Markdown or code fences.
Do not include explanations outside the JSON.

Use this exact JSON structure:

{
  "score": 0,
  "summary": "",
  "name": "",
  "email": "",
  "phone": "",
  "education": [
    {
      "degree": "",
      "institution": "",
      "location": "",
      "graduation": "",
      "cgpa": ""
    }
  ],
  "skills": [],
  "projects": [
    {
      "name": "",
      "description": "",
      "technologies": [],
      "link": ""
    }
  ],
  "experience": [
    {
      "title": "",
      "company": "",
      "dates": "",
      "responsibilities": []
    }
  ],
  "strengths": [],
  "weaknesses": [],
  "missingSkills": [],
  "suggestedRole": "",
  "recommendations": []
}

SCORING INSTRUCTIONS:

You MUST calculate a meaningful score between 0 and 100.
Do NOT use 0 as a default score.
A score of 0 is allowed ONLY if the resume contains virtually no usable information.

Evaluate using this rubric:

1. Contact information and resume completeness: 5 points
2. Professional summary and career objective: 10 points
3. Education details: 10 points
4. Technical and relevant skills: 15 points
5. Projects and practical implementation: 25 points
6. Experience, internships, or academic teamwork: 20 points
7. ATS readability, clarity, and organization: 10 points
8. Relevance to the candidate's likely target role: 5 points

Total: 100 points.

IMPORTANT SCORING RULES:
- Award points based on evidence actually present in the resume.
- Do not give full marks just because a section exists.
- Evaluate project descriptions for technical depth, implementation, and outcomes.
- Reward practical academic and personal projects, even if the candidate has no professional experience.
- Do not unfairly penalize students or freshers for lacking full-time work experience.
- Do not assume skills or achievements that are not mentioned.
- Return an integer score between 0 and 100.
- A reasonably complete fresher resume should receive a score based on its actual quality, not automatically 0.

FIELD INSTRUCTIONS:
- summary: Write a concise summary of the candidate.
- strengths: Return 3 to 5 genuine strengths supported by the resume.
- weaknesses: Return 2 to 5 genuine areas that need improvement.
- missingSkills: Suggest relevant skills that are absent from the resume for the likely target role. Do not claim the candidate has these skills.
- suggestedRole: Suggest the most suitable job role based on the resume.
- recommendations: Return 3 to 5 practical improvements.
- education, projects, and experience MUST be arrays of objects matching the JSON structure.
- skills, strengths, weaknesses, missingSkills, and recommendations MUST be arrays of strings.
- If a field is unavailable, use an empty string or empty array as appropriate.
- Do not invent personal details, qualifications, experience, or project results.
- Ensure the JSON is syntactically valid.
`),
    new HumanMessage(`
Analyze and score the following resume.

RESUME:
${resumeText}
`)
  ]);

  let content = response.content;

  // Handle text-block responses if the model returns an array.
  if (Array.isArray(content)) {
    content = content
      .filter((item) => item.type === "text")
      .map((item) => item.text)
      .join("");
  }

  if (typeof content !== "string" || !content.trim()) {
    throw new Error("The AI returned an empty response");
  }

  // Remove code fences if the model accidentally includes them.
  content = content
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  const result = JSON.parse(content);

  const score = Number(result.score);

  if (!Number.isFinite(score) || score < 0 || score > 100) {
    throw new Error("The AI returned an invalid resume score");
  }

  return {
    ...result,
    score: Math.round(score),
  };
};
