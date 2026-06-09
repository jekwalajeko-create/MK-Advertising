import React, { useEffect } from 'react';
import { Bell, X, Sparkles } from 'lucide-react';

interface FallbackNotificationProps {
  title: string;
  body: string;
  onClose: () => void;
}

export default function FallbackNotification({ title, body, onClose }: FallbackNotificationProps) {
  useEffect(() => {
    // Auto collapse after 5 seconds
    const timer = setTimeout(() => {
      onClose();
    }, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div 
      className="fixed top-24 right-6 z-50 max-w-sm w-full bg-[#121212]/95 border-2 border-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.35)] rounded p-4 flex gap-3 animate-in slide-in-from-top-4 duration-300 backdrop-blur-md"
      id="fallback-push-banner"
    >
      <div className="w-8 h-8 rounded border border-[#D4AF37] flex items-center justify-center bg-black/50 text-[#D4AF37] shrink-0 animate-bounce">
        <Bell className="w-4 h-4" />
      </div>

      <div className="flex-1 text-left">
        <h4 className="text-xs font-serif-gold font-bold tracking-wider text-[#D4AF37] uppercase flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-gold-light" />
          {title}
        </h4>
        <p className="text-[11px] text-gray-300 mt-1 font-sans leading-relaxed">
          {body}
        </p>
      </div>

      <button 
        onClick={onClose}
        className="text-gray-500 hover:text-white shrink-0 self-start"
        id="dismiss-push-banner"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
