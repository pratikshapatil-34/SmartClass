import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/AppLayout';
import Dashboard from '@/pages/Dashboard';
import FacultyPage from '@/pages/FacultyPage';
import ClassroomsPage from '@/pages/ClassroomsPage';
import SubjectsPage from '@/pages/SubjectsPage';
import TimetablePage from '@/pages/TimetablePage';
import GeneratePage from '@/pages/GeneratePage';
import SettingsPage from '@/pages/SettingsPage';
import ConflictReport from '@/pages/ConflictReport';

function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/faculty" element={<FacultyPage />} />
          <Route path="/classrooms" element={<ClassroomsPage />} />
          <Route path="/subjects" element={<SubjectsPage />} />
          <Route path="/timetable" element={<TimetablePage />} />
          <Route path="/conflicts" element={<ConflictReport />} />
          <Route path="/generate" element={<GeneratePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}

export default App;
