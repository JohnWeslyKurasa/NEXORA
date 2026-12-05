import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "motion/react";
import {
  FiAlertTriangle,
  FiArrowLeft,
  FiAward,
  FiCheckCircle,
  FiPrinter,
  FiTrendingUp,
} from "react-icons/fi";
import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getInterviewById } from "../apis/interview.api";

const VerdictBadge = ({ verdict }) => {
  const styles = {
    "Strong Hire": "bg-emerald-100 text-emerald-800 border-emerald-200",
    Hire: "bg-blue-100 text-blue-800 border-blue-200",
    "Lean Hire": "bg-amber-100 text-amber-800 border-amber-200",
    "Needs Improvement": "bg-red-100 text-red-800 border-red-200",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
        styles[verdict] || "bg-black/5 text-black border-black/10"
      }`}
    >
      <FiAward size={13} />
      {verdict || "Completed"}
    </span>
  );
};

function InterviewReport() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReport = async () => {
      try {
        const res = await getInterviewById(id);
        setInterview(res?.interview || null);
      } catch (err) {
        console.error("Failed to fetch interview report:", err);
      } finally {
        setLoading(false);
      }
    };
    loadReport();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center text-sm font-medium text-black/60">
        Generating your AI Interview Report...
      </div>
    );
  }

  if (!interview || !interview.report) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex flex-col items-center justify-center gap-3">
        <p className="text-sm text-black/60">Interview report not available.</p>
        <button
          onClick={() => navigate("/dashboard")}
          className="px-4 py-2 rounded-lg bg-black text-white text-xs font-semibold cursor-pointer"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const { report, questions = [] } = interview;
  const overall = Math.min(100, Math.max(0, Number(report.overallScore) || 0));

  const ringData = [
    {
      value: overall,
      fill: overall >= 75 ? "#10b981" : overall >= 50 ? "#f59e0b" : "#ef4444",
    },
  ];

  const breakdownData = [
    { name: "Technical", score: report.technicalScore || 0 },
    { name: "Communication", score: report.communicationScore || 0 },
    { name: "Problem Solving", score: report.problemSolvingScore || 0 },
    { name: "Confidence", score: report.confidenceScore || 0 },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#0A0A0A] py-8 px-4 sm:px-6 md:px-10">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Controls */}
        <div className="flex items-center justify-between print:hidden">
          <button
            onClick={() => navigate("/dashboard")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-black/60 hover:text-black cursor-pointer"
          >
            <FiArrowLeft size={14} /> Back to Dashboard
          </button>

          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black text-white text-xs font-semibold hover:bg-black/85 cursor-pointer"
          >
            <FiPrinter size={14} /> Print / Save PDF
          </button>
        </div>

        {/* Header & Score Overview */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-black/10 rounded-2xl p-6 md:p-8 shadow-sm"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <VerdictBadge verdict={report.verdict} />
                <span className="text-xs text-black/50">
                  {new Date(interview.createdAt).toLocaleDateString()}
                </span>
              </div>

              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                {interview.role} — Interview Report
              </h1>

              <p className="text-xs text-black/50">
                {interview.interviewType} • {interview.difficulty} •{" "}
                {interview.experience}
              </p>

              <p className="text-sm text-black/75 leading-relaxed pt-2">
                {report.summary}
              </p>
            </div>

            {/* Overall Score Ring */}
            <div className="flex flex-col items-center justify-center bg-black text-white rounded-2xl p-5 shrink-0 min-w-[170px]">
              <div className="relative flex items-center justify-center">
                <RadialBarChart
                  width={120}
                  height={120}
                  cx={60}
                  cy={60}
                  innerRadius={44}
                  outerRadius={58}
                  barSize={9}
                  data={ringData}
                  startAngle={90}
                  endAngle={-270}
                >
                  <PolarAngleAxis
                    type="number"
                    domain={[0, 100]}
                    tick={false}
                  />
                  <RadialBar
                    dataKey="value"
                    background={{ fill: "#27272a" }}
                    cornerRadius={8}
                  />
                </RadialBarChart>
                <div className="absolute flex flex-col items-center">
                  <span className="text-2xl font-extrabold">{overall}</span>
                  <span className="text-[10px] text-white/50">/ 100</span>
                </div>
              </div>
              <span className="text-xs font-semibold text-white/80 mt-1">
                Overall Score
              </span>
            </div>
          </div>
        </motion.div>

        {/* Competency Breakdown Chart */}
        <div className="min-w-0 overflow-hidden bg-white border border-black/10 rounded-2xl p-6 shadow-sm">
          <h2 className="text-sm font-bold mb-4">Competency Breakdown</h2>
          <div className="h-60 w-full min-w-0">
            <ResponsiveContainer width="100%" height={240} minWidth={0}>
              <BarChart data={breakdownData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="score" fill="#0A0A0A" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Strengths, Weaknesses, Recommendations */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-black/10 rounded-2xl p-5 shadow-sm">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-emerald-700 mb-3">
              <FiCheckCircle size={15} /> Strengths
            </h3>
            <ul className="space-y-2 text-xs text-black/75">
              {(report.strengths || []).map((s, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-emerald-600 font-bold">•</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-black/10 rounded-2xl p-5 shadow-sm">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-amber-700 mb-3">
              <FiAlertTriangle size={15} /> Areas to Improve
            </h3>
            <ul className="space-y-2 text-xs text-black/75">
              {(report.weaknesses || []).map((w, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-amber-600 font-bold">•</span>
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-black/10 rounded-2xl p-5 shadow-sm">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-black mb-3">
              <FiTrendingUp size={15} /> Recommendations
            </h3>
            <ul className="space-y-2 text-xs text-black/75">
              {(report.recommendations || []).map((r, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-black font-bold">•</span>
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Question-by-Question Review */}
        <div className="bg-white border border-black/10 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold">Question-by-Question Review</h2>
          {questions.map((q, idx) => (
            <div
              key={idx}
              className="border border-black/10 rounded-xl p-4 space-y-2.5 bg-[#FAFAFA]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-black/50">
                  Question {idx + 1} • {q.topic}
                </span>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-black text-white">
                  {q.score ?? 0} / 10
                </span>
              </div>

              <p className="text-sm font-semibold">{q.question}</p>

              <div className="text-xs bg-white border border-black/8 rounded-lg p-3">
                <span className="font-semibold text-black/60 block mb-1">
                  Your Answer:
                </span>
                <p className="text-black/80">
                  {q.answer || "(No answer provided)"}
                </p>
              </div>

              {q.feedback && (
                <div className="text-xs bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                  <span className="font-semibold text-emerald-800 block mb-1">
                    AI Feedback:
                  </span>
                  <p className="text-emerald-900">{q.feedback}</p>
                </div>
              )}

              {q.idealAnswer && (
                <div className="text-xs bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <span className="font-semibold text-blue-800 block mb-1">
                    Ideal Answer:
                  </span>
                  <p className="text-blue-900">{q.idealAnswer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default InterviewReport;
