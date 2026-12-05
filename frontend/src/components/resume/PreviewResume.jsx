
import { useEffect, useRef, useState } from "react";
import { FiArrowLeft } from "react-icons/fi";
import DownloadBtn from "./DownloadBtn";
import ATSTemplate from "./ATSTemplate";

function PreviewResume({ data, onBack, user, setUser }) {
  const resumeRef = useRef(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      if (window.innerWidth < 640) {
        setScale(0.42);
      } else if (window.innerWidth < 768) {
        setScale(0.58);
      } else if (window.innerWidth < 1024) {
        setScale(0.72);
      } else {
        setScale(0.9);
      }
    };

    updateScale();

    window.addEventListener("resize", updateScale);

    return () => {
      window.removeEventListener("resize", updateScale);
    };
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#0A0A0A]">
      {/* Header */}
      <div className="sticky top-0 z-20 border-b border-black/8 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h2 className="text-base font-bold sm:text-lg">
              Resume Preview
            </h2>

            <p className="mt-0.5 text-[10px] text-gray-400 sm:text-xs">
              Review your resume before downloading.
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-black/10 px-3.5 py-2 text-xs font-medium transition-all hover:bg-black/5"
            >
              <FiArrowLeft size={13} />
              <span>Back to Editor</span>
            </button>

            <DownloadBtn
              docRef={resumeRef}
              user={user}
              setUser={setUser}
            />
          </div>
        </div>
      </div>

      {/* Resume Template */}
      <div className="overflow-auto bg-[#F8F9FA] px-3 py-4 sm:px-6 sm:py-8">
        <div className="mx-auto flex justify-center">
          <div
            style={{
              transform: `scale(${scale})`,
              transformOrigin: "top center",
            }}
          >
            <div
              ref={resumeRef}
              className="rounded-md bg-white shadow-[0_0_50px_rgba(0,0,0,0.2)]"
            >
              <ATSTemplate data={data} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PreviewResume;
