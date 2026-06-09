import React, { useState, useEffect } from 'react';
import { mockAuth, mockDatabase, onSimulatedNotification, requestFcmPermission } from './firebase';
import { AppUser, SiteSettings } from './types';
import { Crown, Sparkles, MapPin, Mail, Lock, User, AlertTriangle, Check } from 'lucide-react';
import { useLanguage } from './translations';

import Header from './components/Header';
import Portfolio from './components/Portfolio';
import ClientDash from './components/ClientDash';
import AdminDash from './components/AdminDash';
import DesignerDash from './components/DesignerDash';
import AccountantDash from './components/AccountantDash';
import ContactModal from './components/ContactModal';
import FallbackNotification from './components/FallbackNotification';
import ShaderBackground from './components/ShaderBackground';

export default function App() {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [currentView, setCurrentView] = useState<'landing' | 'workspace'>('landing');
  const [settings, setSettings] = useState<SiteSettings>(mockDatabase.getSettings());
  
  // Auth Form State
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  // Interactive UI trigger controls
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [pushNotification, setPushNotification] = useState<{ title: string; body: string } | null>(null);

  const { language, t, direction } = useLanguage();

  // 1. Auth Sync loop
  useEffect(() => {
    const unsub = mockAuth.onAuthStateChanged((user) => {
      setCurrentUser(user);
      if (user) {
        requestFcmPermission(user.uid);
      }
    });
    return unsub;
  }, []);

  // 2. Settings Database updates sync listener
  useEffect(() => {
    const unsub = mockDatabase.subscribe(() => {
      setSettings(mockDatabase.getSettings());
    });
    return unsub;
  }, []);

  // 3. Dynamic browser favicon and title updating in real-time
  useEffect(() => {
    const favUrl = settings.logoUrl || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>👑</text></svg>';
    
    let link: HTMLLinkElement | null = document.querySelector("link[rel*='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = favUrl;
    
    const baseName = settings.siteName || 'MK';
    const viewTitle = 
      currentView === 'landing' 
        ? (language === 'en' ? `${baseName} | Boutique Advertising & Design` : `${baseName} | وكالة الإعلان والتصميم الفاخر`)
        : (currentUser ? (currentUser.role === 'client' ? t('clientWorkspaceTitle') : t('navAdmin')) : (language === 'en' ? 'Access Portal' : 'بوابة الدخول'));
    document.title = viewTitle;
  }, [settings.logoUrl, settings.siteName, currentView, language, currentUser]);

  // 4. Standard simulated Push Notifications binding
  useEffect(() => {
    onSimulatedNotification((title, body) => {
      setPushNotification({ title, body });
    });
  }, []);

  const handleNavigate = (view: 'landing' | 'workspace') => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setAuthError('');
    setAuthSuccess('');
  };

  const handleRequestDesignInitiate = () => {
    handleNavigate('workspace');
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    try {
      if (authMode === 'login') {
        await mockAuth.signIn(emailInput.trim(), passwordInput);
        setAuthSuccess(language === 'ar' ? 'تم تسجيل الدخول بنجاح!' : 'Successfully authenticated!');
        setEmailInput('');
        setPasswordInput('');
      } else {
        if (!nameInput.trim()) {
          setAuthError(language === 'ar' ? 'يرجى إدخال الاسم الكامل.' : 'Please enter your full name.');
          return;
        }
        await mockAuth.registerClient(emailInput.trim(), passwordInput, nameInput.trim());
        setAuthSuccess(language === 'ar' ? 'تم إنشاء الحساب بنجاح!' : 'Account registered successfully!');
        setEmailInput('');
        setPasswordInput('');
        setNameInput('');
      }
    } catch (err: any) {
      setAuthError(err.message || 'An error occurred during authentication.');
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthSuccess('');
    try {
      await mockAuth.signInWithGoogle();
      setAuthSuccess(language === 'ar' ? 'تم تسجيل الدخول بجوجل بنجاح!' : 'Successfully authenticated with Google!');
    } catch (err: any) {
      setAuthError(err.message || 'Google authentication failed.');
    }
  };

  return (
    <div className="min-h-screen bg-[#000000] text-gray-200 flex flex-col justify-between overflow-x-hidden relative selection:bg-[#D4AF37] selection:text-black font-sans" id="aureum-luxury-app" style={{ direction }}>
      
      {/* WebGL Liquid Glass Shader Background */}
      <ShaderBackground />
      
      {/* Background Liquid Blobs for Spatial Fluid Design */}
      <div className="absolute top-[10%] left-[5%] pointer-events-none z-0">
        <div className="morphing-blob-1 opacity-40"></div>
      </div>
      <div className="absolute top-[25%] right-[5%] pointer-events-none z-0">
        <div className="morphing-blob-2 opacity-30"></div>
      </div>
      <div className="absolute top-[55%] left-[10%] pointer-events-none z-0">
        <div className="morphing-blob-1 opacity-20"></div>
      </div>
      <div className="absolute top-[75%] right-[15%] pointer-events-none z-0">
        <div className="morphing-blob-2 opacity-25"></div>
      </div>
      
      {/* 1. TOP ACCESS NAVIGATION BAR */}
      <Header 
        currentUser={currentUser} 
        onNavigate={handleNavigate} 
        currentView={currentView}
      />

      {/* 2. CORE VIEWPORT CONTENT CHASSIS */}
      <main className="flex-grow z-10 relative">
        
        {/* VIEW A: PUBLIC LANDING PORTFOLIO */}
        {currentView === 'landing' && (
          <div>
            {/* Elegant Atmospheric Main Hero Banner Section */}
            <section className="relative min-h-[90vh] flex items-center justify-center bg-gradient-to-b from-[#000000] via-[#0b0b0b] to-[#000000] border-b border-[#D4AF37]/10 px-6 py-20 overflow-hidden">
              {settings.coverUrl ? (
                <div 
                  className="absolute inset-0 bg-cover bg-center transition-all duration-700"
                  style={{ backgroundImage: `url(${settings.coverUrl})` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-b from-black/90 via-black/80 to-black"></div>
                </div>
              ) : (
                <div className="absolute inset-0 bg-[#000000] bg-[radial-gradient(#D4AF37_1px,transparent_1px)] [background-size:32px_32px] opacity-15"></div>
              )}
              
              <div className="max-w-5xl mx-auto text-center relative z-10 space-y-10 flex flex-col items-center">


                <div className="space-y-4">
                  <h1 className="text-4xl sm:text-6xl md:text-8xl font-serif-gold tracking-[0.2em] uppercase font-bold text-transparent bg-clip-text bg-gradient-to-b from-[#F3E5AB] via-[#D4AF37] to-[#A67C00] leading-tight filter drop-shadow-[0_0_30px_rgba(212,175,55,0.15)]">
                    {settings.siteName || t('heroTitle')}
                  </h1>

                  <p className="font-serif-gold text-lg sm:text-2xl text-gray-300 tracking-[0.25em] uppercase font-medium max-w-3xl leading-normal">
                    {t('heroSubtitle')}
                  </p>
                </div>

                <div className="w-16 h-[1px] bg-[#D4AF37]/50"></div>

                <p className="text-xs sm:text-sm text-gray-400 max-w-2xl leading-relaxed tracking-wider font-sans">
                  {t('heroDesc')}
                </p>

                <div className="flex flex-col sm:flex-row gap-4 pt-2">
                  <button 
                    onClick={handleRequestDesignInitiate}
                    className="liquid-glass-btn px-10 py-4 bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 text-[#D4AF37] text-xs font-mono uppercase tracking-widest font-bold rounded-full shadow-[0_4px_20px_rgba(212,175,55,0.05)] hover:shadow-[0_0_25px_rgba(212,175,55,0.3)] transition-all duration-300 border border-[#D4AF37]/30"
                    id="hero-request-btn"
                  >
                    {t('initProjectDirective')}
                  </button>
                  
                  <button 
                    onClick={() => {
                      const showcase = document.getElementById('portfolio-showcase');
                      showcase?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-10 py-4 bg-transparent hover:bg-[#D4AF37]/10 border border-[#D4AF37]/35 hover:border-[#D4AF37] text-gray-300 text-xs font-mono uppercase tracking-widest rounded-full transition-all font-semibold"
                  >
                    {t('reviewCoordinates')}
                  </button>
                </div>



              </div>

              <div className="absolute bottom-0 left-0 right-0 h-[100px] bg-gradient-to-t from-black to-transparent pointer-events-none"></div>
            </section>

            {/* FULL-SERVICE DIGITAL CAPABILITIES */}
            <section className="py-24 border-b border-[#D4AF37]/10 bg-black relative">
              <div className="absolute top-0 right-1/4 w-80 h-80 bg-[#D4AF37]/5 blur-[120px] rounded-full pointer-events-none"></div>
              <div className="max-w-7xl mx-auto px-6">
                <div className="text-center mb-16 max-w-2xl mx-auto flex flex-col items-center">
                  <span className="text-[10px] uppercase tracking-[0.4em] text-[#D4AF37] font-mono mb-3 block font-bold">
                    {language === 'en' ? '✦ CORE CAPABILITIES' : '✦ القدرات والتوجيهات الفنية'}
                  </span>
                  <h3 className="text-2xl sm:text-4xl font-serif-gold text-[#D4AF37] tracking-widest uppercase font-semibold">
                    {language === 'en' ? 'WE ARE FULL-SERVICE AGENCY' : 'خدمات دعائية متكاملة'}
                  </h3>
                  <div className="w-16 h-[1px] bg-[#D4AF37] mt-4"></div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-start">
                  <div className="bg-[#121212]/30 border border-[#D4AF37]/20 hover:border-[#D4AF37]/50 p-8 rounded shadow-md hover:translate-y-[-3px] transition-all duration-300 gold-glow flex flex-col justify-between h-[260px]">
                    <div>
                      <div className="w-9 h-9 border border-[#D4AF37]/40 flex items-center justify-center bg-black rounded mb-5">
                        <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                      </div>
                      <h4 className="font-serif-gold text-lg text-[#D4AF37] uppercase tracking-wider mb-2 font-bold">
                        {language === 'en' ? 'Couture Campaigns' : 'الحملات الرقمية الراقية'}
                      </h4>
                    </div>
                    <p className="text-xs text-gray-400 leading-relaxed font-sans">
                      {language === 'en' 
                        ? 'Bespoke marketing architecture frameworks structured to capture attention and direct market authority.'
                        : 'حملات تسويقية وتصميم رقمي فاخر مصممة خصيصاً لجذب العملاء و تثبيت الهوية و العلامة التجارية في أذهانهم'}
                    </p>
                  </div>

                  <div className="bg-[#121212]/30 border border-[#D4AF37]/20 hover:border-[#D4AF37]/50 p-8 rounded shadow-md hover:translate-y-[-3px] transition-all duration-300 gold-glow flex flex-col justify-between h-[260px]">
                    <div>
                      <div className="w-9 h-9 border border-[#D4AF37]/40 flex items-center justify-center bg-black rounded mb-5">
                        <Crown className="w-4 h-4 text-[#D4AF37]" />
                      </div>
                      <h4 className="font-serif-gold text-lg text-[#D4AF37] uppercase tracking-wider mb-2 font-bold">
                        {language === 'en' ? 'High-Fidelity UI/UX' : 'تصميم المطبوعات الاحترافية'}
                      </h4>
                    </div>
                    <p className="text-xs text-gray-400 leading-relaxed font-sans">
                      {language === 'en'
                        ? 'Engineering fast-rendering screens, smooth interactions, and responsive real-time client salons.'
                        : 'تصميم مطبوعات راقية تناسب علامتك التجارية'}
                    </p>
                  </div>

                  <div className="bg-[#121212]/30 border border-[#D4AF37]/20 hover:border-[#D4AF37]/50 p-8 rounded shadow-md hover:translate-y-[-3px] transition-all duration-300 gold-glow flex flex-col justify-between h-[260px]">
                    <div>
                      <div className="w-9 h-9 border border-[#D4AF37]/40 flex items-center justify-center bg-black rounded mb-5">
                        <MapPin className="w-4 h-4 text-[#D4AF37]" />
                      </div>
                      <h4 className="font-serif-gold text-lg text-[#D4AF37] uppercase tracking-wider mb-2 font-bold">
                        {language === 'en' ? 'Brand Architectures' : 'تصميم الهوية البصرية'}
                      </h4>
                    </div>
                    <p className="text-xs text-gray-400 leading-relaxed font-sans">
                      {language === 'en'
                        ? 'Drafting strict corporate design codes, geometric logo math, and bespoke identity directives.'
                        : 'هويتك البصرية هي البداية اللي هتقربك من كل عملائك و احنا هنساعدك تبنيها و تحافظ عليها'}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* PROCESS */}
            <section className="py-24 border-b border-[#D4AF37]/10 bg-gradient-to-b from-black via-[#101010] to-[#000000] relative">
              <div className="absolute bottom-0 left-12 w-96 h-96 bg-[#D4AF37]/5 blur-[150px] rounded-full pointer-events-none"></div>
              <div className="max-w-7xl mx-auto px-6">
                <div className="text-center mb-16 max-w-2xl mx-auto flex flex-col items-center">
                  <span className="text-[10px] uppercase tracking-[0.4em] text-[#D4AF37] font-mono mb-3 block font-bold animate-pulse">
                    {language === 'en' ? '✦ CREATIVE SYSTEM ARCHITECTURE' : '✦ مسار الصياغة المنهجية لعلامتكم'}
                  </span>
                  <h3 className="text-2xl sm:text-4xl font-serif-gold text-[#D4AF37] tracking-widest uppercase font-semibold">
                    {language === 'en' ? 'HOW WE WORK / PROCESS' : 'خطوات مسار العمل الدقيق'}
                  </h3>
                  <div className="w-16 h-[1px] bg-[#D4AF37] mt-4"></div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="bg-[#121212]/85 border border-[#D4AF37]/15 hover:border-[#D4AF37]/50 p-8 rounded-lg relative overflow-hidden flex flex-col justify-between gold-glow min-h-[310px] text-start group transition-all duration-500 hover:translate-y-[-4px]">
                    <div className="flex justify-between items-start mb-6">
                      <span className="text-5xl font-serif-gold font-bold text-[#D4AF37]/10 group-hover:text-[#D4AF37]/35 transition-colors">01</span>
                      <div className="w-12 h-12 rounded-full border border-[#D4AF37]/35 flex items-center justify-center bg-black text-[#D4AF37] font-mono text-sm font-bold shadow-[0_0_12px_rgba(212,175,55,0.2)]">
                        01
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#D4AF37]/65 block mb-1 font-semibold">
                        {language === 'en' ? 'STAGE ONE' : 'المرحلة الأولى'}
                      </span>
                      <h4 className="font-serif-gold text-base text-gray-200 tracking-wider mb-2 uppercase font-semibold">
                        {language === 'en' ? 'Interactive Brief Briefing' : 'صياغة مواصفات التصميم'}
                      </h4>
                      <p className="text-xs text-gray-400 font-sans leading-relaxed">
                        {language === 'en' 
                          ? 'Initiate the couture campaign request via client console, specifying target industry parameters and metrics.'
                          : 'يبدأ العميل بإرسال موجهات العمل وصياغة أهداف الهوية لتحديد الخطة الفنية المناسبة لقسم التصميم.'}
                      </p>
                    </div>
                  </div>

                  <div className="bg-[#121212]/85 border border-[#D4AF37]/15 hover:border-[#D4AF37]/50 p-8 rounded-lg relative overflow-hidden flex flex-col justify-between gold-glow min-h-[310px] text-start group transition-all duration-500 hover:translate-y-[-4px]">
                    <div className="flex justify-between items-start mb-6">
                      <span className="text-5xl font-serif-gold font-bold text-[#D4AF37]/10 group-hover:text-[#D4AF37]/35 transition-colors">02</span>
                      <div className="w-12 h-12 rounded-full border border-[#D4AF37]/35 flex items-center justify-center bg-black text-[#D4AF37] font-mono text-sm font-bold shadow-[0_0_12px_rgba(212,175,55,0.2)]">
                        02
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#D4AF37]/65 block mb-1 font-semibold">
                        {language === 'en' ? 'STAGE TWO' : 'المرحلة الثانية'}
                      </span>
                      <h4 className="font-serif-gold text-base text-gray-200 tracking-wider mb-2 uppercase font-semibold">
                        {language === 'en' ? 'Art Direction & Ideation' : 'التخطيط الفني والصياغة'}
                      </h4>
                      <p className="text-xs text-gray-400 font-sans leading-relaxed">
                        {language === 'en'
                          ? 'Designers shape physical and high-fidelity mockups. Progress feeds directly into your private secure salon workspace.'
                          : 'يقوم مصممونا ومديرو الإبداع بصياغة عدة مسارات تصورية بديلة ليتم عرضها و مناقشتها معك'}
                      </p>
                    </div>
                  </div>

                  <div className="bg-[#121212]/85 border border-[#D4AF37]/15 hover:border-[#D4AF37]/50 p-8 rounded-lg relative overflow-hidden flex flex-col justify-between gold-glow min-h-[310px] text-start group transition-all duration-500 hover:translate-y-[-4px]">
                    <div className="flex justify-between items-start mb-6">
                      <span className="text-5xl font-serif-gold font-bold text-[#D4AF37]/10 group-hover:text-[#D4AF37]/35 transition-colors">03</span>
                      <div className="w-12 h-12 rounded-full border border-[#D4AF37]/35 flex items-center justify-center bg-black text-[#D4AF37] font-mono text-sm font-bold shadow-[0_0_12px_rgba(212,175,55,0.2)]">
                        03
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#D4AF37]/65 block mb-1 font-semibold">
                        {language === 'en' ? 'STAGE THREE' : 'المرحلة الثالثة'}
                      </span>
                      <h4 className="font-serif-gold text-base text-gray-200 tracking-wider mb-2 uppercase font-semibold">
                        {language === 'en' ? 'Deployment & VIP Oversight' : 'النشر والتدشين النهائي'}
                      </h4>
                      <p className="text-xs text-gray-400 font-sans leading-relaxed">
                        {language === 'en'
                          ? 'Receive vector credentials and live systems. Secure access is supported by direct Telegram/WhatsApp coordinates 24/7.'
                          : 'تلقي الملفات والمخططات النهائية مع تفعيل نظام التواصل الذكي وتنسيق الاتصال المستمر لخدمة ما بعد التدشين.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Showcase gallery */}
            <Portfolio 
              currentUser={currentUser} 
              onNavigate={handleNavigate} 
              onRequestDesignClick={handleRequestDesignInitiate}
            />

            {/* Locations */}
            <section className="py-20 border-t border-[#D4AF37]/10 bg-[#121212]/35 px-6">
              <div className={`max-w-7xl mx-auto grid grid-cols-1 ${(!settings.branches || settings.branches.length <= 1) ? 'md:grid-cols-1' : settings.branches.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-12 text-center md:text-start`}>
                {settings.branches && settings.branches.length > 0 ? (
                  settings.branches.map((branch, idx) => (
                    <div key={idx} className="space-y-3 bg-[#0A0A0A]/40 border border-[#D4AF37]/15 p-6 rounded-[16px] backdrop-blur-[10px] gold-glow relative">
                      <MapPin className="w-6 h-6 text-[#D4AF37] mx-auto md:mx-0" />
                      <h4 className="font-serif-gold text-sm text-[#D4AF37] tracking-widest uppercase font-semibold">
                        {language === 'ar' ? `الفرع ${idx + 1}` : `Branch ${idx + 1}`}
                      </h4>
                      <p className="text-xs text-gray-500 font-mono">
                        {language === 'ar' ? 'مقر معتمد ومسجل' : 'AUTHORIZED STATION'}
                      </p>
                      <p className="text-xs text-gray-400 leading-relaxed font-sans whitespace-pre-line">
                        {branch}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="space-y-3 bg-[#0A0A0A]/40 border border-[#D4AF37]/15 p-6 rounded-[16px] backdrop-blur-[10px] gold-glow relative max-w-md mx-auto md:mx-0">
                    <MapPin className="w-6 h-6 text-[#D4AF37] mx-auto md:mx-0" />
                    <h4 className="font-serif-gold text-sm text-[#D4AF37] tracking-widest uppercase font-semibold">
                      {language === 'ar' ? 'الفرع الرئيسي' : 'MAIN BRANCH'}
                    </h4>
                    <p className="text-xs text-gray-500 font-mono">
                      {language === 'ar' ? 'مقر معتمد ومسجل' : 'AUTHORIZED STATION'}
                    </p>
                    <p className="text-xs text-gray-400 leading-relaxed font-sans whitespace-pre-line">
                      مدينة المنزلة - الدقهلية
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {/* VIEW B: UNIFIED WORKSPACE CHANNEL */}
        {currentView === 'workspace' && (
          <div className="py-12 px-6 max-w-7xl mx-auto">
            
            {/* Authenticated Dashboard Router */}
            {currentUser ? (
              <div className="luxury-page-load">
                {currentUser.role === 'client' && <ClientDash currentUser={currentUser} />}
                {(currentUser.role === 'admin' || currentUser.role === 'art-director') && <AdminDash currentUser={currentUser} />}
                {currentUser.role === 'designer' && <DesignerDash currentUser={currentUser} />}
                {currentUser.role === 'accountant' && <AccountantDash currentUser={currentUser} />}
              </div>
            ) : (
              
              /* Unauthenticated Unified Glassmorphic Login & Registration Page */
              <div className="max-w-md mx-auto luxury-page-load text-start">
                <div className="bg-[#0A0A0A]/60 border border-[#D4AF37]/25 rounded-[12px] p-6 sm:p-8 backdrop-blur-[20px] shadow-2xl gold-glow space-y-6">
                  
                  {/* Branding Header info */}
                  <div className="text-center space-y-2">
                    <div className="w-12 h-12 rounded-full border border-[#D4AF37] flex items-center justify-center bg-black mx-auto">
                      <Crown className="w-6 h-6 text-[#D4AF37]" />
                    </div>
                    <h2 className="font-serif-gold text-2xl tracking-[0.2em] text-[#D4AF37] uppercase font-bold">
                      {settings.siteName || 'MK'} Portal
                    </h2>
                    <p className="text-xs text-gray-400 leading-normal font-sans">
                      {language === 'ar' 
                        ? 'تسجيل الدخول' 
                        : 'Access salon portals and employee design consoles.'}
                    </p>
                  </div>

                  {/* Auth Mode Switcher */}
                  <div className="flex border-b border-[#D4AF37]/20 font-mono text-xs text-center">
                    <button
                      onClick={() => { setAuthMode('login'); setAuthError(''); setAuthSuccess(''); }}
                      className={`flex-1 pb-3 uppercase tracking-wider transition-all font-semibold ${authMode === 'login' ? 'text-[#D4AF37] border-b-2 border-[#D4AF37]' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                      {language === 'ar' ? 'تسجيل دخول' : 'Sign In'}
                    </button>
                    <button
                      onClick={() => { setAuthMode('register'); setAuthError(''); setAuthSuccess(''); }}
                      className={`flex-1 pb-3 uppercase tracking-wider transition-all font-semibold ${authMode === 'register' ? 'text-[#D4AF37] border-b-2 border-[#D4AF37]' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                      {language === 'ar' ? 'إنشاء حساب عميل' : 'Register'}
                    </button>
                  </div>

                  {/* Errors / Success Alerts */}
                  {authError && (
                    <div className="p-3 bg-red-950/20 border border-red-500/25 rounded text-red-400 text-xs font-mono flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                      <span>{authError}</span>
                    </div>
                  )}

                  {authSuccess && (
                    <div className="p-3 bg-green-950/20 border border-green-500/25 rounded text-green-400 text-xs font-mono flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                      <span>{authSuccess}</span>
                    </div>
                  )}

                  {/* Auth Form input fields */}
                  <form onSubmit={handleAuthSubmit} className="space-y-4">
                    
                    {authMode === 'register' && (
                      <div>
                        <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1.5">
                          {language === 'ar' ? 'الاسم الكامل *' : 'Full Name *'}
                        </label>
                        <div className="relative">
                          <User className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                          <input
                            type="text"
                            required
                            placeholder={language === 'ar' ? 'الاسم الكامل' : 'e.g. Julian Sterling'}
                            value={nameInput}
                            onChange={(e) => setNameInput(e.target.value)}
                            className="w-full bg-[#121212] border border-[#D4AF37]/20 focus:border-[#D4AF37] text-xs text-white pl-10 pr-4 py-3 rounded outline-none font-sans"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1.5">
                        {language === 'ar' ? 'البريد الإلكتروني *' : 'Email Address *'}
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                        <input
                          type="email"
                          required
                          placeholder={language === 'ar' ? 'البريد الإلكتروني' : 'sterling@ luxuryholdings.com'}
                          value={emailInput}
                          onChange={(e) => setEmailInput(e.target.value)}
                          className="w-full bg-[#121212] border border-[#D4AF37]/20 focus:border-[#D4AF37] text-xs text-white pl-10 pr-4 py-3 rounded outline-none font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1.5">
                        {language === 'ar' ? 'كلمة المرور *' : 'Password *'}
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                        <input
                          type="password"
                          required
                          placeholder="••••••••"
                          value={passwordInput}
                          onChange={(e) => setPasswordInput(e.target.value)}
                          className="w-full bg-[#121212] border border-[#D4AF37]/20 focus:border-[#D4AF37] text-xs text-white pl-10 pr-4 py-3 rounded outline-none font-mono"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="liquid-glass-btn w-full h-11 bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 text-[#D4AF37] font-semibold text-xs font-mono uppercase tracking-widest rounded-full transition-all hover:shadow-[0_0_15px_rgba(212,175,55,0.3)] border border-[#D4AF37]/30 flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-4 h-4" />
                      {authMode === 'login' 
                        ? (language === 'ar' ? 'تسجيل الدخول' : 'Sign In') 
                        : (language === 'ar' ? 'إنشاء حساب جديد' : 'Register Account')}
                    </button>

                    <div className="relative my-4 flex items-center justify-center">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-[#D4AF37]/15"></div>
                      </div>
                      <span className="relative px-3 bg-[#0A0A0A] text-[9px] font-mono uppercase tracking-wider text-gray-500">
                        {language === 'ar' ? 'أو' : 'OR'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      className="w-full h-11 bg-black/40 hover:bg-[#D4AF37]/10 border border-[#D4AF37]/30 hover:border-[#D4AF37] text-white font-semibold text-xs font-mono uppercase tracking-widest rounded-full transition-all hover:shadow-[0_0_15px_rgba(212,175,55,0.2)] flex items-center justify-center gap-2"
                    >
                      <svg className="w-4 h-4 text-[#D4AF37]" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12.24 10.285V13.4h6.887C18.2 15.614 15.645 18 12.24 18c-3.86 0-7-3.14-7-7s3.14-7 7-7c1.73 0 3.3.63 4.5 1.67l2.42-2.42C17.395 1.74 14.93 1 12.24 1c-5.52 0-10 4.48-10 10s4.48 10 10 10c5.78 0 9.6-4.06 9.6-9.78 0-.66-.06-1.3-.18-1.935H12.24z"/>
                      </svg>
                      {language === 'ar' ? 'الاستمرار باستخدام جوجل' : 'Continue with Google'}
                    </button>
                  </form>



                  {authMode === 'register' && (
                    <p className="text-[10px] text-center text-gray-500 font-sans leading-relaxed">
                      {language === 'ar'
                        ? 'ملاحظة: التسجيل متاح للعملاء فقط. حسابات الموظفين يتم إنشاؤها عبر الإدارة.'
                        : 'Note: Public registration is restricted to clients. Employee accounts must be created from the Administrative personnel panel.'}
                    </p>
                  )}

                </div>
              </div>
            )}

          </div>
        )}

      </main>

      {/* 3. CORE AGENCY FOOTER Bar */}
      <footer className="bg-[#000000] border-t border-[#D4AF37]/20 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-start">
          <div className="space-y-2">
            <h2 className="font-serif-gold text-lg tracking-[0.25em] text-[#D4AF37] font-bold">{settings.siteName || t('brandLogoTitle')}</h2>
            <p className="text-[10px] text-gray-500 font-mono uppercase tracking-[0.3em] -mt-1 leading-none font-semibold">
              {t('brandLogoSubtitle')}
            </p>
            <p className="text-[10px] text-gray-600 font-mono">
              © {new Date().getFullYear()} {t('brandLogoTitle')} Group • Secured Firestore clearance records database
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <button 
              onClick={() => setIsContactOpen(true)}
              className="px-6 py-3 border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37]/10 hover:shadow-[0_0_10px_rgba(212,175,55,0.2)] text-xs font-mono uppercase tracking-widest rounded transition-all font-semibold"
              id="footer-contact-trigger"
            >
              ✦ {t('connectWithUs')}
            </button>
          </div>
        </div>
      </footer>

      {/* 4. CONCIERGE CHANNELS MODAL POPUP */}
      <ContactModal 
        settings={settings}
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
      />

      {/* 5. FLOATING FALLBACK PUSH NOTIFICATION ALERT */}
      {pushNotification && (
        <FallbackNotification 
          title={pushNotification.title}
          body={pushNotification.body}
          onClose={() => setPushNotification(null)}
        />
      )}

    </div>
  );
}
