import React, { useState, useEffect } from 'react';
import { mockDatabase } from '../firebase';
import { AppUser, DesignRequest } from '../types';
import { 
  FileText, Sparkles, MessageSquare, Clock, Plus, 
  ChevronRight, HelpCircle, X, Printer
} from 'lucide-react';
import Questionnaire from './Questionnaire';
import InboxAndChat from './InboxAndChat';
import { useLanguage } from '../translations';

interface ClientDashProps {
  currentUser: AppUser;
}

export default function ClientDash({ currentUser }: ClientDashProps) {
  const [requests, setRequests] = useState<DesignRequest[]>([]);
  const [showQuestionnaire, setShowQuestionnaire] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'communication'>('overview');
  const [activeInvoice, setActiveInvoice] = useState<DesignRequest | null>(null);
  const { t, language } = useLanguage();

  useEffect(() => {
    // Keep clients requests list synchronized
    const syncData = () => {
      const allReqs = mockDatabase.getRequests();
      // Filter list specifically matching current logged in Client
      const clientReqs = allReqs.filter(r => r.clientUid === currentUser.uid);
      setRequests(clientReqs);
    };

    syncData();
    const unsub = mockDatabase.subscribe(() => {
      syncData();
    });
    return unsub;
  }, [currentUser]);

  const handleBriefingSuccess = () => {
    setShowQuestionnaire(false);
    setActiveTab('overview');
  };

  // Local localized dictionaries for Client Workspace
  const s = {
    myBriefsHistory: language === 'ar' ? 'سجل مواصفات التصاميم الخاصة بي' : 'My Design Briefings History',
    noHistory: language === 'ar' ? 'لا يوجد سجل مسجل حالياً' : 'No history recorded',
    noHistoryDesc: language === 'ar' ? 'انقر على مفتاح الإجراء في الأعلى كشريك معتمد من أوريوم لبدء وتفعيل تواصل مباشر.' : 'Click "✦ Request New Design Brief" or use the top right action key to initiate contact.',
    reqNewDesign: language === 'ar' ? 'طلب تصميم جديد' : 'Request New Design',
    workspaceAssistance: language === 'ar' ? 'مساعدة مساحة العمل' : 'Workspace Assistance',
    directSupport: language === 'ar' ? 'قنوات الدعم المباشر الفوري' : 'Direct Support Channels',
    directSupportDesc: language === 'ar' ? 'لديك استفسارات معينة للمصممين؟ استخدم قنوات المحادثة والدردشة مع الإدارة الفنية مباشرة.' : 'Questions regarding specific layout items? Use the live concierge text messaging module to talk directly to Evelyn and Gabriel in real time.',
    openChatThreads: language === 'ar' ? 'فتح قنوات المحادثة الفورية' : 'Open Chat Threads',
    corpGuidelines: language === 'ar' ? 'الموجهات الفنية للخدمة' : 'Corporate Guidelines',
    guide1: language === 'ar' ? 'يرجى تقديم مواصفات حقيقية للمنشأة لضمان جودة الأداء.' : 'Submit briefings with authentic company profiles.',
    guide2: language === 'ar' ? 'تفعيل أي توجيه يؤدي لفتح خط تواصل مخصص في لوحتكم.' : 'Requests automatically activate a personal chat threads.',
    guide3: language === 'ar' ? 'يتم إصدار مفهوم الهوية المبدئي خلال 48-72 ساعة عمل فنية.' : 'Expect primary concept releases within 48-72 design hours.',
    converseArtDirection: language === 'ar' ? 'المحادثة الآمنة مع الإدارة الفنية' : 'Converse with Art Direction',
    received: language === 'ar' ? 'نشأت ودخلت' : 'Received',
    inProduction: language === 'ar' ? 'قيد الصياغة والهندسة' : 'In Production',
    released: language === 'ar' ? 'أطلقت واعتمدت' : 'Released',
  };

  return (
    <div className="py-12 px-6 max-w-7xl mx-auto" id="client-workspace-viewport">
      
      {/* Upper Brand bar */}
      <div className="border-b border-[#D4AF37]/20 pb-6 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 text-start">
          <div className="w-12 h-12 border border-[#D4AF37]/35 p-0.5 rounded-full overflow-hidden shrink-0 flex items-center justify-center bg-black">
            {mockDatabase.getSettings().logoUrl ? (
              <img 
                src={mockDatabase.getSettings().logoUrl} 
                alt="Avatar" 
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
              <div className="w-full h-full rounded-full bg-neutral-900 flex items-center justify-center text-xs text-[#D4AF37] font-mono font-bold">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.4em] text-[#D4AF37]">
              {t('privateSalon')}
            </span>
            <h2 className="text-2xl md:text-3xl font-serif-gold tracking-widest text-[#D4AF37] font-bold mt-1 uppercase">
              {t('workspaceTitle')}
            </h2>
            <p className="text-xs text-gray-400 font-sans mt-1">
              {t('welcomeBack')} <span className="text-[#D4AF37] font-semibold">{currentUser.name}</span>.
            </p>
          </div>
        </div>

        {/* Action Toggle controls */}
        {!showQuestionnaire && (
          <div className="flex gap-2 text-xs font-mono tracking-wider flex-wrap">
            <button 
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 border transition-all rounded ${activeTab === 'overview' ? 'bg-[#D4AF37] text-black font-semibold border-[#D4AF37]' : 'border-[#D4AF37]/25 text-gray-300 hover:border-[#D4AF37]/50'}`}
            >
              {t('myBriefs')}
            </button>
            <button 
              onClick={() => setActiveTab('communication')}
              className={`px-4 py-2 border transition-all rounded ${activeTab === 'communication' ? 'bg-[#D4AF37] text-black font-semibold border-[#D4AF37]' : 'border-[#D4AF37]/25 text-gray-300 hover:border-[#D4AF37]/50'}`}
            >
              {t('conciergeMessages')}
            </button>
          </div>
        )}
      </div>

      {/* QUESTIONNAIRE OVERLAY SCREEN */}
      {showQuestionnaire ? (
        <div className="space-y-6">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <button 
              onClick={() => setShowQuestionnaire(false)}
              className="text-xs font-mono uppercase text-gray-400 hover:text-[#D4AF37] tracking-wider transition-colors"
            >
              {t('returnDashboard')}
            </button>
          </div>
          <Questionnaire 
            currentUser={currentUser} 
            onSuccess={handleBriefingSuccess} 
            onCancel={() => setShowQuestionnaire(false)} 
          />
        </div>
      ) : (
        <>
          {/* TAB 1: OVERVIEW & BRIEFS DATA */}
          {activeTab === 'overview' && (
            <div className="space-y-10">
              
              {/* Summary Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-start">
                
                {/* Card 1: Total briefs registered */}
                <div className="liquid-glass p-6 rounded shadow-md flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block mb-1">
                      {t('registeredBriefs')}
                    </span>
                    <span className="text-2xl font-mono text-[#D4AF37] font-semibold">{requests.length}</span>
                  </div>
                  <div className="p-3 bg-black rounded border border-[#D4AF37]/15">
                    <FileText className="w-5 h-5 text-[#D4AF37]" />
                  </div>
                </div>

                {/* Card 2: Active Timeline statuses */}
                <div className="liquid-glass p-6 rounded shadow-md flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block mb-1">
                      {t('designingActive')}
                    </span>
                    <span className="text-2xl font-mono text-[#D4AF37] font-semibold">
                      {requests.filter(r => r.status === 'in-progress' || r.status === 'pending').length}
                    </span>
                  </div>
                  <div className="p-3 bg-black rounded border border-[#D4AF37]/15">
                    <Clock className="w-5 h-5 text-[#D4AF37]" />
                  </div>
                </div>

                {/* Card 3: Completed masterpieces */}
                <div className="liquid-glass p-6 rounded shadow-lg flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-[#D4AF37] uppercase tracking-widest block mb-1">
                      {t('aestheticsReleased')}
                    </span>
                    <span className="text-2xl font-mono text-[#D4AF37] font-bold">
                      {requests.filter(r => r.status === 'completed').length}
                    </span>
                  </div>
                  <button 
                    onClick={() => setShowQuestionnaire(true)}
                    className="p-3 bg-[#D4AF37] rounded hover:bg-gold-light transition-colors text-black font-semibold flex items-center justify-center"
                    title={t('releaseAestheticsBtn')}
                    id="client-request-design-btn"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>

              </div>

              {/* Grid: Request Queue List & Interactive Milestones Progress */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Left Queue Section (Lists past submitted requests and statuses) */}
                <div className="lg:col-span-2 space-y-6 text-start">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif-gold text-sm tracking-widest text-[#D4AF37] uppercase font-semibold">
                      {s.myBriefsHistory}
                    </h3>
                  </div>

                  {requests.length === 0 ? (
                    <div className="py-20 text-center border border-dashed border-[#D4AF37]/15 bg-[#121212] rounded">
                      <HelpCircle className="w-8 h-8 text-gray-600 mx-auto mb-3" />
                      <p className="text-xs font-mono uppercase text-gray-500 tracking-wider">{s.noHistory}</p>
                      <p className="text-xs text-gray-600 mt-2 max-w-xs mx-auto">{s.noHistoryDesc}</p>
                      <button 
                        onClick={() => setShowQuestionnaire(true)}
                        className="mt-4 inline-flex items-center gap-2 bg-[#D4AF37] text-black text-[11px] font-mono px-4 py-2 rounded font-semibold uppercase hover:bg-gold-light transition-colors"
                      >
                        {s.reqNewDesign}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {requests.map((r) => (
                        <div 
                          key={r.id}
                          className="liquid-glass p-5 rounded flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                          id={`client-brief-${r.id}`}
                        >
                          <div>
                            <div className="flex items-center gap-2 mb-1.5 flex-wrap text-start">
                              <span className="font-serif-gold text-gold-light font-semibold uppercase text-md">
                                {r.companyName}
                              </span>
                              <span className="text-[9px] bg-[#D4AF37]/10 font-mono border border-gray-800 px-2.5 py-0.5 text-gray-400 max-h-5 uppercase tracking-wider">
                                {r.designType.replace('-', ' ')}
                              </span>
                            </div>
                            
                            {/* Simple timeline milestone indicator */}
                            <div className="flex items-center gap-3 text-[10px] text-gray-500 font-mono mt-3">
                              <span className={`${r.status !== 'completed' && r.status !== 'cancelled' ? 'text-[#D4AF37]' : ''}`}>
                                {s.received}
                              </span>
                              <ChevronRight className="w-3 h-3 text-gray-700" />
                              <span className={`${r.status === 'in-progress' ? 'text-[#D4AF37] font-semibold' : ''}`}>
                                {s.inProduction}
                              </span>
                              <ChevronRight className="w-3 h-3 text-gray-700" />
                              <span className={`${r.status === 'completed' ? 'text-green-500 font-semibold' : ''}`}>
                                {s.released}
                              </span>
                            </div>

                          </div>

                          <div className="text-start sm:text-end sm:border-l sm:border-white/5 sm:pl-6 min-w-36">
                            <span className={`inline-block text-[10px] font-mono px-3 py-1 rounded font-semibold uppercase tracking-widest ${
                              r.status === 'completed' ? 'bg-green-600 text-white' :
                              r.status === 'in-progress' ? 'bg-amber-600 text-white' :
                              r.status === 'cancelled' ? 'bg-red-900 border border-red-700 text-white' :
                              'bg-gray-800 text-gray-300'
                            }`}>
                              ✦ {r.status}
                            </span>
                            <span className="block text-[8px] text-gray-600 font-mono uppercase tracking-widest mt-2">
                              Ref: {r.id}
                            </span>
                            {r.invoiceGenerated && (
                              <button
                                onClick={() => setActiveInvoice(r)}
                                className="mt-2.5 w-full text-center text-[10px] font-mono px-3 py-1 border border-[#D4AF37]/45 hover:border-[#D4AF37] text-[#D4AF37] rounded-full transition-all bg-transparent hover:bg-[#D4AF37]/10"
                              >
                                {language === 'ar' ? 'الفاتورة' : 'Invoice / الفاتورة'}
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                </div>

                {/* Right Interactive Concierge Assistance Sidebar */}
                <div className="space-y-6 text-start">
                  <h3 className="font-serif-gold text-sm tracking-widest text-[#D4AF37] uppercase font-semibold">
                    {s.workspaceAssistance}
                  </h3>

                  <div className="liquid-glass p-5 rounded space-y-4">
                    <span className="text-[9px] font-mono text-gray-500 tracking-wider block uppercase mb-1">
                      {s.directSupport}
                    </span>
                    <p className="text-xs text-gray-400 font-sans leading-relaxed">
                      {s.directSupportDesc}
                    </p>
                    <button 
                      onClick={() => setActiveTab('communication')}
                      className="w-full py-2 bg-transparent hover:bg-[#D4AF37]/10 border border-[#D4AF37]/45 text-xs text-[#D4AF37] font-mono uppercase rounded font-semibold tracking-wider transition-colors flex items-center justify-center gap-1.5"
                    >
                      <MessageSquare className="w-4 h-4" /> {s.openChatThreads}
                    </button>
                  </div>

                  <div className="liquid-glass p-5 rounded">
                    <span className="text-[9px] font-mono text-gray-500 tracking-wider block uppercase mb-2">
                      {s.corpGuidelines}
                    </span>
                    <ul className="space-y-2 text-[11px] text-gray-400 leading-normal font-sans">
                      <li className="flex gap-1.5">✦ <span>{s.guide1}</span></li>
                      <li className="flex gap-1.5">✦ <span>{s.guide2}</span></li>
                      <li className="flex gap-1.5">✦ <span>{s.guide3}</span></li>
                    </ul>
                  </div>

                </div>

              </div>

            </div>
          )}

          {/* TAB 2: CONCIERGE CHAT MESSAGES */}
          {activeTab === 'communication' && (
            <div className="space-y-4 text-start">
              <h3 className="font-serif-gold text-lg text-[#D4AF37] tracking-widest uppercase mb-2">
                {s.converseArtDirection}
              </h3>
              <InboxAndChat currentUser={currentUser} />
            </div>
          )}
        </>
      )}

      {/* PDF INVOICE SPECIFICATION MODAL */}
      {activeInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md" id="invoice-modal">
          <div className="bg-[#0A0A0A] border border-[#D4AF37] max-w-lg w-full rounded p-6 sm:p-8 relative gold-glow print:border-none print:bg-white print:text-black">
            
            <button 
              onClick={() => setActiveInvoice(null)}
              className="absolute top-4 right-4 text-gray-500 hover:text-white print:hidden"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Invoice content layout */}
            <div className="space-y-6 text-left" id="print-area">
              <div className="flex justify-between items-start border-b border-[#D4AF37]/25 pb-6">
                <div>
                  <h1 className="font-serif-gold text-2xl text-[#D4AF37] tracking-[0.15em] font-bold uppercase print:text-black">
                    MK AGENCY
                  </h1>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono text-gray-500 uppercase block">Invoice Serial</span>
                  <span className="font-mono text-sm text-[#D4AF37] font-semibold print:text-black">#INV-{activeInvoice.id.substring(4, 10).toUpperCase()}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                <div>
                  <span className="text-gray-500 block text-[9px] uppercase mb-0.5">{language === 'ar' ? 'فاتورة موجهة لـ:' : 'Billed To:'}</span>
                  <p className="font-sans font-bold text-gray-200 print:text-black">{activeInvoice.clientName}</p>
                  <p className="text-gray-400 font-sans print:text-gray-700">{activeInvoice.contactEmail || activeInvoice.contactPhone}</p>
                </div>
                <div className="text-right">
                  <span className="text-gray-500 block text-[9px] uppercase mb-0.5">Issue Date</span>
                  <p className="text-gray-200 print:text-black">{new Date(activeInvoice.updatedAt).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Items grid */}
              <div className="border border-white/5 rounded overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#121212] text-gray-400 font-mono text-[9px] uppercase print:bg-gray-100 print:text-black">
                    <tr>
                      <th className="py-2 px-4">{language === 'ar' ? 'الخدمة' : 'Item Scope'}</th>
                      <th className="py-2 px-4 text-center font-mono">{language === 'ar' ? 'الكمية' : 'Qty'}</th>
                      <th className="py-2 px-4 text-right font-mono">{language === 'ar' ? 'سعر الوحدة' : 'Unit Cost'}</th>
                      <th className="py-2 px-4 text-right font-mono">{language === 'ar' ? 'الإجمالي' : 'Subtotal'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 print:divide-gray-200">
                    {activeInvoice.selectedServices && activeInvoice.selectedServices.length > 0 ? (
                      activeInvoice.selectedServices.map((item, idx) => (
                        <tr key={idx} className="text-gray-300 print:text-black">
                          <td className="py-3 px-4 font-sans">
                            <span className="font-semibold block text-xs">{language === 'ar' ? item.nameAr : item.name}</span>
                            {item.comment && (
                              <span className="block text-[10px] text-gray-500 mt-0.5 italic">{item.comment}</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center font-mono">{item.quantity}</td>
                          <td className="py-3 px-4 text-right font-mono">${item.price.toLocaleString()}</td>
                          <td className="py-3 px-4 text-right font-mono">${(item.price * item.quantity).toLocaleString()}</td>
                        </tr>
                      ))
                    ) : (
                      <tr className="text-gray-300 print:text-black">
                        <td className="py-3 px-4 font-sans">
                          <span className="font-semibold block text-xs">
                            {activeInvoice.companyName} ({activeInvoice.designType.replace('-', ' ')})
                          </span>
                          <span className="block text-[8px] font-mono text-gray-500 uppercase mt-0.5">Aesthetic: {activeInvoice.styleSelection}</span>
                        </td>
                        <td className="py-3 px-4 text-center font-mono">{activeInvoice.quantity}</td>
                        <td className="py-3 px-4 text-right font-mono">-</td>
                        <td className="py-3 px-4 text-right font-mono">${(activeInvoice.price || 0).toLocaleString()}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Invoicing sum */}
              <div className="flex justify-between items-center border-t border-[#D4AF37]/25 pt-4">
                <div>
                  <span className="text-[10px] font-mono text-gray-500 uppercase block">Payment Status</span>
                  <span className={`inline-block text-[9px] font-mono uppercase tracking-widest px-2.5 py-0.5 rounded font-semibold ${
                    activeInvoice.paymentStatus === 'paid' 
                      ? 'bg-green-950/20 text-green-400 print:text-green-700' 
                      : 'bg-red-950/20 text-red-400 print:text-red-700'
                  }`}>
                    {activeInvoice.paymentStatus === 'paid' 
                      ? (language === 'ar' ? 'تم الدفع بنجاح' : 'Paid') 
                      : (language === 'ar' ? 'لم يسدد بعد' : 'Unpaid')}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-gray-500 font-mono text-[10px] uppercase block">{language === 'ar' ? 'المبلغ الإجمالي المطلوب دفعه:' : 'Total Amount Due:'}</span>
                  <span className="text-lg font-mono font-bold text-[#D4AF37] print:text-black">${(activeInvoice.price || 0).toLocaleString()}</span>
                </div>
              </div>

            </div>

            {/* Print action footer */}
            <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-white/5 print:hidden font-mono">
              <button 
                onClick={() => setActiveInvoice(null)}
                className="px-4 py-2 border border-neutral-800 text-xs text-gray-400 uppercase tracking-wider rounded-full hover:bg-neutral-900"
              >
                {language === 'ar' ? 'إغلاق' : 'Close'}
              </button>
              
              <button 
                onClick={() => window.print()}
                className="px-5 py-2 bg-[#D4AF37] text-black font-semibold text-xs uppercase tracking-wider rounded-full hover:bg-gold-light flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                {language === 'ar' ? 'طباعة الفاتورة' : 'Print Invoice'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
