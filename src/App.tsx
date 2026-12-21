import { Route, Routes } from "react-router"
import AppLayout from "./components/AppLayout"
import LandingPage from "./pages/LandingPage"
import TaskPage from "./pages/TaskPage"
import ProgressPage from "./pages/ProgressPage"
import ReportListPage from "./pages/ReportListPage"
import ReportPage from "./pages/ReportPage"
import LoginPage from "./pages/LoginPage"
import SignupPage from "./pages/SignupPage"

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/tasks" element={<TaskPage />} />
        <Route path="/tasks/:taskId" element={<ProgressPage />} />
        <Route path="/reports" element={<ReportListPage />} />
        <Route path="/reports/:taskId" element={<ReportPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Route>
    </Routes>
  )
}
