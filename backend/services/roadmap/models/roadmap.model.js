import mongoose from "mongoose";

const phaseSchema = new mongoose.Schema(
  {
    weekRange: { type: String, required: true },
    title: { type: String, required: true },
    goal: { type: String, default: "" },
    topics: [{ type: String }],
    resources: [{ type: String }],
    projectIdea: { type: String, default: "" },
  },
  { _id: false }
);

const roadmapSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    targetRole: {
      type: String,
      required: true,
    },
    currentLevel: {
      type: String,
      default: "Beginner",
    },
    durationWeeks: {
      type: Number,
      default: 8,
    },
    summary: {
      type: String,
      default: "",
    },
    phases: [phaseSchema],
  },
  { timestamps: true }
);

const Roadmap = mongoose.model("Roadmap", roadmapSchema);
export default Roadmap;
