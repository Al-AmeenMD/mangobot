import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { FixTheRobotPage } from './pages/FixTheRobotPage';
import { HomePage } from './pages/HomePage';
import { PatternPartyPage } from './pages/PatternPartyPage';
import { RobotPathPage } from './pages/RobotPathPage';
import { TeacherPage } from './pages/TeacherPage';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/robot-path" element={<RobotPathPage />} />
          <Route path="/pattern-party" element={<PatternPartyPage />} />
          <Route path="/fix-the-robot" element={<FixTheRobotPage />} />
          <Route path="/teacher" element={<TeacherPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
