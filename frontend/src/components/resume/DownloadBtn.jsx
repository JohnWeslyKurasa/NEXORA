
import { FiDownload } from "react-icons/fi";
import { useReactToPrint } from "react-to-print";
import { deductCoins } from "../../apis/user.api.js";

function DownloadBtn({ docRef, user, setUser }) {
  const handlePdf = useReactToPrint({
    contentRef: docRef,
    documentTitle: "NEXORA Resume",
  });

  const handleDownload = async () => {
    try {
      if (!user || typeof setUser !== "function") {
        alert("User information is not available");
        return;
      }

      const coinResponse = await deductCoins({
        coins: 10,
        action: "resume-builder",
      });

      if (!coinResponse?.success) {
        alert(coinResponse?.message || "Coin deduction failed");
        return;
      }

      setUser((prev) => ({
        ...prev,
        interviewCoin: Number(coinResponse.interviewCoin),
      }));

      console.log("Previous user:", user);
      console.log("New coin balance:", coinResponse.interviewCoin);

      handlePdf();
    } catch (error) {
      console.error("Download error:", error);
      alert(error.response?.data?.message || "Download failed");
    }
  };

  return (
    <button
      onClick={handleDownload}
      type="button"
      className="flex items-center gap-2 rounded-lg bg-black px-3 py-2 text-xs text-white transition-all hover:bg-black/80"
    >
      <FiDownload size={15} />
      Download PDF
    </button>
  );
}

export default DownloadBtn;
