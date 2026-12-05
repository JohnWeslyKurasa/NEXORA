import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import {
  FiBookOpen,
  FiCode,
  FiCompass,
  FiMap,
  FiPlus,
  FiSidebar,
  FiTrash2,
} from "react-icons/fi";
import { GiTwoCoins } from "react-icons/gi";
import Sidebar from "../components/Sidebar";
import api from "../utils/axios";
import { deductCoins } from "../apis/user.api";
import {
  deleteRoadmap,
  generateRoadmap,
  getUserRoadmaps,
} from "../apis/roadmap.api";

const ROADMAP_COST = 10;

function Roadmap({ user, setUser }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [targetRole, setTargetRole] = useState("Full Stack Developer");
  const [currentLevel, setCurrentLevel] = useState("Beginner");
  const [durationWeeks, setDurationWeeks] = useState(8);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const [roadmaps, setRoadmaps] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loadingList, setLoadingList] = useState(true);

  useEffect(() => {
    const loadRoadmaps = async () => {
      try {
        const res = await getUserRoadmaps();
        const list = res?.roadmaps || [];
        setRoadmaps(list);
        if (list.length > 0) setSelected(list[0]);
      } catch (err) {
        console.error("Failed to fetch roadmaps:", err);
      } finally {
        setLoadingList(false);
      }
    };
    loadRoadmaps();
  }, []);

  const handleLogout = async () => {
    try {
      await api.post("/api/auth/logout");
      setUser(null);
      navigate("/");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError("");

    if (!targetRole.trim()) {
      setError("Please enter a target role.");
      return;
    }

    if ((user?.interviewCoin ?? 0) < ROADMAP_COST) {
      setError(`You need at least ${ROADMAP_COST} coins to generate a roadmap.`);
      return;
    }

    setGenerating(true);
    try {
      const res = await generateRoadmap({
        targetRole: targetRole.trim(),
        currentLevel,
        durationWeeks,
      });

      if (res?.roadmap) {
        const coinRes = await deductCoins({
          coins: ROADMAP_COST,
          action: "Generate AI Roadmap",
        });
        if (coinRes?.interviewCoin !== undefined) {
          setUser((prev) => ({
            ...prev,
            interviewCoin: coinRes.interviewCoin,
          }));
        }

        setRoadmaps((prev) => [res.roadmap, ...prev]);
        setSelected(res.roadmap);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to generate roadmap."
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteRoadmap(id);
      const updated = roadmaps.filter((r) => r._id !== id);
      setRoadmaps(updated);
      if (selected?._id === id) {
        setSelected(updated[0] || null);
      }
    } catch (err) {
      console.error("Delete roadmap error:", err);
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
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="md:hidden text-black/50 hover:text-black"
              >
                <FiSidebar size={18} />
              </button>
              <div>
                <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                  <FiMap size={20} /> AI Roadmap Builder
                </h1>
                <p className="text-xs text-black/50 mt-0.5">
                  Personalized week-by-week learning path tailored to your
                  resume and target role.
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 bg-black text-white px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 self-start">
              <GiTwoCoins size={15} className="text-yellow-400" />
              Cost: {ROADMAP_COST} Coins
            </div>
          </div>

          {/* Generator Form */}
          <form
            onSubmit={handleGenerate}
            className="bg-white border border-black/10 rounded-2xl p-5 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
          >
            <div className="md:col-span-5">
              <label className="block text-xs font-semibold text-black/70 mb-1.5">
                Target Role
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Backend Engineer, AI/ML Engineer"
                className="w-full rounded-xl border border-black/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-black"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-black/70 mb-1.5">
                Current Level
              </label>
              <select
                value={currentLevel}
                onChange={(e) => setCurrentLevel(e.target.value)}
                className="w-full rounded-xl border border-black/15 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-black"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-black/70 mb-1.5">
                Duration
              </label>
              <select
                value={durationWeeks}
                onChange={(e) => setDurationWeeks(Number(e.target.value))}
                className="w-full rounded-xl border border-black/15 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-black"
              >
                <option value={4}>4 Weeks</option>
                <option value={8}>8 Weeks</option>
                <option value={12}>12 Weeks</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={generating}
                className="w-full inline-flex items-center justify-center gap-1.5 bg-black text-white px-4 py-2.5 rounded-xl text-xs font-semibold hover:bg-black/85 transition-all disabled:opacity-50 cursor-pointer"
              >
                <FiPlus size={14} />
                {generating ? "Building..." : "Generate"}
              </button>
            </div>

            {error && (
              <div className="md:col-span-12 text-xs text-red-600 font-medium">
                {error}
              </div>
            )}
          </form>

          {/* Saved Roadmaps + Detail View */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* List */}
            <div className="lg:col-span-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-black/40">
                Your Roadmaps
              </h2>
              {loadingList ? (
                <div className="h-32 rounded-2xl border border-black/10 bg-black/[0.02] animate-pulse" />
              ) : roadmaps.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-black/15 p-6 text-center text-xs text-black/50">
                  No roadmaps yet. Generate your first roadmap above!
                </div>
              ) : (
                roadmaps.map((item) => (
                  <div
                    key={item._id}
                    onClick={() => setSelected(item)}
                    className={`rounded-2xl border p-4 cursor-pointer transition-all flex items-start justify-between gap-2 ${
                      selected?._id === item._id
                        ? "border-black bg-black text-white shadow-md"
                        : "border-black/10 bg-white hover:border-black/30"
                    }`}
                  >
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold truncate">
                        {item.targetRole}
                      </h3>
                      <p
                        className={`text-[11px] mt-0.5 ${
                          selected?._id === item._id
                            ? "text-white/60"
                            : "text-black/50"
                        }`}
                      >
                        {item.currentLevel} • {item.durationWeeks} Weeks
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(item._id);
                      }}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        selected?._id === item._id
                          ? "text-white/50 hover:text-red-300"
                          : "text-black/30 hover:text-red-600"
                      }`}
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Detail Timeline */}
            <div className="lg:col-span-8">
              {selected ? (
                <motion.div
                  key={selected._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white border border-black/10 rounded-2xl p-6 shadow-sm space-y-5"
                >
                  <div className="border-b border-black/10 pb-4">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-black text-white">
                        {selected.durationWeeks} Weeks
                      </span>
                      <span className="text-xs text-black/50">
                        {selected.currentLevel}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold">{selected.targetRole}</h2>
                    {selected.summary && (
                      <p className="text-xs text-black/65 mt-1.5 leading-relaxed">
                        {selected.summary}
                      </p>
                    )}
                  </div>

                  <div className="space-y-4">
                    {(selected.phases || []).map((phase, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-black/10 bg-[#FAFAFA] p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-black">
                            {phase.weekRange} — {phase.title}
                          </span>
                        </div>
                        {phase.goal && (
                          <p className="text-xs text-black/65 flex items-center gap-1.5">
                            <FiCompass size={13} className="shrink-0" />
                            {phase.goal}
                          </p>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          <div className="bg-white border border-black/8 rounded-lg p-3">
                            <span className="font-semibold flex items-center gap-1.5 mb-1.5">
                              <FiCode size={13} /> Topics to Master
                            </span>
                            <ul className="space-y-1 text-black/75">
                              {(phase.topics || []).map((t, i) => (
                                <li key={i}>• {t}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="bg-white border border-black/8 rounded-lg p-3">
                            <span className="font-semibold flex items-center gap-1.5 mb-1.5">
                              <FiBookOpen size={13} /> Resources
                            </span>
                            <ul className="space-y-1 text-black/75">
                              {(phase.resources || []).map((r, i) => (
                                <li key={i}>• {r}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {phase.projectIdea && (
                          <div className="text-xs bg-black text-white rounded-lg px-3.5 py-2.5">
                            <span className="font-bold">Project Idea: </span>
                            <span className="text-white/85">
                              {phase.projectIdea}
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <div className="bg-white border border-black/10 rounded-2xl p-10 text-center text-xs text-black/50">
                  Select or generate a roadmap to view the week-by-week plan.
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Roadmap;
