import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { BriefProvider } from './context/BriefContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Toast from './components/Toast.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import HomePage from './pages/HomePage.jsx';
import AnalyserPage from './pages/AnalyserPage.jsx';
import DiscoveryPage from './pages/DiscoveryPage.jsx';
import BriefStudioPage from './pages/BriefStudioPage.jsx';

export default function App() {
  return (
    <ErrorBoundary>
      <BriefProvider>
        <BrowserRouter>
          <div className="flex min-h-screen flex-col bg-surface text-ink">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/analyse" element={<AnalyserPage />} />
                <Route path="/discover" element={<DiscoveryPage />} />
                <Route path="/studio" element={<BriefStudioPage />} />
                <Route path="/review/:token" element={<BriefStudioPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
            <Toast />
          </div>
        </BrowserRouter>
      </BriefProvider>
    </ErrorBoundary>
  );
}
