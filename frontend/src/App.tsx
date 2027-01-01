import { Navigate, Route, Routes } from "react-router-dom";

import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { DashboardPage } from "@/pages/dashboard-page";
import { JobsPage } from "@/pages/jobs-page";
import { SystemPage } from "@/pages/system-page";
import { JobDetailsPage } from "@/pages/job-details-page";

function App() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="jobs" element={<JobsPage />} />
        <Route path="jobs/:jobId" element={<JobDetailsPage />} />
        <Route path="system" element={<SystemPage />} />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Route>
    </Routes>
  );
}

export default App;