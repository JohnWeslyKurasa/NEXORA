
import { useState } from "react";
import initialData from "../components/resume/initialData";
import ResumeFrom from "../components/resume/ResumeFrom";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiArrowRight,
  FiEye,
} from "react-icons/fi";
import PreviewResume from "../components/resume/PreviewResume";

const STEPS = [
  {
    step: 1,
    title: "Personal Information",
    subtitle: "Your basic contact details",
  },
  {
    step: 2,
    title: "Professional Summary",
    subtitle: "A quick intro about yourself",
  },
  {
    step: 3,
    title: "Skills",
    subtitle: "Your technical skills",
  },
  {
    step: 4,
    title: "Work Experience",
    subtitle: "Your past jobs & internships",
  },
  {
    step: 5,
    title: "Projects",
    subtitle: "Projects you have built",
  },
  {
    step: 6,
    title: "Education",
    subtitle: "Your academic background",
  },
];

const TOTAL_STEPS = STEPS.length;

function ResumeBuilder({ user, setUser }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState(initialData);
  const [showPreview, setShowPreview] = useState(false);

  const navigate = useNavigate();

  const progressPct = (currentStep / TOTAL_STEPS) * 100;

  const activeStep =
    STEPS.find((s) => s.step === currentStep) || STEPS[0];

  const isLastStep = currentStep === TOTAL_STEPS;

  const goPrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const goNext = () => {
    setCurrentStep((prev) =>
      Math.min(prev + 1, TOTAL_STEPS)
    );
  };

  if (showPreview) {
    return (
      <PreviewResume
        data={data}
        user={user}
        setUser={setUser}
        onBack={() => setShowPreview(false)}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0A0A0A]">
      {/* Navigation */}
      <motion.nav
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="sticky top-0 z-20 border-b border-black/8 bg-white/80 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-12 max-w-7xl items-center justify-between px-3 sm:px-5">
          <div
            onClick={() => navigate("/dashboard")}
            className="flex cursor-pointer items-center gap-1.5"
          >
            <span className="text-sm font-extrabold sm:text-base">
              NEXORA
            </span>

            <span className="hidden rounded bg-black/5 px-1 py-0.5 text-[10px] text-black/50 sm:block">
              Resume Builder
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowPreview(true)}
            className="flex h-8 items-center justify-center rounded-lg border border-black/15 px-2 text-black/60 transition hover:border-black/40 hover:text-[#0A0A0A]"
          >
            <FiEye size={13} />
          </button>
        </div>
      </motion.nav>

      {/* Builder Content */}
      <div className="flex-1 px-3 py-4 sm:px-6 sm:py-8">
        <div className="mx-auto w-full max-w-2xl">
          {/* Progress */}
          <div className="mb-4">
            <div className="mb-1.5 flex items-center justify-between">
              <p className="text-[10px] font-medium text-black/40">
                STEP {currentStep} OF {TOTAL_STEPS}
              </p>

              <p className="hidden text-[10px] text-black/40 sm:block">
                {Math.round(progressPct)}% complete
              </p>
            </div>

            <div className="h-1 w-full overflow-hidden rounded-full bg-black/8">
              <div
                className="h-full rounded-full bg-[#0A0A0A] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="mt-3">
              <h2 className="text-xl font-bold sm:text-2xl">
                {activeStep.title}
              </h2>

              <p className="mt-1 text-xs text-black/45 sm:text-sm">
                {activeStep.subtitle}
              </p>
            </div>
          </div>

          <div className="mb-4 border-t border-black/8" />

          {/* Step Form */}
          <ResumeFrom
            step={currentStep}
            data={data}
            setData={setData}
          />

          <div className="mb-4 mt-6 border-t border-black/8" />

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={goPrev}
              disabled={currentStep === 1}
              className={`flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-all ${
                currentStep === 1
                  ? "cursor-not-allowed border-black/8 text-black/25"
                  : "border-black/20 text-black/60 hover:border-black/40 hover:text-[#0A0A0A]"
              }`}
            >
              <FiArrowLeft size={15} />
              <span className="hidden sm:block">Previous</span>
            </button>

            {/* Step Indicators */}
            <div className="flex items-center gap-1.5">
              {STEPS.map((s) => (
                <button
                  key={s.step}
                  type="button"
                  aria-label={`Go to step ${s.step}`}
                  onClick={() => setCurrentStep(s.step)}
                  className={`rounded-full transition-all ${
                    s.step === currentStep
                      ? "h-1.5 w-4 bg-[#0A0A0A]"
                      : s.step < currentStep
                      ? "h-1.5 w-1.5 bg-black/35"
                      : "h-1.5 w-1.5 bg-black/12"
                  }`}
                />
              ))}
            </div>

            {/* Next / Preview */}
            {isLastStep ? (
              <button
                type="button"
                onClick={() => setShowPreview(true)}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/90 px-3.5 py-2 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)] backdrop-blur-2xl transition-all hover:border-white/20"
              >
                <FiEye size={15} />
                <span className="hidden sm:block">
                  Preview Resume
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={goNext}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/90 px-3.5 py-2 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)] backdrop-blur-2xl transition-all hover:border-white/20"
              >
                <span>Next</span>
                <FiArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResumeBuilder;
