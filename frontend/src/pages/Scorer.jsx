
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { useState } from "react";
import { FiAlertCircle, FiTrendingUp, FiUploadCloud, FiUser, FiZap } from "react-icons/fi";
import api from "../utils/axios";
import { useDispatch, useSelector } from "react-redux";
import { setResume } from "../redux/resumeSlice";
import {PolarAngleAxis, RadialBarChart} from "recharts"
import { RadialBar } from "recharts";
import { deductCoins } from "../apis/user.api.js";


const ScoreRing = ({ score = 0 }) => {
  const safeScore = Math.min(100, Math.max(0, Number(score) || 0));

  const color =
    safeScore >= 75
      ? "#7c3aed"
      : safeScore >= 50
      ? "#f59e0b"
      : "#ef4444";

  const data = [
    {
      value: safeScore,
      fill: color,
    },
  ];

  return (
    <div className="relative flex items-center justify-center">
      <RadialBarChart
        width={110}
        height={110}
        cx={55}
        cy={55}
        innerRadius={40}
        outerRadius={53}
        barSize={8}
        data={data}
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
          background={{ fill: "#e5e7eb" }}
          cornerRadius={8}
        />
      </RadialBarChart>

      <div className="absolute flex items-center">
        <span className="text-lg font-bold leading-none text-white">
          {safeScore}
        </span>

        <span className="mt-0.5 text-[9px] text-gray-200">
          /100
        </span>
      </div>
    </div>
  );
};


const Tag = ({ text, color }) => {
  const styles = {
    purple: "bg-purple-50 text-purple-700 border-purple-200",
    red: "bg-red-50 text-red-700 border-red-200",
    green: "bg-green-50 text-green-700 border-green-200",
    yellow: "bg-yellow-50 text-yellow-700 border-yellow-200",
  };

  return (
    <div
      className={`text-[10px] px-1.5 py-1 rounded-md border font-medium ${
        styles[color] || styles.purple
      }`}
    >
      {text}
    </div>
  );
};


const Navbar = ({ label }) => {
  const navigate = useNavigate();

  return (
    <motion.nav
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed inset-x-0 top-0 z-20 border-b border-black/8 bg-white/80 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-12 max-w-7xl items-center justify-start px-3 sm:px-5">
        <div
          onClick={() => navigate("/dashboard")}
          className="flex cursor-pointer items-center gap-1.5"
        >
          <span className="text-sm font-extrabold text-[#0A0A0A] sm:text-base">
            NEXORA
          </span>

          <span className="hidden rounded-[10px] bg-black/5 px-1.5 py-0.5 text-[10px] font-medium text-black/50 sm:block">
            {label}
          </span>
        </div>
      </div>
    </motion.nav>
  );
};

function Scorer({ user, setUser }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const dispatch=useDispatch()
  const {resume}=useSelector((state)=>state.resume)

  const uploadResume = async () => {
    if (!file) {
      alert("Please select a PDF");
      return;
    }

    if (file.type !== "application/pdf") {
      alert("Only PDF files are allowed");
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      alert("File size must be less than 20MB");
      return;
    }

    try {
      setLoading(true);

      const coinResponse = await deductCoins({
            coins: 10,
            action: "resume-scorer",
        });

        if (!coinResponse?.success) {
            alert(coinResponse?.message || "Coin deduction failed");
            return;
        }

        setUser((prev) => ({
            ...prev,
            interviewCoin: coinResponse.interviewCoin,
        }));

        console.log("Remaining coins:", coinResponse.interviewCoin);

      const formData = new FormData();
      formData.append("resume", file);

      const response = await api.post(
        "/api/resume/upload",
        formData,
        {
          withCredentials: true,
        }
      );

      dispatch(setResume(response.data?.data))

      console.log("Resume uploaded:", response.data);

      if (response.data.success) {
        alert("Resume analyzed successfully!");
      }

    } catch (error) {
      console.error("Resume upload error:", error);

      alert(
        error.response?.data?.message || "Resume upload failed"
      );

    } finally {
      setLoading(false);
    }
  };

  if(resume)return(

        <div className="min-h-screen bg-white text-[#0A0A0A]">
        <Navbar label="Resume Scorer" />

        <section className="mx-auto max-w-6xl space-y-3.5 px-3 pb-8 pt-18 sm:pt-20">

            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="mb-0.5 text-[10px] uppercase tracking-widest text-black/40">
                    Resume Analysis
                    </p>

                    <h2 className="text-lg font-bold">
                    {resume?.name}
                    </h2>
                </div>

                <button
                    onClick={() => dispatch(setResume(null))}
                    className="rounded-lg border border-black/15 px-2.5 py-1 hover:text-[#0A0A0A] text-[10px] text-black/50 transition-colors hover:border-black/35 hover:text-black sm:text-xs"
                    >
                    Re-upload
                </button>
            </div>


            <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.07 }}
            className="relative flex flex-col items-center gap-4 overflow-hidden rounded-2xl border border-white/10 bg-[#000000]/90 p-4 shadow-[0_8px_32px_rgba(0,0,0,0.2)] backdrop-blur-2xl sm:flex-row"
            >
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent" />

            <div className='relative'>
                <ScoreRing score={resume.score}/>
            </div>


            <div className="relative">

            <p className="mb-0.5 text-xs text-white/50">
                Resume Score
            </p>

            <p className="mb-1.5 text-lg font-bold text-white sm:text-xl">
                {resume.score >= 75
                ? "Strong"
                : resume.score >= 50
                ? "Average"
                : "Needs Work"}
            </p>

            <div className='flex items-center gap-1.5'>
                    <FiUser className='text-purple-400 text-xs'/>
                    <span className='text-xs text-purple-300'>{resume?.suggestedRole}</span>
             </div>

            </div>


            </motion.div>

            <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>

                    <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.07 }}
            className="relative overflow-hidden bg-[#000000]/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 sm:flex-row shadow-[0_8px_32px_rgba(0,0,0,0.2)]"
            >
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none" />



                <div className="relative flex items-center gap-1.5 mb-2.5">
                <FiAlertCircle className="text-green-400" size={14} />

                <span className="text-white text-xs font-semibold">
                    Strengths
                </span>
                </div>

                <div className="relative flex flex-wrap gap-1.5">
                {resume?.strengths?.map((s, index) => (
                    <Tag key={`${s}-${index}`} text={s} color="green" />
                ))}
                </div>


            

            </motion.div>


            
            <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.07 }}
            className="relative overflow-hidden bg-[#000000]/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 sm:flex-row shadow-[0_8px_32px_rgba(0,0,0,0.2)]"
            >
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none" />



                <div className="relative flex items-center gap-1.5 mb-2.5">
                <FiAlertCircle className="text-yellow-400" size={14} />

                <span className="text-white text-xs font-semibold">
                    Weaknesses
                </span>
                </div>

                <div className="relative flex flex-wrap gap-1.5">
                {resume?.weaknesses?.map((s, index) => (
                    <Tag key={`${s}-${index}`} text={s} color="yellow" />
                ))}
                </div>


            

            </motion.div>
            </div>

                        
            <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.09 }}
            className="relative overflow-hidden bg-[#000000]/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 sm:flex-row shadow-[0_8px_32px_rgba(0,0,0,0.2)]"
            >
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none" />



                <div className="relative flex items-center gap-1.5 mb-2.5">
                <FiZap className="text-red-400" size={14} />

                <span className="text-white text-xs font-semibold">
                    Missing Skills
                </span>
                </div>

                <div className="relative flex flex-wrap gap-1.5">
                {resume?.missingSkills?.map((s, index) => (
                    <Tag key={`${s}-${index}`} text={s} color="red" />
                ))}
                </div>


            

            </motion.div>

                <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="relative overflow-hidden bg-[#000000]/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 sm:flex-row shadow-[0_8px_32px_rgba(0,0,0,0.2)]"
            >
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none" />



                <div className="relative flex items-center gap-1.5 mb-2.5">
                <FiTrendingUp className="text-blue-400" size={14} />

                <span className="text-white text-xs font-semibold">
                    Recommendations
                </span>
                </div>

                <div className="relative flex flex-wrap gap-1.5">
                {resume?.recommendations?.map((s, index) => (
                    <Tag key={`${s}-${index}`} text={s} color="blue" />
                ))}
                </div>


            

            </motion.div>


        </section>
        </div>

  )

  return (
    <div className="min-h-screen bg-white text-[#0A0A0A]">
      <Navbar label="Resume Scorer" />



      <section className="flex min-h-screen items-center justify-center px-3 pt-18 pb-6">
        <motion.div
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-black/10 bg-[#000000]/90 p-4 shadow-[0_8px_32px_rgba(0,0,0,0.25)] backdrop-blur-2xl sm:p-6"
        >
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent" />

          <p className="relative mb-1.5 text-[10px] text-white/40">
            Step 1 of 2
          </p>

          <div className="relative mb-4 h-1 w-full rounded-full bg-white/10">
            <div className="h-1 w-1/2 rounded-full bg-white" />
          </div>

          <h2 className="relative mb-1 text-lg font-bold text-white">
            Upload Your Resume
          </h2>

          <p className="relative mb-4 text-xs text-white/45">
            We'll score it and give you actionable feedback.
          </p>

          <label
            className={`relative flex h-40 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-colors sm:h-48
              ${
                file
                  ? "border-white/40 bg-white/[0.06]"
                  : "border-white/15 bg-white/[0.03] hover:border-white/30"
              }`}
          >
            <FiUploadCloud
              className={`mb-2.5 text-4xl sm:text-5xl ${
                file ? "text-white" : "text-white/30"
              }`}
            />

            <p className="max-w-full truncate px-3 text-sm text-white/80">
              {file ? file.name : "Click or drag PDF here"}
            </p>

            <p className="mt-1 text-[10px] text-white/35">
              PDF only · Max 20MB
            </p>

            <input
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => setFile(e.target.files[0] || null)}
            />
          </label>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={uploadResume}
            disabled={!file || loading}
            className="relative mt-4 h-10 w-full rounded-xl bg-white text-xs font-semibold text-[#0A0A0A] shadow-[0_4px_14px_rgba(255,255,255,0.15)] transition-all hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? "Analyzing..." : "Analyze Resume"}
          </motion.button>
        </motion.div>
      </section>
    </div>
  );
}

export default Scorer;
