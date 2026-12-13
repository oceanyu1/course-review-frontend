// App.tsx

import './App.css'
import { Link, Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar';
import Home from './pages/Home';
import { AuthProvider } from './contexts/AuthContext';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import VerifyEmailBanner from './components/VerifyEmailBanner';
import CoursePage from './pages/CoursePage';
import Login from './pages/Login';
import Register from './pages/Register';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import '@fontsource/inter/400.css'; // Regular weight
import '@fontsource/inter/700.css'; // Bold weight
import { Analytics } from '@vercel/analytics/react';

function App() {
  return (
    // add banner, make homepage better looking
    // add edit
    // fix the way delete works -- fixed
    <div className="min-h-screen bg-background text-foreground"> 
      <AuthProvider>
        <NavBar />
        <VerifyEmailBanner />
        <main className="pb-4">
          <Routes>
            <Route path="/course/:courseId" element={<CoursePage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-of-service" element={<TermsOfService />} />
            <Route path="/" element={<Home />} />
          </Routes>
        </main>
      </AuthProvider>
      <footer className="py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} RavensRate. Built by Students, for Students.
        <br />
        Not affiliated with, endorsed by, or operated by Carleton University.
        <br />
        <span className="mt-1 inline-block">
          <Link to="/privacy-policy" className="text-primary hover:text-primary/80 transition-colors underline">
            Privacy Policy
          </Link>
          {' '}•{' '}
          <Link to="/terms-of-service" className="text-primary hover:text-primary/80 transition-colors underline">
            Terms of Service
          </Link>
          {' '}•{' '}
          Created by{' '}
          <a 
            href="https://www.linkedin.com/in/oceanyu/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-primary hover:text-primary/80 transition-colors underline"
          >
            Ocean Yu
          </a>
        </span>
      </footer>
      {/* Links from emails contain a secret token, so keep those page views out of analytics */}
      <Analytics beforeSend={event => event.url.includes('token=') ? null : event} />
    </div>
  );
}

export default App;