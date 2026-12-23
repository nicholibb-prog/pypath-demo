import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Layout } from "./components/Layout";
import { QuotaDialog } from "./components/QuotaDialog";
import { StorageBanners } from "./components/StorageBanners";
import { useAppState } from "./store/app-store";

const OnboardingPage = lazy(() => import("./pages/Onboarding").then((m) => ({ default: m.OnboardingPage })));
const TodayPage = lazy(() => import("./pages/Today").then((m) => ({ default: m.TodayPage })));
const LessonPage = lazy(() => import("./pages/Lesson").then((m) => ({ default: m.LessonPage })));
const RoadmapPage = lazy(() => import("./pages/Roadmap").then((m) => ({ default: m.RoadmapPage })));
const PracticePage = lazy(() => import("./pages/Practice").then((m) => ({ default: m.PracticePage })));
const ProgressPage = lazy(() => import("./pages/Progress").then((m) => ({ default: m.ProgressPage })));
const ProjectsPage = lazy(() => import("./pages/Projects").then((m) => ({ default: m.ProjectsPage })));
const ReferencePage = lazy(() => import("./pages/Reference").then((m) => ({ default: m.ReferencePage })));
const SettingsPage = lazy(() => import("./pages/Settings").then((m) => ({ default: m.SettingsPage })));

function RouteFallback() {
  return (
    <main className="p-6" id="main" tabIndex={-1}>
      <p role="status">Loading…</p>
    </main>
  );
}

export default function App() {
  const { hydrated, model } = useAppState();
  if (!hydrated) {
    return (
      <>
        <StorageBanners />
        <main className="p-8" id="main" tabIndex={-1}>
          <p role="status">Restoring your studio…</p>
        </main>
      </>
    );
  }
  return (
    <ErrorBoundary>
      <StorageBanners />
      <QuotaDialog />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route element={<Layout />}>
            <Route path="/" element={<Navigate to={model?.current.onboardingComplete ? "/today" : "/onboarding"} replace />} />
            <Route path="/today" element={<TodayPage />} />
            <Route path="/learn/:dayId" element={<LessonPage />} />
            <Route path="/roadmap" element={<RoadmapPage />} />
            <Route path="/practice" element={<PracticePage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="/reference" element={<ReferencePage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
