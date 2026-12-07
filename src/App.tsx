import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { LandingPage } from './pages/LandingPage';
import { ExplorePage } from './pages/ExplorePage';
import { SkillDetailPage } from './pages/SkillDetailPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { TopicDetailPage } from './pages/TopicDetailPage';
import { DashboardPage } from './pages/DashboardPage';
import { MyRoadmapsPage } from './pages/MyRoadmapsPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { SavedPage } from './pages/SavedPage';
import { SettingsPage } from './pages/SettingsPage';
import { OnboardingPage } from './pages/OnboardingPage';
import './index.css';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { state } = useApp();
  if (state.isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-charcoal-300">
        Loading your workspace…
      </div>
    );
  }
  if (!state.userProfile) {
    return <Navigate to="/onboarding" replace />;
  }
  return <>{children}</>;
}

function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { state } = useApp();
  if (state.isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-charcoal-300">
        Loading your workspace…
      </div>
    );
  }
  if (state.userProfile) {
    return <Navigate to="/learning" replace />;
  }
  return <>{children}</>;
}

function AppContent() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-obsidian-500">
        <Header />
        <main id="main-content" className="pt-20">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/explore/:skillId" element={<SkillDetailPage />} />
            
            <Route
              path="/onboarding"
              element={
                <PublicOnlyRoute>
                  <OnboardingPage />
                </PublicOnlyRoute>
              }
            />
            
            <Route
              path="/learning"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/roadmaps"
              element={
                <ProtectedRoute>
                  <MyRoadmapsPage />
                </ProtectedRoute>
              }
            />
            <Route path="/roadmaps/:skillId" element={<RoadmapPage />} />
            <Route path="/learn/:skillId/:topicId" element={<TopicDetailPage />} />
            <Route
              path="/projects"
              element={
                <ProtectedRoute>
                  <ProjectsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/saved"
              element={
                <ProtectedRoute>
                  <SavedPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <SettingsPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

function App() {
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    const handleThemeToggle = () => {
      const isDark = document.documentElement.classList.toggle('dark');
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    };

    document.addEventListener('toggle-theme', handleThemeToggle);
    return () => document.removeEventListener('toggle-theme', handleThemeToggle);
  }, []);

  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;