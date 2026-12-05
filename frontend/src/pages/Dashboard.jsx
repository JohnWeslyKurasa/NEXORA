import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import api from '../utils/axios'
import Sidebar from '../components/Sidebar'
import { motion } from 'motion/react'
import {
  FiActivity,
  FiAlertCircle,
  FiArrowRight,
  FiAward,
  FiCheckCircle,
  FiFileText,
  FiPlay,
  FiPlus,
  FiRefreshCw,
  FiSidebar,
  FiStar,
  FiTrash2,
} from 'react-icons/fi'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { deleteInterview, getUserInterviews } from '../apis/interview.api'

function Dashboard({ user, setUser }) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [interviews, setInterviews] = useState([])
  const [loadingInterviews, setLoadingInterviews] = useState(true)
  const [fetchError, setFetchError] = useState('')

  const resume = useSelector((state) => state.resume?.resume)
  const navigate = useNavigate()
  const location = useLocation()

  const fetchInterviews = useCallback(async () => {
    setLoadingInterviews(true)
    setFetchError('')
    try {
      const res = await getUserInterviews()
      setInterviews(Array.isArray(res?.interviews) ? res.interviews : [])
    } catch (err) {
      console.error("Failed to fetch interviews:", err)
      setFetchError(
        err.response?.data?.message ||
          "Could not load interviews. Make sure the Interview service (port 8003) and Gateway (port 8000) are running."
      )
    } finally {
      setLoadingInterviews(false)
    }
  }, [])

  useEffect(() => {
    fetchInterviews()
  }, [fetchInterviews, location.key])

  useEffect(() => {
    const handleFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        fetchInterviews()
      }
    }
    window.addEventListener('focus', fetchInterviews)
    document.addEventListener('visibilitychange', handleFocusOrVisible)
    return () => {
      window.removeEventListener('focus', fetchInterviews)
      document.removeEventListener('visibilitychange', handleFocusOrVisible)
    }
  }, [fetchInterviews])

  const handleDelete = async (id) => {
    try {
      await deleteInterview(id)
      setInterviews((prev) => prev.filter((item) => item._id !== id))
    } catch (err) {
      console.error("Failed to delete interview:", err)
    }
  }

  const handleLogout = async () => {
    try {
      await api.post("/api/auth/logout")
      setUser(null)
      navigate("/")
    } catch (error) {
      console.log("Logout failed:", error.response?.data || error.message)
    }
  }

  const stats = useMemo(() => {
    const completed = interviews.filter((i) => i.status === "completed")
    const withReport = completed.filter((i) => i.report)

    const avgScore =
      withReport.length > 0
        ? Math.round(
            withReport.reduce(
              (sum, i) => sum + (Number(i.report?.overallScore) || 0),
              0
            ) / withReport.length
          )
        : 0

    const trendData = [...completed].reverse().map((item, idx) => ({
      name: `#${idx + 1} ${item.role?.split(" ")[0] || "Role"}`,
      score: Number(item.report?.overallScore) || 0,
      date: new Date(item.createdAt).toLocaleDateString(),
    }))

    const avgField = (field) =>
      withReport.length > 0
        ? Math.round(
            withReport.reduce(
              (sum, i) => sum + (Number(i.report?.[field]) || 0),
              0
            ) / withReport.length
          )
        : 0

    const skillData = [
      { name: "Technical", score: avgField("technicalScore") },
      { name: "Communication", score: avgField("communicationScore") },
      { name: "Problem Solving", score: avgField("problemSolvingScore") },
      { name: "Confidence", score: avgField("confidenceScore") },
    ]

    return {
      total: interviews.length,
      completedCount: completed.length,
      hasReportCount: withReport.length,
      avgScore,
      trendData,
      skillData,
    }
  }, [interviews])

  return (
    <div className='bg-[#FAFAFA] min-h-screen w-full overflow-x-hidden text-[#0A0A0A]'>
      <Sidebar
        user={user}
        onNewInterview={() => navigate("/interview")}
        onLogout={handleLogout}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <motion.main
        className={`min-h-screen min-w-0 px-4 sm:px-6 lg:px-8 py-4 md:py-6 transition-all duration-300 ${
          sidebarOpen ? "md:ml-[260px]" : "md:ml-[72px]"
        }`}
      >
        <div className="max-w-7xl mx-auto w-full min-w-0">
          {/* Top Area */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setMobileOpen(true)}
                className="md:hidden p-2 rounded-xl border border-black/10 bg-white text-black/70 hover:text-[#0A0A0A] transition-colors shrink-0 cursor-pointer"
                aria-label="Open menu"
              >
                <FiSidebar size={18} />
              </motion.button>

              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="min-w-0"
              >
                <p className="text-black/40 text-[11px] md:text-xs font-medium mb-0.5">
                  Overview
                </p>

                <h2 className="text-lg md:text-xl font-bold truncate">
                  Hello, {user?.name?.split(" ")[0] || "User"}!
                </h2>

                <p className="text-xs text-black/55">
                  Track your AI mock interviews, performance trends, and resume
                  readiness.
                </p>
              </motion.div>
            </div>

            <button
              onClick={fetchInterviews}
              disabled={loadingInterviews}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-black/10 bg-white text-xs font-semibold text-black/70 hover:text-black hover:border-black/30 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
            >
              <FiRefreshCw
                size={13}
                className={loadingInterviews ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {/* KPI Stat Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-6">
            <div className="min-w-0 rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between text-black/45 mb-2 gap-2">
                <span className="text-xs font-medium truncate">
                  Total Interviews
                </span>
                <FiActivity size={15} className="shrink-0" />
              </div>
              <p className="text-2xl font-extrabold">{stats.total}</p>
            </div>

            <div className="min-w-0 rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between text-black/45 mb-2 gap-2">
                <span className="text-xs font-medium truncate">Completed</span>
                <FiCheckCircle
                  size={15}
                  className="text-emerald-600 shrink-0"
                />
              </div>
              <p className="text-2xl font-extrabold">{stats.completedCount}</p>
            </div>

            <div className="min-w-0 rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between text-black/45 mb-2 gap-2">
                <span className="text-xs font-medium truncate">
                  Avg Interview Score
                </span>
                <FiAward size={15} className="text-amber-500 shrink-0" />
              </div>
              <p className="text-2xl font-extrabold">
                {stats.hasReportCount > 0 ? `${stats.avgScore}/100` : "—"}
              </p>
            </div>

            <div
              onClick={() => navigate("/scorer")}
              className="min-w-0 rounded-2xl border border-black/10 bg-white p-4 shadow-sm cursor-pointer hover:border-black/30 transition-all"
            >
              <div className="flex items-center justify-between text-black/45 mb-2 gap-2">
                <span className="text-xs font-medium truncate">
                  Resume ATS Score
                </span>
                <FiStar size={15} className="text-violet-600 shrink-0" />
              </div>
              <p className="text-2xl font-extrabold">
                {resume?.score !== undefined ? `${resume.score}/100` : "—"}
              </p>
            </div>
          </section>

          {/* Performance Graphs */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
            <div className="min-w-0 overflow-hidden rounded-2xl border border-black/10 bg-white p-4 sm:p-5 shadow-sm">
              <h3 className="text-sm font-bold mb-1">Interview Score Trend</h3>
              <p className="text-[11px] text-black/45 mb-4">
                Your overall score progression across completed sessions
              </p>
              {stats.trendData.length > 0 ? (
                <div className="h-56 w-full min-w-0">
                  <ResponsiveContainer width="100%" height={224} minWidth={0}>
                    <AreaChart data={stats.trendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="score"
                        stroke="#0A0A0A"
                        fill="#0A0A0A"
                        fillOpacity={0.12}
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-56 flex items-center justify-center text-center px-4 text-xs text-black/40 border border-dashed border-black/10 rounded-xl">
                  Complete at least one interview to see your score trend.
                </div>
              )}
            </div>

            <div className="min-w-0 overflow-hidden rounded-2xl border border-black/10 bg-white p-4 sm:p-5 shadow-sm">
              <h3 className="text-sm font-bold mb-1">
                Average Skill Breakdown
              </h3>
              <p className="text-[11px] text-black/45 mb-4">
                Mean competency scores across all completed interviews
              </p>
              {stats.hasReportCount > 0 ? (
                <div className="h-56 w-full min-w-0">
                  <ResponsiveContainer width="100%" height={224} minWidth={0}>
                    <BarChart data={stats.skillData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="score" fill="#0A0A0A" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-56 flex items-center justify-center text-center px-4 text-xs text-black/40 border border-dashed border-black/10 rounded-xl">
                  Complete an interview to unlock skill analytics.
                </div>
              )}
            </div>
          </section>

          {/* Interview History Section */}
          <section className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h3 className="text-sm font-bold tracking-tight">
                Your AI Interviews
              </h3>
              <button
                onClick={() => navigate("/interview")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-black text-white text-xs font-semibold hover:bg-black/85 transition-colors cursor-pointer"
              >
                <FiPlus size={14} /> New Interview
              </button>
            </div>

            {fetchError && (
              <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-medium text-red-700 min-w-0">
                  <FiAlertCircle size={16} className="shrink-0" />
                  <span>{fetchError}</span>
                </div>
                <button
                  onClick={fetchInterviews}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer shrink-0"
                >
                  <FiRefreshCw size={12} /> Retry
                </button>
              </div>
            )}

            {loadingInterviews ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-36 rounded-2xl border border-black/10 bg-black/[0.02] animate-pulse"
                  />
                ))}
              </div>
            ) : !fetchError && interviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-black/15 bg-white p-8 text-center">
                <p className="text-sm font-semibold text-black/70">
                  No interviews yet
                </p>
                <p className="text-xs text-black/45 mt-1 mb-4">
                  Start your first multi-agent AI mock interview to get instant
                  feedback and a detailed report.
                </p>
                <button
                  onClick={() => navigate("/interview")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black text-white text-xs font-semibold cursor-pointer"
                >
                  <FiPlay size={13} /> Start Mock Interview
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {interviews.map((item) => {
                  const isDone = item.status === "completed";
                  return (
                    <div
                      key={item._id}
                      className="min-w-0 rounded-2xl border border-black/10 bg-white p-5 flex flex-col justify-between gap-4 hover:border-black/30 transition-all shadow-sm"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                              isDone
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {isDone ? "Completed" : "In Progress"}
                          </span>
                          <span className="text-[11px] text-black/40">
                            {new Date(item.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        <h4 className="text-sm font-bold truncate">
                          {item.role}
                        </h4>
                        <p className="text-xs text-black/50 mt-0.5 truncate">
                          {item.interviewType} • {item.difficulty} •{" "}
                          {item.experience}
                        </p>

                        {isDone && item.report?.overallScore !== undefined && (
                          <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold bg-black/5 px-2.5 py-1 rounded-lg">
                            Score: {item.report.overallScore}/100
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-black/8">
                        <button
                          onClick={() =>
                            navigate(
                              isDone
                                ? `/interview/${item._id}/report`
                                : `/interview/${item._id}`
                            )
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-black hover:underline cursor-pointer"
                        >
                          {isDone ? (
                            <>
                              <FiFileText size={13} /> View Report
                            </>
                          ) : (
                            <>
                              <FiArrowRight size={13} /> Resume Interview
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => handleDelete(item._id)}
                          className="p-1.5 rounded-lg text-black/30 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Delete Interview"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </motion.main>
    </div>
  )
}

export default Dashboard
