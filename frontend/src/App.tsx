import { lazy, Suspense } from "react";
import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { PageLoader } from "@/components/shared/page-loader";

const DashboardPage = lazy(() =>
  import("@/pages/dashboard-page").then((module) => ({
    default: module.DashboardPage,
  })),
);

const JobsPage = lazy(() =>
  import("@/pages/jobs-page").then((module) => ({
    default: module.JobsPage,
  })),
);

const JobDetailsPage = lazy(() =>
  import("@/pages/job-details-page").then((module) => ({
    default: module.JobDetailsPage,
  })),
);

const SystemPage = lazy(() =>
  import("@/pages/system-page").then((module) => ({
    default: module.SystemPage,
  })),
);

function App() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route
          index
          element={
            <Suspense fallback={<PageLoader />}>
              <DashboardPage />
            </Suspense>
          }
        />

        <Route
          path="jobs"
          element={
            <Suspense fallback={<PageLoader />}>
              <JobsPage />
            </Suspense>
          }
        />

        <Route
          path="jobs/:jobId"
          element={
            <Suspense fallback={<PageLoader />}>
              <JobDetailsPage />
            </Suspense>
          }
        />

        <Route
          path="system"
          element={
            <Suspense fallback={<PageLoader />}>
              <SystemPage />
            </Suspense>
          }
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Route>
    </Routes>
  );
}

export default App;