import { useState, useEffect } from "react";
import { ThemeProvider } from "next-themes";
import { useSearchParams } from "react-router-dom";
import { Toaster } from "./components/ui/sonner";

import { Onboarding } from "./components/onboarding";
import { AuthView } from "./components/auth-view";
import { DashboardLayout } from "./components/dashboard-layout";

import { DashboardView } from "./components/dashboard-view";
import { LearningPathView } from "./components/learning-path-view";
import { SkillsView } from "./components/skills-view";
import { ProgressView } from "./components/progress-view";
import { ResourcesView } from "./components/resources-view";
import { ProfileView } from "./components/profile-view";
import { ProjectsView } from "./components/projects-view";
import { QuizView } from "./components/quiz-view";
import { SkillDetailView } from "./components/skill-detail-view";

import { apiFetch } from "./lib/api";
import WelcomePage from "./components/pages/WelcomePage";
import { toast } from "sonner";

// ✅ RESUME COMPONENTS
import ResumeDashboard from "./resume/pages/ResumeDashboard";
import ResumeEditor from "./resume/pages/ResumeBuilder"; // 👈 IMPORTANT (rename mentally)
import ResumeAnalyzer from "./resume/pages/ResumeAnalyzer";

type View =
  | "dashboard"
  | "learning-path"
  | "skills"
  | "progress"
  | "resources"
  | "profile"
  | "projects"
  | "quiz"
  | "resume"
  | "resume-builder"
  | "resume-analyzer"
  | "skill-detail";

export default function App() {
  const [showWelcome, setShowWelcome] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [userName, setUserName] = useState("");
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [currentView, setCurrentView] = useState<View>("dashboard");
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const [searchParams, setSearchParams] = useSearchParams();

  const [skills, setSkills] = useState<any[]>([]);
  const [allPaths, setAllPaths] = useState<any[]>([]);
  const [currentPathId, setCurrentPathId] = useState<number | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<any>(null);
  const [userProgress, setUserProgress] = useState<any>(null);

  // THEME
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as "light" | "dark" | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle("dark", savedTheme === "dark");
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) fetchInitialData();
  }, [isAuthenticated]);

  const handleWelcomeFinish = () => setShowWelcome(false);

  const handleLogin = async (data: any) => {
    setIsAuthenticated(true);
    setUserName(data.full_name);

    if (data.is_onboarded) {
      setHasCompletedOnboarding(true);
      localStorage.setItem("onboarding_complete", "true");
    }
  };

  const fetchInitialData = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("logged_in_user") || "{}");
      if (!user.id) return;

      const paths = await apiFetch(`/learning-paths/?user_id=${user.id}`);
      setAllPaths(paths);

      if (paths.length > 0) {
        setCurrentPathId(paths[0].id);
        setSkills(paths[0].skills || []);
      }

      const progress = await apiFetch(`/progress/overview/${user.id}`);
      setUserProgress(progress);
    } catch {
      toast.error("Backend connection failed");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setIsAuthenticated(false);
    setHasCompletedOnboarding(false);
    toast.success("Logged out");
  };

  const handleNavigate = (view: string) => {
    setCurrentView(view as View);
    setSearchParams({ view });
  };

  const handleThemeToggle = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
  };

  const handleSkillClick = (id: string) => {
    const skill = skills.find((s) => s.id === id);
    setSelectedSkill(skill);
    setCurrentView("skill-detail");
  };

  const handleUpdateStatus = (id: string, status: string) => {
    setSkills((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status } : s))
    );
  };

  const handleSwitchPath = (id: number) => {
    const path = allPaths.find((p) => p.id === id);
    setCurrentPathId(id);
    setSkills(path?.skills || []);
  };

  // ✅ FIX: render ResumeEditor OUTSIDE layout
  const renderContent = () => {
    if (currentView === "resume-builder") {
      return <ResumeEditor onBack={() => handleNavigate("resume")} />;
    }

    if (currentView === "resume-analyzer") {
      return <ResumeAnalyzer onBack={() => handleNavigate("resume")} />;
    }

    return (
      <DashboardLayout
        currentView={currentView}
        onNavigate={handleNavigate}
        theme={theme}
        onThemeToggle={handleThemeToggle}
        progress={50}
        currentGoal={"Your Learning Goal"}
        userName={userName}
      >
        
        {currentView === "dashboard" && (
          <DashboardView userProgress={userProgress} currentSkills={skills} onNavigate={handleNavigate} />
        )}

        {currentView === "learning-path" && (
          <LearningPathView
            skills={skills}
            allPaths={allPaths}
            currentPathId={currentPathId}
            onSkillClick={handleSkillClick}
            onRefresh={fetchInitialData}
            onSwitchPath={handleSwitchPath}
          />
        )}

        {currentView === "skills" && <SkillsView skills={skills} onSkillClick={handleSkillClick} />}
        {currentView === "progress" && <ProgressView userProgress={userProgress} skills={skills} />}
        {currentView === "resources" && <ResourcesView />}

        {currentView === "skill-detail" && selectedSkill && (
          <SkillDetailView
            skill={selectedSkill}
            onBack={() => handleNavigate("learning-path")}
            onUpdateStatus={handleUpdateStatus}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === "profile" && (
          <ProfileView userName={userName} onLogout={handleLogout} onUpdateProfile={() => toast.success("Updated")} />
        )}

        {currentView === "projects" && <ProjectsView />}
        {currentView === "quiz" && <QuizView />}

        {currentView === "resume" && (
          <ResumeDashboard
            onCreate={() => handleNavigate("resume-builder")}
            onEdit={() => handleNavigate("resume-builder")}
            onUpload={() => handleNavigate("resume-analyzer")}
          />
        )}
      </DashboardLayout>
    );
  };

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      {showWelcome ? (
        <WelcomePage onFinish={handleWelcomeFinish} />
      ) : !isAuthenticated ? (
        <AuthView onLogin={handleLogin} />
      ) : !hasCompletedOnboarding ? (
        <Onboarding onComplete={() => setHasCompletedOnboarding(true)} />
      ) : (
        renderContent()
      )}

      <Toaster richColors position="top-right" />
    </ThemeProvider>
  );
}