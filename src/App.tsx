import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { StorageBanners } from "./components/StorageBanners";
import { useAppState } from "./store/app-store";

const load = {
  layout: () => import("./components/Layout").then((m) => ({ default: m.Layout })),
  quota: () => import("./components/QuotaDialog").then((m) => ({ default: m.QuotaDialog })),
  onboarding: () => import("./pages/Onboarding").then((m) => ({ default: m.OnboardingPage })),
  today: () => import("./pages/Today").then((m) => ({ default: m.TodayPage })),
  learn: () => import("./pages/Lesson").then((m) => ({ default: m.LessonPage })),
  roadmap: () => import("./pages/Roadmap").then((m) => ({ default: m.RoadmapPage })),
  practice: () => import("./pages/Practice").then((m) => ({ default: m.PracticePage })),
  projects: () => import("./pages/Projects").then((m) => ({ default: m.ProjectsPage })),
  progress: () => import("./pages/Progress").then((m) => ({ default: m.ProgressPage })),
  reference: () => import("./pages/Reference").then((m) => ({ default: m.ReferencePage })),
  settings: () => import("./pages/Settings").then((m) => ({ default: m.SettingsPage })),
};

/** Start on the page in the address bar at once, so it does not wait for the frame around it. */
const firstPage = window.location.pathname.slice(import.meta.env.BASE_URL.length).split("/")[0] ?? "";
if (Object.keys(load).includes(firstPage)) void load[firstPage as keyof typeof load]().catch(() => undefined);

const Layout = lazy(load.layout);
const QuotaDialog = lazy(load.quota);
const OnboardingPage = lazy(load.onboarding);
const TodayPage = lazy(load.today);
const LessonPage = lazy(load.learn);
const RoadmapPage = lazy(load.roadmap);
const PracticePage = lazy(load.practice);
const ProjectsPage = lazy(load.projects);
const ProgressPage = lazy(load.progress);
const ReferencePage = lazy(load.reference);
const SettingsPage = lazy(load.settings);

function RouteFallback() {
  return (
    <main className="p-6" id="main" tabIndex={-1}>
      <p role="status">Loading…</p>
    </main>
  );
}

export default function App() {
  const { hydrated, model, quotaError } = useAppState();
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
      {quotaError ? (
        <Suspense fallback={null}>
          <QuotaDialog />
        </Suspense>
      ) : null}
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
