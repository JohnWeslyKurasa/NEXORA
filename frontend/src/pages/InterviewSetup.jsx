import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import {
  FiArrowLeft,
  FiBriefcase,
  FiCpu,
  FiLayers,
  FiPlay,
  FiSliders,
  FiUserCheck,
} from "react-icons/fi";
import { GiTwoCoins } from "react-icons/gi";
import Sidebar from "../components/Sidebar";
import api from "../utils/axios";
import { deductCoins } from "../apis/user.api";
import { startInterview } from "../apis/interview.api";
import maleAiVideo from "../assets/male-ai.mp4";
import femaleAiVideo from "../assets/female-ai.mp4";

const QUICK_ROLES = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Scientist",
  "DevOps Engineer",
];

const INTERVIEW_COST = 20;

function InterviewSetup({ user, setUser }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [role, setRole] = useState("Full Stack Developer");
  const [experience, setExperience] = useState("Fresher");
  const [interviewType, setInterviewType] = useState("Technical");
  const [difficulty, setDifficulty] = useState("Medium");
  const [totalQuestions, setTotalQuestions] = useState(5);
  const [avatar, setAvatar] = useState("female");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogout = async () => {
    try {
      await api.post("/api/auth/logout");
      setUser(null);
      navigate("/");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const handleStart = async (e) => {
    e.preventDefault();
    setError("");

    if (!role.trim()) {
      setError("Please enter a target job role.");
      return;
    }

    if ((user?.interviewCoin ?? 0) < INTERVIEW_COST) {
      setError(
        `You need at least ${INTERVIEW_COST} interview coins to start an interview.`
      );
      return;
    }

    setLoading(true);
    try {
      const res = await startInterview({
        role: role.trim(),
        experience,
        interviewType,
        difficulty,
        avatar,
        totalQuestions,
      });

      if (res?.interview?._id) {
        const coinRes = await deductCoins({
          coins: INTERVIEW_COST,
          action: "Start AI Interview",
        });

        if (coinRes?.interviewCoin !== undefined) {
          setUser((prev) => ({
            ...prev,
            interviewCoin: coinRes.interviewCoin,
          }));
        }

        navigate(`/interview/${res.interview._id}`);
      } else {
        setError("Could not initialize interview session.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to start interview. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#FAFAFA] min-h-screen text-[#0A0A0A]">
      <Sidebar
        user={user}
        onNewInterview={() => navigate("/interview")}
        onLogout={handleLogout}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <main
        className={`flex-1 min-h-screen px-4 sm:px-6 md:px-10 py-6 transition-all duration-300 ${
          sidebarOpen ? "md:ml-[260px]" : "md:ml-[72px]"
        }`}
      >
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => navigate("/dashboard")}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-black/50 hover:text-black mb-5 cursor-pointer"
          >
            <FiArrowLeft size={14} />
            Back to Dashboard
          </button>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-white border border-black/10 rounded-2xl p-6 md:p-8 shadow-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/8 pb-5 mb-6">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-black/50 bg-black/5 px-2.5 py-1 rounded-full mb-2">
                  <FiCpu size={12} /> Multi-Agent AI Interviewer
                </span>
                <h1 className="text-2xl font-bold tracking-tight">
                  Configure Your Mock Interview
                </h1>
                <p className="text-xs text-black/50 mt-1">
                  Tailored questions powered by your resume and LangGraph AI
                  agents.
                </p>
              </div>

              <div className="flex items-center gap-2 bg-black text-white px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0">
                <GiTwoCoins size={16} className="text-yellow-400" />
                <span>Cost: {INTERVIEW_COST} Coins</span>
              </div>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleStart} className="space-y-6">
              {/* Role */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-black/80 mb-2">
                  <FiBriefcase size={13} /> Target Job Role
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Full Stack Developer, React Engineer..."
                  className="w-full rounded-xl border border-black/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-black transition-colors"
                />
                <div className="flex flex-wrap gap-2 mt-2.5">
                  {QUICK_ROLES.map((item) => (
                    <button
                      type="button"
                      key={item}
                      onClick={() => setRole(item)}
                      className={`text-[11px] font-medium px-3 py-1 rounded-full border transition-all cursor-pointer ${
                        role === item
                          ? "bg-black text-white border-black"
                          : "bg-white text-black/60 border-black/15 hover:border-black/40"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              {/* Grid options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-black/80 mb-2">
                    <FiUserCheck size={13} /> Experience Level
                  </label>
                  <select
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="w-full rounded-xl border border-black/15 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-black"
                  >
                    <option value="Fresher">Fresher (0-1 yr)</option>
                    <option value="1-2 Years">Junior (1-2 Years)</option>
                    <option value="3-5 Years">Mid-Level (3-5 Years)</option>
                    <option value="5+ Years">Senior (5+ Years)</option>
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-black/80 mb-2">
                    <FiLayers size={13} /> Interview Type
                  </label>
                  <select
                    value={interviewType}
                    onChange={(e) => setInterviewType(e.target.value)}
                    className="w-full rounded-xl border border-black/15 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-black"
                  >
                    <option value="Technical">Technical</option>
                    <option value="Behavioral">Behavioral</option>
                    <option value="HR">HR</option>
                    <option value="Mixed">Mixed (Tech + Behavioral)</option>
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-black/80 mb-2">
                    <FiSliders size={13} /> Difficulty
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {["Easy", "Medium", "Hard"].map((lvl) => (
                      <button
                        type="button"
                        key={lvl}
                        onClick={() => setDifficulty(lvl)}
                        className={`py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          difficulty === lvl
                            ? "bg-black text-white border-black"
                            : "bg-white text-black/70 border-black/15 hover:border-black/40"
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-black/80 mb-2">
                    Number of Questions
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[3, 5, 7].map((num) => (
                      <button
                        type="button"
                        key={num}
                        onClick={() => setTotalQuestions(num)}
                        className={`py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          totalQuestions === num
                            ? "bg-black text-white border-black"
                            : "bg-white text-black/70 border-black/15 hover:border-black/40"
                        }`}
                      >
                        {num} Questions
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* AI Avatar Selection */}
              <div>
                <label className="block text-xs font-semibold text-black/80 mb-2.5">
                  Select AI Interviewer
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    {
                      id: "female",
                      name: "Aria (AI Technical Lead)",
                      video: femaleAiVideo,
                    },
                    {
                      id: "male",
                      name: "Alex (AI Principal Engineer)",
                      video: maleAiVideo,
                    },
                  ].map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setAvatar(item.id)}
                      className={`rounded-2xl border p-3 cursor-pointer transition-all ${
                        avatar === item.id
                          ? "border-black ring-2 ring-black/10 bg-black/[0.02]"
                          : "border-black/15 hover:border-black/40"
                      }`}
                    >
                      <div className="aspect-video rounded-xl overflow-hidden bg-black mb-2.5">
                        <video
                          src={item.video}
                          muted
                          loop
                          autoPlay
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold">
                          {item.name}
                        </span>
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            avatar === item.id
                              ? "border-black bg-black"
                              : "border-black/30"
                          }`}
                        >
                          {avatar === item.id && (
                            <span className="w-1.5 h-1.5 rounded-full bg-white" />
                          )}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 bg-black text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-black/85 transition-all disabled:opacity-50 cursor-pointer shadow-[0_6px_20px_rgba(0,0,0,0.2)]"
                >
                  <FiPlay size={15} />
                  {loading
                    ? "Preparing AI Interview..."
                    : "Start Interview Session"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </main>
    </div>
  );
}

export default InterviewSetup;
