import React, { useState, useEffect } from 'react';
import { mockDatabase } from '../firebase';
import { PortfolioProject, AppUser } from '../types';
import { ArrowRight, Image as ImageIcon } from 'lucide-react';
import { useLanguage } from '../translations';

interface PortfolioProps {
  currentUser: AppUser | null;
  onNavigate: (view: 'landing' | 'workspace') => void;
  onRequestDesignClick: () => void;
}

export default function Portfolio({ currentUser, onNavigate, onRequestDesignClick }: PortfolioProps) {
  const [projects, setProjects] = useState<PortfolioProject[]>(mockDatabase.getProjects());
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const { t, language } = useLanguage();

  useEffect(() => {
    // Keep portfolio dynamically synced in case a director uploads a new project
    const unsub = mockDatabase.subscribe(() => {
      setProjects(mockDatabase.getProjects());
    });
    return unsub;
  }, []);

  const categories = ['All', 'Logo & Branding', 'Digital Campaigns', 'High-Fidelity UI/UX'];

  const getTranslatedCategoryName = (cat: string) => {
    switch (cat) {
      case 'All': return t('filterAll');
      case 'Logo & Branding': return t('filterLogoBranding');
      case 'Digital Campaigns': return t('filterDigitalCampaigns');
      case 'High-Fidelity UI/UX': return t('filterHiFiUI');
      default: return cat;
    }
  };

  const filteredProjects = selectedCategory === 'All' 
    ? projects 
    : projects.filter(p => p.category === selectedCategory);

  return (
    <section className="py-20 px-6 max-w-7xl mx-auto" id="portfolio-showcase">
      {/* Editorial Slogan Hero Intro */}
      <div className="text-center mb-16 max-w-3xl mx-auto flex flex-col items-center">
        <span className="text-[10px] uppercase tracking-[0.5em] text-[#D4AF37] font-mono mb-3 block animate-pulse font-bold">
          {t('curatedMasterpieces')}
        </span>
        <h2 className="text-3xl md:text-5xl font-serif-gold tracking-widest text-[#D4AF37] mb-6 font-semibold">
          {t('artOfExtraordinary')}
        </h2>
        <div className="w-16 h-[1px] bg-[#D4AF37] mb-6"></div>
        <p className="text-gray-400 text-sm md:text-base tracking-wide leading-relaxed font-sans max-w-2xl">
          {t('portfolioDesc')}
        </p>
      </div>

      {/* Category Selection Filter Bar */}
      <div className="flex flex-wrap justify-center gap-2 md:gap-4 mb-12">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-5 py-2 text-xs font-mono tracking-widest uppercase transition-all rounded ${
              selectedCategory === cat
                ? 'bg-[#D4AF37] text-black font-semibold shadow-[0_0_12px_rgba(212,175,55,0.4)]'
                : 'border border-[#D4AF37]/20 text-gray-400 hover:text-[#D4AF37] hover:border-[#D4AF37]/50'
            }`}
          >
            {getTranslatedCategoryName(cat)}
          </button>
        ))}
      </div>

      {/* Elegant Editorial Masonry Grid */}
      {filteredProjects.length === 0 ? (
        <div className="text-center py-24 border border-dashed border-[#D4AF37]/25 rounded bg-[#121212]">
          <ImageIcon className="w-8 h-8 mx-auto text-gray-600 mb-3" />
          <p className="text-xs font-mono uppercase text-gray-500 tracking-widest">{t('noProjects')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {filteredProjects.map((project, idx) => {
            // Determine custom Bento-Grid spanning parameters when "All" is active for spectacular design rhythm
            let bentoClasses = "md:col-span-1 md:row-span-1 min-h-[350px]";
            if (selectedCategory === 'All') {
              if (idx === 0) bentoClasses = "md:col-span-2 md:row-span-1 min-h-[380px]";
              else if (idx === 1) bentoClasses = "md:col-span-1 md:row-span-2 min-h-[580px]";
              else if (idx === 2) bentoClasses = "md:col-span-1 md:row-span-1 min-h-[320px]";
              else if (idx === 3) bentoClasses = "md:col-span-1 md:row-span-1 min-h-[320px]";
              else if (idx === 4) bentoClasses = "md:col-span-2 md:row-span-1 min-h-[320px]";
            }

            return (
              <div 
                key={project.id}
                className={`group liquid-glass overflow-hidden rounded relative flex flex-col justify-between hover:scale-[1.01] hover:border-[#D4AF37]/40 transition-all duration-700 ${bentoClasses}`}
                id={`project-${project.id}`}
              >
                {/* Simulated fluid golden light source behind card */}
                <div className="absolute top-[-40px] right-[-40px] w-36 h-36 bg-[#D4AF37]/5 blur-2xl rounded-full group-hover:scale-125 group-hover:bg-[#D4AF37]/15 transition-all duration-700 pointer-events-none"></div>

                {/* Cover Photo */}
                <div className="relative flex-grow overflow-hidden bg-black/40 min-h-[180px]">
                  <img 
                    src={project.imageUrl} 
                    alt={project.title}
                    className="w-full h-full object-cover grayscale brightness-75 contrast-110 group-hover:grayscale-0 group-hover:brightness-95 group-hover:scale-105 transition-all duration-700 absolute inset-0"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      // fallback image in case unsplash/custom url is bad
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=600';
                    }}
                  />
                  {/* Glass matte dark overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0add] via-transparent to-transparent opacity-90"></div>
                  
                  <span className="absolute top-4 left-4 text-[9px] font-mono uppercase tracking-[0.2em] bg-black/80 text-[#D4AF37] border border-[#D4AF37]/25 px-2.5 py-1 z-10 backdrop-blur rounded-sm">
                    {getTranslatedCategoryName(project.category)}
                  </span>
                </div>

                {/* Title & Description Details with premium layout font */}
                <div className="p-6 bg-[#0a0a0add] relative z-10 flex flex-col justify-between border-t border-[#D4AF37]/10">
                  <div className="space-y-2">
                    <h3 className="font-serif-gold text-lg text-[#D4AF37] tracking-[0.1em] uppercase font-semibold">
                      {project.title}
                    </h3>
                    <p className="text-xs text-gray-400 tracking-wide leading-relaxed font-sans">
                      {project.description}
                    </p>
                  </div>
                  <div className="border-t border-[#D4AF37]/10 pt-4 mt-4 flex items-center justify-between">
                    <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">
                      {language === 'en' ? 'MK DESIGN STUDIOS' : 'استوديوهات MK للتصميم'}
                    </span>
                    <span className="text-[10px] font-mono text-gray-500">
                      {new Date(project.createdAt).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'short' })}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Exquisite Action Banner for Requests */}
      <div className="mt-20 p-8 md:p-12 border border-[#D4AF37]/45 rounded bg-gradient-to-br from-[#121212] via-[#000000] to-[#121212] text-center max-w-4xl mx-auto relative overflow-hidden gold-glow">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4AF37]/5 blur-3xl rounded-full"></div>
        <span className="text-xs font-mono uppercase tracking-[0.4em] text-[#D4AF37] block mb-4">
          {t('beginMasterpiece')}
        </span>
        <h3 className="text-xl md:text-3xl font-serif-gold text-[#D4AF37] tracking-widest mb-6 font-semibold uppercase">
          {t('initiatingDesignDirectives')}
        </h3>
        <p className="text-gray-400 text-xs md:text-sm tracking-wide max-w-2xl mx-auto mb-8 font-sans leading-relaxed">
          {t('actionBannerDesc')}
        </p>

        {currentUser ? (
          <button 
            onClick={() => onNavigate('workspace')}
            className="inline-flex items-center gap-3 bg-[#D4AF37] text-black text-xs font-mono uppercase tracking-widest font-semibold px-8 py-4 rounded hover:bg-gold-light hover:shadow-[0_0_15px_rgba(212,175,55,0.4)] transition-all"
            id="workspace-cta"
          >
            {t('launchWorkspace')}
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button 
            onClick={onRequestDesignClick}
            className="inline-flex items-center gap-3 bg-transparent border border-[#D4AF37] text-[#D4AF37] text-xs font-mono uppercase tracking-widest font-semibold px-8 py-4 rounded hover:bg-[#D4AF37]/15 hover:shadow-[0_0_10px_rgba(212,175,55,0.2)] transition-all"
            id="register-cta"
          >
            {t('requestBrief')}
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </section>
  );
}
