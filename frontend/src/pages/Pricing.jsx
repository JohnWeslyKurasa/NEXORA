import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import {
  FiCheck,
  FiCreditCard,
  FiSidebar,
  FiZap,
} from "react-icons/fi";
import { GiTwoCoins } from "react-icons/gi";
import Sidebar from "../components/Sidebar";
import api from "../utils/axios";
import {
  createBillingOrder,
  getBillingHistory,
  getBillingPlans,
  verifyBillingPayment,
} from "../apis/billing.api";

function Pricing({ user, setUser }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [plans, setPlans] = useState([]);
  const [history, setHistory] = useState([]);
  const [buyingPlan, setBuyingPlan] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [plansRes, historyRes] = await Promise.all([
          getBillingPlans(),
          getBillingHistory(),
        ]);
        setPlans(plansRes?.plans || []);
        setHistory(historyRes?.transactions || []);
      } catch (err) {
        console.error("Failed to load billing data:", err);
      }
    };
    loadData();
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

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handlePurchase = async (plan) => {
    setError("");
    setMessage("");
    setBuyingPlan(plan.id);

    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        setError("Failed to load Razorpay Checkout SDK. Check your connection.");
        setBuyingPlan(null);
        return;
      }

      const orderRes = await createBillingOrder(plan.id);
      const order = orderRes?.order;
      if (!order || !order.keyId || !order.orderId) {
        throw new Error("Could not create Razorpay order");
      }

      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "NEXORA",
        description: `${plan.name} (${plan.coins} Interview Coins)`,
        order_id: order.orderId,
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
        },
        theme: {
          color: "#000000",
        },
        modal: {
          ondismiss: () => {
            setBuyingPlan(null);
          },
        },
        handler: async (response) => {
          try {
            const verifyRes = await verifyBillingPayment({
              razorpay_order_id: response.razorpay_order_id || order.orderId,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (verifyRes?.interviewCoin !== undefined) {
              setUser((prev) => ({
                ...prev,
                interviewCoin: verifyRes.interviewCoin,
              }));
            }
            if (verifyRes?.transaction) {
              setHistory((prev) => [verifyRes.transaction, ...prev]);
            }
            setMessage(`Successfully added ${plan.coins} Interview Coins!`);
          } catch (verifyErr) {
            setError(
              verifyErr.response?.data?.message ||
                "Payment verification failed. Please contact support."
            );
          } finally {
            setBuyingPlan(null);
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (resp) => {
        setError(
          resp.error?.description || "Razorpay payment failed. Please try again."
        );
        setBuyingPlan(null);
      });
      rzp.open();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Payment failed. Please try again."
      );
      setBuyingPlan(null);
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
        <div className="max-w-5xl mx-auto space-y-8">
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
                  <FiCreditCard size={20} /> Interview Coins & Billing
                </h1>
                <p className="text-xs text-black/50 mt-0.5">
                  Top up your Interview Coins for AI mock interviews, resume
                  scoring, and learning roadmaps.
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 bg-black text-white px-4 py-2 rounded-xl text-xs font-semibold shrink-0 self-start">
              <GiTwoCoins size={16} className="text-yellow-400" />
              Balance: {user?.interviewCoin ?? 0} Coins
            </div>
          </div>

          {message && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
              {message}
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          {/* Plans Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {plans.map((plan) => (
              <motion.div
                key={plan.id}
                whileHover={{ y: -3 }}
                className={`rounded-2xl border p-6 flex flex-col justify-between gap-5 transition-all ${
                  plan.popular
                    ? "border-black bg-black text-white shadow-xl"
                    : "border-black/10 bg-white shadow-sm"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-base font-bold">{plan.name}</h2>
                    {plan.popular && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white text-black">
                        Popular
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-3xl font-extrabold">
                      ₹{plan.amount}
                    </span>
                    <span
                      className={`text-xs ${
                        plan.popular ? "text-white/50" : "text-black/45"
                      }`}
                    >
                      / one-time
                    </span>
                  </div>

                  <p
                    className={`text-xs mb-4 ${
                      plan.popular ? "text-white/70" : "text-black/60"
                    }`}
                  >
                    {plan.description}
                  </p>

                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      <FiCheck
                        size={14}
                        className={
                          plan.popular ? "text-emerald-400" : "text-emerald-600"
                        }
                      />
                      <span>{plan.coins} Interview Coins</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FiCheck
                        size={14}
                        className={
                          plan.popular ? "text-emerald-400" : "text-emerald-600"
                        }
                      />
                      <span>Never expires</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handlePurchase(plan)}
                  disabled={buyingPlan === plan.id}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 ${
                    plan.popular
                      ? "bg-white text-black hover:bg-white/90"
                      : "bg-black text-white hover:bg-black/85"
                  }`}
                >
                  <FiZap size={13} />
                  {buyingPlan === plan.id
                    ? "Processing..."
                    : `Buy ${plan.coins} Coins`}
                </button>
              </motion.div>
            ))}
          </div>

          {/* Transaction History */}
          <div className="bg-white border border-black/10 rounded-2xl p-6 shadow-sm">
            <h2 className="text-sm font-bold mb-4">Transaction History</h2>
            {history.length === 0 ? (
              <p className="text-xs text-black/45">No transactions yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-black/10 text-black/50">
                      <th className="pb-2.5 font-semibold">Plan</th>
                      <th className="pb-2.5 font-semibold">Coins</th>
                      <th className="pb-2.5 font-semibold">Amount</th>
                      <th className="pb-2.5 font-semibold">Status</th>
                      <th className="pb-2.5 font-semibold">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/8">
                    {history.map((tx) => (
                      <tr key={tx._id}>
                        <td className="py-3 font-semibold">{tx.planName}</td>
                        <td className="py-3">+{tx.coinsAdded}</td>
                        <td className="py-3">₹{tx.amount}</td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              tx.status === "paid"
                                ? "bg-emerald-100 text-emerald-800"
                                : tx.status === "failed"
                                ? "bg-red-100 text-red-700"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {tx.status}
                          </span>
                        </td>
                        <td className="py-3 text-black/50">
                          {new Date(tx.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default Pricing;
