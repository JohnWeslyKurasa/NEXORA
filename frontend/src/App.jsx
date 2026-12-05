
import { Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import { useEffect, useState } from "react";
import { getCurrentUser } from "./apis/user.api";
import Scorer from "./pages/Scorer";
import { getResume } from "./apis/resume.api";
import { useDispatch } from "react-redux";
import { setResume } from "./redux/resumeSlice";
import ResumeBuilder from "./pages/ResumeBuilder"
import InterviewSetup from "./pages/InterviewSetup";
import InterviewRoom from "./pages/InterviewRoom";
import InterviewReport from "./pages/InterviewReport";
import Roadmap from "./pages/Roadmap";
import Pricing from "./pages/Pricing";
function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  useEffect(() => {
    const getUser = async () => {
      try {
        const data = await getCurrentUser();

        if (data?.user) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Failed to fetch user:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    getUser();
  }, []);

  useEffect(() => {
    if (!user) return;

    const getResumeData = async () => {
      try {
        const result = await getResume();

        // API response already contains response.data
        dispatch(setResume(result?.data ?? null));
      } catch (error) {
        console.error("Failed to fetch resume:", error);
        dispatch(setResume(null));
      }
    };

    getResumeData();
  }, [user, dispatch]);

  if (loading) {
    return (
      <div className="fixed left-0 top-0 z-[9999] w-full">
        <div className="h-1 w-full animate-pulse bg-black" />
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Home setUser={setUser} />
          )
        }
      />

      <Route
        path="/dashboard"
        element={
          user ? (
            <Dashboard user={user} setUser={setUser} />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/scorer"
        element={
          user ? (
            <Scorer user={user} setUser={setUser} />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/resume"
        element={
          user ? (
            <ResumeBuilder user={user} setUser={setUser} />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/interview"
        element={
          user ? (
            <InterviewSetup user={user} setUser={setUser} />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/interview/:id"
        element={user ? <InterviewRoom /> : <Navigate to="/" replace />}
      />

      <Route
        path="/interview/:id/report"
        element={user ? <InterviewReport /> : <Navigate to="/" replace />}
      />

      <Route
        path="/roadmap"
        element={
          user ? (
            <Roadmap user={user} setUser={setUser} />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/pricing"
        element={
          user ? (
            <Pricing user={user} setUser={setUser} />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
    </Routes>
  );
}

export default App;
