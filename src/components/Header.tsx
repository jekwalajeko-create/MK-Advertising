import React, { useState, useEffect } from 'react';
import { mockAuth, mockDatabase } from '../firebase';
import { AppUser, SiteSettings } from '../types';
import { Crown, Sparkles, LogOut, Menu, X, Globe } from 'lucide-react';
import { useLanguage } from '../translations';

interface HeaderProps {
  currentUser: AppUser | null;
  onNavigate: (view: 'landing' | 'workspace') => void;
  currentView: string;
}

export default function Header({ currentUser, onNavigate, currentView }: HeaderProps) {
  const [settings, setSettings] = useState<SiteSettings>(mockDatabase.getSettings());
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();

  useEffect(() => {
    const unsub = mockDatabase.subscribe(() => {
      setSettings(mockDatabase.getSettings());
    });
    return unsub;
  }, []);

  const handleLogout = () => {
    mockAuth.signOut();
    onNavigate('landing');
    setIsMobileMenuOpen(false);
  };

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'ar' : 'en');
  };

  return (
    <header className="sticky top-0 z-50 bg-[#000000] border-b border-[#D4AF37]/20 backdrop-blur-md bg-opacity-95 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Dynamic Branding & Logo */}
        <div 
          onClick={() => onNavigate('landing')} 
          className="flex items-center gap-3 cursor-pointer group"
          id="branding-logo"
        >
          {settings.logoUrl ? (
            <img 
              src={settings.logoUrl} 
              alt="Aureum" 
              className="h-10 w-auto object-contain border border-[#D4AF37]/30 rounded p-0.5"
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="w-9 h-9 rounded-full border border-[#D4AF37] flex items-center justify-center bg-gradient-to-br from-[#121212] to-[#1A1A1A] group-hover:scale-105 transition-transform">
              <Crown className="w-5 h-5 text-[#D4AF37]" />
            </div>
          )}
          <div className="text-left">
            <h1 className="font-serif-gold text-xl tracking-[0.2em] text-[#D4AF37] font-bold group-hover:text-gold-light transition-colors">
              {settings.siteName || t('brandLogoTitle')}
            </h1>
            <p className="text-[9px] tracking-[0.3em] uppercase text-gray-500 font-mono -mt-1 font-semibold">
              {t('brandLogoSubtitle')}
            </p>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-sm tracking-wider font-semibold">
          <button 
            onClick={() => onNavigate('landing')}
            className={`transition-colors uppercase hover:text-[#D4AF37] ${currentView === 'landing' ? 'text-[#D4AF37]' : 'text-gray-400'}`}
          >
            {t('navPortfolio')}
          </button>
          
          {currentUser && (
            <button 
              onClick={() => onNavigate('workspace')}
              className={`transition-colors uppercase hover:text-[#D4AF37] ${currentView === 'workspace' ? 'text-[#D4AF37]' : 'text-gray-400'}`}
            >
              {currentUser.role === 'client' ? t('navWorkspace') : t('navAdmin')}
            </button>
          )}
        </nav>

        {/* Right side: Language Switcher + Desk Portal Access */}
        <div className="hidden md:flex items-center gap-4 relative">
          <button 
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-[#D4AF37]/35 hover:border-[#D4AF37] text-[11px] font-mono tracking-widest text-[#D4AF37] bg-black/40 hover:bg-[#D4AF37]/10 rounded-full uppercase transition-all font-semibold"
            id="lang-toggle-desktop"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{language === 'en' ? 'العربية' : 'English'}</span>
          </button>

          {currentUser ? (
            <div className="flex items-center gap-3" id="header-user-profile">
              <div className="w-9 h-9 border border-[#D4AF37]/35 p-0.5 rounded-full overflow-hidden shrink-0 flex items-center justify-center bg-black">
                {settings.logoUrl ? (
                  <img 
                    src={settings.logoUrl} 
                    alt="Profile Avatar" 
                    className="w-full h-full object-cover rounded-full"
                    style={{
                      filter: currentUser.role === 'art-director' 
                        ? 'brightness(0) invert(1)' 
                        : currentUser.role === 'client' 
                          ? 'sepia(1) saturate(3) hue-rotate(90deg) brightness(1.3)' 
                          : 'none'
                    }}
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-neutral-900 flex items-center justify-center text-[10px] text-[#D4AF37] font-mono font-bold">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-[#D4AF37] tracking-wider">{currentUser.name}</p>
                <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest font-semibold">{currentUser.role}</p>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2 rounded-full border border-[#D4AF37]/30 hover:border-[#D4AF37] text-gray-400 hover:text-[#D4AF37] transition-all"
                title={t('logout')}
                id="header-logout-btn"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => onNavigate('workspace')}
              className="flex items-center gap-2 px-4 py-2 border border-[#D4AF37] text-xs font-semibold uppercase tracking-widest bg-gradient-to-r from-transparent to-[#D4AF37]/5 hover:to-[#D4AF37]/15 hover:shadow-[0_0_10px_rgba(212,175,55,0.2)] text-[#D4AF37] rounded-full transition-all"
              id="header-login-trigger"
            >
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              {t('accessPortal')}
            </button>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="md:hidden flex items-center gap-3">
          <button 
            onClick={toggleLanguage}
            className="p-2 border border-[#D4AF37]/30 text-[#D4AF37] hover:bg-[#D4AF37]/10 text-xs rounded-full uppercase font-mono"
          >
            {language === 'en' ? 'AR' : 'EN'}
          </button>
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 border border-[#D4AF37]/30 text-[#D4AF37] rounded-full"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden mt-4 pt-4 border-t border-[#D4AF37]/10 flex flex-col gap-4 bg-[#000000] text-left">
          <button 
            onClick={() => { onNavigate('landing'); setIsMobileMenuOpen(false); }}
            className={`text-left text-sm uppercase tracking-wider py-2 ${currentView === 'landing' ? 'text-[#D4AF37]' : 'text-gray-400'}`}
          >
            {t('navPortfolio')}
          </button>

          {currentUser && (
            <button 
              onClick={() => { onNavigate('workspace'); setIsMobileMenuOpen(false); }}
              className={`text-left text-sm uppercase tracking-wider py-2 ${currentView === 'workspace' ? 'text-[#D4AF37]' : 'text-gray-400'}`}
            >
              {currentUser.role === 'client' ? t('navWorkspace') : t('navAdmin')}
            </button>
          )}
          
          {currentUser ? (
            <div className="border-t border-[#D4AF37]/10 pt-4 mt-2">
              <p className="text-xs font-semibold text-[#D4AF37]">{currentUser.name}</p>
              <p className="text-[10px] text-gray-400 font-mono mb-3 uppercase tracking-widest font-semibold">{currentUser.role}</p>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-2 text-xs uppercase tracking-widest text-red-400 border border-red-900/40 px-3 py-2 rounded-full bg-red-950/10 hover:bg-red-900/10 transition-all justify-center w-full"
              >
                <LogOut className="w-4 h-4" /> {t('logout')}
              </button>
            </div>
          ) : (
            <div className="border-t border-[#D4AF37]/10 pt-4">
              <button 
                onClick={() => { onNavigate('workspace'); setIsMobileMenuOpen(false); }}
                className="w-full text-center py-2.5 text-xs bg-[#121212] border border-[#D4AF37] text-[#D4AF37] rounded-full font-semibold uppercase tracking-widest hover:bg-[#D4AF37]/10 transition-all"
              >
                {t('accessPortal')}
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
