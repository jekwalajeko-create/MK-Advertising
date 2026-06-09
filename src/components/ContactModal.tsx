import React, { useState } from 'react';
import { SiteSettings } from '../types';
import { Mail, Phone, Globe, Copy, Check, X } from 'lucide-react';
import { useLanguage } from '../translations';

interface ContactModalProps {
  settings: SiteSettings;
  isOpen: boolean;
  onClose: () => void;
}

export default function ContactModal({ settings, isOpen, onClose }: ContactModalProps) {
  const [copied, setCopied] = useState(false);
  const { language, t } = useLanguage();

  if (!isOpen) return null;

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(settings.supportEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  // Prepares a luxurious concierge whatsapp string message
  const whatsappUrl = `https://wa.me/${settings.whatsappPhone.replace(/[\s+()-]/g, '')}?text=Hello%20${encodeURIComponent(settings.siteName || 'MK')},%20I'd%2520like%2520to%2520discuss%2520a%2520bespoke%2520design%2520brief.`;

  // Local Arabic translations
  const labels = {
    bespokeInquiry: language === 'ar' ? '✦ نقاش واستفسار مخصص' : '✦ Bespoke Inquiry',
    conciergeDesk: language === 'ar' ? `مكتب تواصل ${settings.siteName || 'MK'}` : `${settings.siteName || 'MK'} Concierge Desk`,
    officialMail: language === 'ar' ? 'البريد الإلكتروني للتواصل' : 'Official Concierge Mail',
    secureWhatsApp: language === 'ar' ? 'محادثة واتساب الآمنة' : 'Secure WhatsApp Chat',
    telegramCoord: language === 'ar' ? 'إحداثيات قناة تيليجرام' : 'Telegram Coordinate',
    directLink: language === 'ar' ? 'رابط مباشر ←' : 'Direct Link →',
    disclaimer: language === 'ar' 
      ? '✦ طلبات الإحاطة المباشرة تتجاوز قوائم البريد البسيطة. يرجى تسجيل الدخول أو الاتصال الفوري لمتابعة تسليمات التصميم والمشروعات بشكل ديناميكي.' 
      : '✦ Direct briefing requests bypass simple mailbox queues. Feel free to register or log in instead to track design deliverables dynamically.'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm" id="contact-concierge-modal">
      <div className="bg-[#121212] border border-[#D4AF37] max-w-md w-full rounded p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-300 relative gold-glow">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-[#D4AF37] transition-colors"
          id="close-contact-modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top Header */}
        <div className="text-center mb-6">
          <span className="text-[9px] font-mono uppercase tracking-[0.4em] text-[#D4AF37] mb-1.5 block">
            {labels.bespokeInquiry}
          </span>
          <h3 className="font-serif-gold text-lg md:text-xl text-[#D4AF37] tracking-widest font-bold uppercase">
            {labels.conciergeDesk}
          </h3>
          <div className="w-12 h-[1px] bg-[#D4AF37] mx-auto mt-3"></div>
        </div>

        {/* Channels */}
        <div className="space-y-4 my-6">
          
          {/* Channel 1: Email Copy Row */}
          <div className="p-4 rounded border border-[#D4AF37]/15 bg-black/40 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded border border-[#D4AF37]/35 flex items-center justify-center bg-[#121212]">
                <Mail className="w-4 h-4 text-[#D4AF37]" />
              </div>
              <div className="text-start">
                <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider block">{labels.officialMail}</span>
                <span className="text-xs font-mono font-semibold text-gray-200">{settings.supportEmail}</span>
              </div>
            </div>
            
            <button 
              onClick={handleCopyEmail}
              className={`p-2 rounded border transition-all ${
                copied 
                  ? 'bg-green-950/20 border-green-500 text-green-400' 
                  : 'border-[#D4AF37]/30 hover:border-[#D4AF37] text-gray-400 hover:text-[#D4AF37]'
              }`}
              title={t('copyEmail')}
              id="copy-email-btn"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Channel 2: WhatsApp Dynamic Link */}
          <a 
            href={whatsappUrl}
            target="_blank" 
            rel="noopener noreferrer"
            className="p-4 rounded border border-[#D4AF37]/15 hover:border-[#D4AF37]/45 bg-black/40 flex items-center justify-between transition-all group"
            id="whatsapp-direct-link"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded border border-[#D4AF37]/35 flex items-center justify-center bg-[#121212]">
                <Phone className="w-4 h-4 text-[#D4AF37]" />
              </div>
              <div className="text-start justify-start">
                <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider block">{labels.secureWhatsApp}</span>
                <span className="text-xs font-mono font-semibold text-gray-200">{settings.whatsappPhone}</span>
              </div>
            </div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#D4AF37] group-hover:translate-x-1 transition-all">
              {labels.directLink}
            </span>
          </a>

          {/* Channel 3: Telegram Channels Link */}
          <a 
            href={settings.telegramLink}
            target="_blank" 
            rel="noopener noreferrer"
            className="p-4 rounded border border-[#D4AF37]/15 hover:border-[#D4AF37]/45 bg-black/40 flex items-center justify-between transition-all group"
            id="telegram-direct-link"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded border border-[#D4AF37]/35 flex items-center justify-center bg-[#121212]">
                <Globe className="w-4 h-4 text-[#D4AF37]" />
              </div>
              <div className="text-start">
                <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider block">{labels.telegramCoord}</span>
                <span className="text-xs font-mono font-semibold text-gray-200 truncate max-w-44 block">
                  {settings.telegramLink.replace('https://', '')}
                </span>
              </div>
            </div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#D4AF37] group-hover:translate-x-1 transition-all">
              {labels.directLink}
            </span>
          </a>

        </div>

        {/* Footer info statement */}
        <p className="text-[9px] text-gray-600 font-mono text-center leading-normal">
          {labels.disclaimer}
        </p>

      </div>
    </div>
  );
}
