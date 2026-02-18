
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { User, UserRole, WasteRequest, RequestStatus } from './types';
import { storageService } from './services/storage';
import { APP_NAME } from './constants';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ResidentDashboard from './pages/ResidentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import RequestForm from './pages/RequestForm';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Sidebar from './components/Sidebar';
import TrackingView from './components/TrackingView';

const AppContent: React.FC<{
  user: User | null;
  onLogin: (u: User) => void;
  onLogout: () => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
}> = ({ user, onLogin, onLogout, darkMode, toggleDarkMode }) => {
  const location = useLocation();
  const [trackingRequest, setTrackingRequest] = useState<WasteRequest | null>(null);
  const [activeRequest, setActiveRequest] = useState<WasteRequest | null>(null);

  // Derive most recent active request for tracking asynchronously
  // Fixes: Error on line 35: Property 'filter' does not exist on type 'Promise<WasteRequest[]>'.
  useEffect(() => {
    const fetchActiveRequest = async () => {
      if (!user || user.role !== UserRole.RESIDENT) {
        setActiveRequest(null);
        return;
      }
      const requests = await storageService.getRequests();
      const userRequests = requests.filter(r => r.userId === user.id);
      const active = userRequests.find(r => ![RequestStatus.COMPLETED, RequestStatus.REJECTED].includes(r.status)) || null;
      setActiveRequest(active);
    };
    fetchActiveRequest();
  }, [user, location.pathname, trackingRequest]);

  const showSidebar = !!user && location.pathname !== '/';

  const handleTrackClick = () => {
    if (activeRequest) {
      setTrackingRequest(activeRequest);
    } else {
      alert("No active pickup requests found to track.");
    }
  };

  return (
    <div className={`min-h-screen flex ${darkMode ? 'dark' : ''}`}>
      {showSidebar && (
        <Sidebar 
          user={user!} 
          onLogout={onLogout} 
          activeRequest={activeRequest}
          onTrackClick={handleTrackClick} 
        />
      )}
      
      <div className="flex-grow flex flex-col min-w-0">
        {!showSidebar && (
          <Navbar user={user} onLogout={onLogout} darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
        )}
        
        <main className="flex-grow min-w-0">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage onLogin={onLogin} />} />
            <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <RegisterPage onLogin={onLogin} />} />
            
            <Route 
              path="/dashboard" 
              element={
                !user ? <Navigate to="/login" /> : 
                user.role === UserRole.ADMIN ? <AdminDashboard user={user} /> : <ResidentDashboard user={user} />
              } 
            />

            <Route 
              path="/new-request" 
              element={
                user && user.role === UserRole.RESIDENT ? <RequestForm user={user} /> : <Navigate to="/login" />
              } 
            />

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>

        {!showSidebar && <Footer />}
      </div>

      {trackingRequest && (
        <TrackingView 
          request={trackingRequest} 
          onClose={() => setTrackingRequest(null)} 
        />
      )}
    </div>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    storageService.init();
    // Fix: Await the asynchronous getAuthUser call
    const initAuth = async () => {
      const savedUser = await storageService.getAuthUser();
      if (savedUser) setUser(savedUser);
    };
    initAuth();

    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setDarkMode(true);
    }
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('bg-slate-900', 'text-white');
      document.body.classList.remove('bg-slate-50', 'text-slate-900');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.add('bg-slate-50', 'text-slate-900');
      document.body.classList.remove('bg-slate-900', 'text-white');
    }
  }, [darkMode]);

  const handleLogin = (userData: User) => {
    setUser(userData);
    // Fix: Property 'setAuthUser' now exists on storageService
    storageService.setAuthUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
    // Fix: Property 'setAuthUser' now exists on storageService
    storageService.setAuthUser(null);
  };

  const toggleDarkMode = () => setDarkMode(!darkMode);

  return (
    <Router>
      <AppContent 
        user={user} 
        onLogin={handleLogin} 
        onLogout={handleLogout} 
        darkMode={darkMode} 
        toggleDarkMode={toggleDarkMode} 
      />
    </Router>
  );
};

export default App;
