import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "motion/react";
import {
  FiCheckCircle,
  FiMic,
  FiMicOff,
  FiPhoneOff,
  FiSend,
  FiVideo,
  FiVideoOff,
  FiVolume2,
  FiVolumeX,
} from "react-icons/fi";
import {
  endInterview,
  getInterviewById,
  submitAnswer,
} from "../apis/interview.api";
import maleAiVideo from "../assets/male-ai.mp4";
import femaleAiVideo from "../assets/female-ai.mp4";

function InterviewRoom() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [ending, setEnding] = useState(false);
  const [answer, setAnswer] = useState("");
  const [interimText, setInterimText] = useState("");
  const [lastFeedback, setLastFeedback] = useState(null);
  const [actionError, setActionError] = useState("");

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [camEnabled, setCamEnabled] = useState(false);

  const aiVideoRef = useRef(null);
  const userVideoRef = useRef(null);
  const streamRef = useRef(null);
  const recognitionRef = useRef(null);
  const shouldListenRef = useRef(false);
  const interimTextRef = useRef("");

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await getInterviewById(id);
        if (res?.interview) {
          if (res.interview.status === "completed") {
            navigate(`/interview/${id}/report`, { replace: true });
            return;
          }
          setInterview(res.interview);
        }
      } catch (err) {
        console.error("Failed to load interview:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSession();

    return () => {
      shouldListenRef.current = false;
      window.speechSynthesis?.cancel();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [id, navigate]);

  const currentQuestion =
    interview?.questions?.[interview?.currentQuestionIndex || 0];

  // Speak question aloud when it changes
  const speakQuestion = (text) => {
    if (!voiceEnabled || !text || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.onstart = () => {
      setIsSpeaking(true);
      aiVideoRef.current?.play().catch(() => {});
    };
    utterance.onend = () => {
      setIsSpeaking(false);
      aiVideoRef.current?.pause();
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
    };
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (currentQuestion?.question) {
      speakQuestion(currentQuestion.question);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQuestion?.question]);

  const toggleCamera = async () => {
    if (camEnabled) {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setCamEnabled(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (userVideoRef.current) {
        userVideoRef.current.srcObject = stream;
      }
      setCamEnabled(true);
    } catch {
      setCamEnabled(false);
    }
  };

  const stopMic = () => {
    shouldListenRef.current = false;
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    if (interimTextRef.current.trim()) {
      const pending = interimTextRef.current.trim();
      setAnswer((prev) => (prev ? `${prev.trim()} ${pending}` : pending));
      interimTextRef.current = "";
      setInterimText("");
    }
    setIsListening(false);
  };

  const toggleMic = async () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setActionError(
        "Speech recognition is not supported in this browser. Use Chrome/Edge or type your answer."
      );
      return;
    }

    if (isListening) {
      stopMic();
      return;
    }

    setActionError("");
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);

    // Ensure microphone permission is granted before starting SpeechRecognition
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const audioStream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        audioStream.getTracks().forEach((t) => t.stop());
      } catch {
        setActionError(
          "Microphone access was blocked. Please allow microphone permission in your browser address bar."
        );
        return;
      }
    }

    const startRecognition = () => {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onresult = (event) => {
        let finalChunk = "";
        let interimChunk = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0]?.transcript || "";
          if (event.results[i].isFinal) {
            finalChunk += transcript + " ";
          } else {
            interimChunk += transcript;
          }
        }

        if (finalChunk.trim()) {
          setAnswer((prev) =>
            prev ? `${prev.trim()} ${finalChunk.trim()}` : finalChunk.trim()
          );
        }

        interimTextRef.current = interimChunk;
        setInterimText(interimChunk);
      };

      recognition.onerror = (event) => {
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setActionError(
            "Microphone permission denied. Please enable mic access in browser settings."
          );
          shouldListenRef.current = false;
          setIsListening(false);
        } else if (event.error === "audio-capture") {
          setActionError("No microphone detected. Please check your audio device.");
          shouldListenRef.current = false;
          setIsListening(false);
        } else if (event.error === "network") {
          setActionError(
            "Browser speech recognition requires internet access (Chrome speech service). You can also type your answer."
          );
          shouldListenRef.current = false;
          setIsListening(false);
        }
      };

      recognition.onend = () => {
        if (interimTextRef.current.trim()) {
          const pending = interimTextRef.current.trim();
          setAnswer((prev) => (prev ? `${prev.trim()} ${pending}` : pending));
          interimTextRef.current = "";
          setInterimText("");
        }
        if (shouldListenRef.current) {
          try {
            startRecognition();
          } catch {
            shouldListenRef.current = false;
            setIsListening(false);
          }
        } else {
          setIsListening(false);
        }
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch {
        shouldListenRef.current = false;
        setIsListening(false);
      }
    };

    shouldListenRef.current = true;
    setIsListening(true);
    startRecognition();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const pendingInterim = interimTextRef.current.trim();
    const fullAnswer = pendingInterim
      ? answer.trim()
        ? `${answer.trim()} ${pendingInterim}`
        : pendingInterim
      : answer;

    if (isListening) {
      stopMic();
    }
    window.speechSynthesis?.cancel();

    setSubmitting(true);
    setActionError("");
    try {
      const res = await submitAnswer(id, fullAnswer);
      if (res?.evaluation) {
        setLastFeedback(res.evaluation);
      }
      if (res?.interview?.status === "completed") {
        navigate(`/interview/${id}/report`);
        return;
      }
      setInterview(res.interview);
      setAnswer("");
      interimTextRef.current = "";
      setInterimText("");
    } catch (err) {
      console.error("Failed to submit answer:", err);
      setActionError(
        err.response?.data?.message ||
          "Failed to submit answer. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEndEarly = async () => {
    if (ending) return;
    setEnding(true);
    setActionError("");
    window.speechSynthesis?.cancel();
    try {
      await endInterview(id);
      navigate(`/interview/${id}/report`);
    } catch (err) {
      console.error("Failed to end interview:", err);
      setActionError(
        err.response?.data?.message ||
          "Failed to end interview. Please try again."
      );
      setEnding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center">
        <div className="text-sm font-medium animate-pulse">
          Connecting to AI Interviewer...
        </div>
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col items-center justify-center gap-3">
        <p className="text-sm text-white/70">Interview session not found.</p>
        <button
          onClick={() => navigate("/dashboard")}
          className="px-4 py-2 rounded-lg bg-white text-black text-xs font-semibold cursor-pointer"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const progressPercent = Math.round(
    (((interview.currentQuestionIndex || 0) + 1) / interview.totalQuestions) *
      100
  );

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-white flex flex-col">
      {/* Top Bar */}
      <header className="h-14 border-b border-white/10 px-4 md:px-8 flex items-center justify-between bg-black/40 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <div>
            <h1 className="text-sm font-bold leading-tight">
              {interview.role} Interview
            </h1>
            <p className="text-[11px] text-white/50">
              {interview.interviewType} • {interview.difficulty} •{" "}
              {interview.experience}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-block text-xs text-white/70 font-medium">
            Question {(interview.currentQuestionIndex || 0) + 1} of{" "}
            {interview.totalQuestions}
          </span>

          <button
            onClick={() => {
              const next = !voiceEnabled;
              setVoiceEnabled(next);
              if (!next) window.speechSynthesis?.cancel();
            }}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
            title={voiceEnabled ? "Mute AI Voice" : "Enable AI Voice"}
          >
            {voiceEnabled ? <FiVolume2 size={16} /> : <FiVolumeX size={16} />}
          </button>

          <button
            onClick={toggleCamera}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
            title={camEnabled ? "Turn Off Camera" : "Turn On Camera"}
          >
            {camEnabled ? <FiVideo size={16} /> : <FiVideoOff size={16} />}
          </button>

          <button
            onClick={handleEndEarly}
            disabled={ending}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            <FiPhoneOff size={13} />
            {ending ? "Finishing..." : "End"}
          </button>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="w-full h-1 bg-white/10">
        <div
          className="h-full bg-white transition-all duration-500"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: AI Avatar + Candidate Cam */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black aspect-video shadow-2xl">
            <video
              ref={aiVideoRef}
              src={interview.avatar === "male" ? maleAiVideo : femaleAiVideo}
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-medium">
              <span
                className={`w-2 h-2 rounded-full ${
                  isSpeaking ? "bg-emerald-400 animate-ping" : "bg-white/40"
                }`}
              />
              <span>
                {interview.avatar === "male" ? "Alex (AI)" : "Aria (AI)"}
                {isSpeaking ? " • Speaking..." : ""}
              </span>
            </div>
          </div>

          {/* Optional Candidate Cam */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 flex items-center justify-between">
            {camEnabled ? (
              <video
                ref={userVideoRef}
                autoPlay
                muted
                playsInline
                className="w-full aspect-video rounded-xl object-cover"
              />
            ) : (
              <div className="w-full py-6 text-center text-xs text-white/40">
                Camera is off. Click the camera icon above to preview video.
              </div>
            )}
          </div>

          {/* Last Question Instant Feedback */}
          {lastFeedback && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <FiCheckCircle size={13} /> Previous Answer Evaluated
                </span>
                <span className="text-xs font-bold text-white bg-emerald-500/20 px-2 py-0.5 rounded-md">
                  {lastFeedback.score}/10
                </span>
              </div>
              <p className="text-xs text-white/80 leading-relaxed">
                {lastFeedback.feedback}
              </p>
            </motion.div>
          )}
        </div>

        {/* Right: Active Question + Answer Box */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-4 bg-white/[0.03] border border-white/10 rounded-2xl p-5 md:p-6">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/10 text-white/80">
                {currentQuestion?.topic || "Interview Question"}
              </span>
              <button
                type="button"
                onClick={() => speakQuestion(currentQuestion?.question)}
                className="text-xs text-white/60 hover:text-white underline cursor-pointer"
              >
                Replay Audio
              </button>
            </div>

            <motion.h2
              key={currentQuestion?.question}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-lg md:text-xl font-semibold leading-relaxed text-white"
            >
              {currentQuestion?.question}
            </motion.h2>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3 mt-4">
            {actionError && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
                {actionError}
              </div>
            )}
            <div className="relative">
              <textarea
                rows={6}
                value={
                  interimText
                    ? answer
                      ? `${answer.trim()} ${interimText}`
                      : interimText
                    : answer
                }
                onChange={(e) => {
                  interimTextRef.current = "";
                  setInterimText("");
                  setAnswer(e.target.value);
                }}
                placeholder="Type your answer here or click the microphone button to speak..."
                className="w-full rounded-xl bg-black/50 border border-white/15 p-4 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/50 resize-none"
              />
              {isListening && (
                <p className="mt-1.5 text-[11px] text-emerald-400">
                  Listening... speak clearly into your microphone.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={toggleMic}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isListening
                    ? "bg-red-500 text-white animate-pulse"
                    : "bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {isListening ? <FiMicOff size={15} /> : <FiMic size={15} />}
                {isListening ? "Stop Recording" : "Speak Answer"}
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-white text-black text-xs font-bold hover:bg-white/90 transition-all disabled:opacity-50 cursor-pointer"
              >
                <FiSend size={14} />
                {submitting
                  ? "Evaluating..."
                  : (interview.currentQuestionIndex || 0) + 1 >=
                    interview.totalQuestions
                  ? "Submit & View Report"
                  : "Submit & Next Question"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default InterviewRoom;
