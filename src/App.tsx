import { Route, Routes } from "react-router"
import LandingPage from "./pages/LandingPage"
import TasksPage from "./pages/TaskPage"
import ReportPage from "./pages/ReportPage"

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/tasks" element={<TasksPage />} />
      <Route path="/tasks/:taskId" element={<TasksPage />} />
      <Route path="/reports/:taskId" element={<ReportPage />} />
    </Routes>
  )
}