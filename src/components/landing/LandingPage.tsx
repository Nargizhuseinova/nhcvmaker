import React from 'react';
import { motion } from 'framer-motion';
import './landing.css';
import LandingHeader from './LandingHeader';
import HeroSection from './HeroSection';
import BeforeAfterSlider from './BeforeAfterSlider';
import WalkthroughSection from './WalkthroughSection';
import AiAssistantDemo from './AiAssistantDemo';
import AtsScoreDemo from './AtsScoreDemo';
import LanguageMorphDemo from './LanguageMorphDemo';
import TemplateGallery from './TemplateGallery';
import PricingSection from './PricingSection';
import FaqSection from './FaqSection';
import CtaSection from './CtaSection';
import Footer from './Footer';

import type { User } from '@/types/cv';

interface LandingPageProps {
  lang: string;
  theme: string;
  user: User | null;
  authLoading?: boolean;
  onLangChange: (lang: string) => void;
  onThemeToggle: () => void;
  onLogin: () => void;
  onStartFree: () => void;
  onGetPro: () => void;
}

const FadeIn: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-50px" }}
    transition={{ duration: 0.6 }}
  >
    {children}
  </motion.div>
);

const LandingPage: React.FC<LandingPageProps> = ({ 
  lang, theme, user, authLoading, onLangChange, onThemeToggle, onLogin, onStartFree, onGetPro 
}) => {
  return (
    <div className="landing-page" data-theme={theme}>
      <LandingHeader 
        lang={lang} 
        onLangChange={onLangChange} 
        theme={theme} 
        onThemeToggle={onThemeToggle} 
        onLogin={onLogin} 
        onStartFree={onStartFree}
        user={user}
        authLoading={authLoading}
      />
      
      <main>
        <HeroSection lang={lang} onCreateCv={onStartFree} />
        
        <FadeIn><BeforeAfterSlider lang={lang} /></FadeIn>
        <FadeIn><WalkthroughSection lang={lang} /></FadeIn>
        <FadeIn><AiAssistantDemo lang={lang} /></FadeIn>
        <FadeIn><AtsScoreDemo lang={lang} /></FadeIn>
        <FadeIn><LanguageMorphDemo lang={lang} /></FadeIn>
        <FadeIn><TemplateGallery lang={lang} /></FadeIn>
        <FadeIn><PricingSection lang={lang} onGetPro={onGetPro} onStartFree={onStartFree} /></FadeIn>
        <FadeIn><FaqSection lang={lang} /></FadeIn>
        <FadeIn><CtaSection lang={lang} onCreateCv={onStartFree} /></FadeIn>
      </main>

      <Footer lang={lang} />
    </div>
  );
};

export default LandingPage;
