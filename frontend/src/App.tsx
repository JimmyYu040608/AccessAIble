import { Route, Routes } from 'react-router'
import LandingPage from './pages/LandingPage.tsx'
import ReportPage from './pages/ReportPage.tsx'
import TasksPage from './pages/TasksPage.tsx'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/tasks" element={<TasksPage />} />
      <Route path="/tasks/:taskId" element={<TasksPage />} />
      <Route path="/reports/:taskId" element={<ReportPage />} />
    </Routes>
  )
}

export default App
