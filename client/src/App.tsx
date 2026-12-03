import { useEffect } from 'react';
import { AboutSection } from './components/AboutSection.tsx';
import { Background3D } from './components/Background3D.tsx';
import { ContactSection } from './components/ContactSection.tsx';
import { CoverLetterSection } from './components/CoverLetterSection.tsx';
import { Footer } from './components/Footer.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { Navbar } from './components/Navbar.tsx';
import { OwnerAuthModal } from './components/OwnerAuthModal.tsx';
import { ResumeSection } from './components/ResumeSection.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { LanguageProvider } from './context/LanguageContext.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { useReveal3D } from './hooks/useReveal3D.ts';

function AppContent() {
  useReveal3D();

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.length > 1) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    }
  }, []);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    }
  }, []);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash.length > 1) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'auto' });
      }
    }
  }, []);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash.length > 1) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'auto' });
      }
    }
  }, []);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash.length > 1) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    }
  }, []);

  return (
    <div className="app-shell">
      <Background3D />
      <Navbar />
      <main className="app-main">
        <HeroSection />
        <AboutSection />
        <ResumeSection />
        <CoverLetterSection />
        <ContactSection />
      </main>
      <Footer />
      <OwnerAuthModal />
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
