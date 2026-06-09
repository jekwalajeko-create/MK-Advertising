import React, { useState, useEffect } from 'react';
import { AppUser, DesignTask } from '../types';
import { mockDatabase } from '../firebase';
import { 
  CheckCircle2, Play, ExternalLink, Send, 
  Clock, Check, MessageSquare, Briefcase, FileUp
} from 'lucide-react';
import InboxAndChat from './InboxAndChat';
import { useLanguage } from '../translations';

interface DesignerDashProps {
  currentUser: AppUser;
}

export default function DesignerDash({ currentUser }: DesignerDashProps) {
  const [tasks, setTasks] = useState<DesignTask[]>([]);
  const [activeTab, setActiveTab] = useState<'tasks' | 'messages'>('tasks');
  const [submitTaskId, setSubmitTaskId] = useState<string | null>(null);
  const [submitLink, setSubmitLink] = useState('');
  const [submitName, setSubmitName] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  const { language } = useLanguage();

  useEffect(() => {
    const syncData = () => {
      const allTasks = mockDatabase.getTasks();
      const myTasks = allTasks.filter(t => t.assignedDesignerId === currentUser.uid);
      setTasks(myTasks);
    };
    syncData();
    const unsub = mockDatabase.subscribe(() => {
      syncData();
    });
    return unsub;
  }, [currentUser]);

  const handleStartTask = (taskId: string) => {
    mockDatabase.updateTaskStatus(taskId, 'in-progress');
  };

  const handleSubmitWork = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submitTaskId || !submitLink.trim()) return;
    
    mockDatabase.updateTaskStatus(
      submitTaskId, 
      'submitted', 
      submitLink.trim(), 
      submitName.trim() || 'Design Deliverable'
    );
    
    setSubmitTaskId(null);
    setSubmitLink('');
    setSubmitName('');
    setSuccessMsg(language === 'ar' ? 'تم تقديم العمل بنجاح وجاري المراجعة.' : 'Work submitted successfully. Awaiting approval.');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const getTasksByStatus = (status: DesignTask['status']) => {
    return tasks.filter(t => t.status === status);
  };

  const labels = {
    workspace: language === 'ar' ? 'مكتب الإبداع والتنفيذ' : 'Designer Creative Studio',
    tag: language === 'ar' ? '✦ الشغل الموزع والمخططات' : '✦ Technical Allocations',
    welcome: language === 'ar' ? 'يا هلا بيك يا' : 'Welcome,',
    tasksTab: language === 'ar' ? 'المهام واللوحة بتاعتي' : 'Assigned Board',
    chatTab: language === 'ar' ? 'شات الأستوديو' : 'Studio Chat',
    assigned: language === 'ar' ? 'مستلمة جديد' : 'Assigned',
    inProgress: language === 'ar' ? 'شغال عليها دلوقتي' : 'In Progress',
    submitted: language === 'ar' ? 'اترفعت للمراجعة' : 'Submitted',
    approved: language === 'ar' ? 'اتمضت وجاهزة' : 'Approved',
    noTasks: language === 'ar' ? 'مفيش أي مهام متوزعة عليك دلوقتي' : 'No tasks allocated',
    start: language === 'ar' ? 'ابدأ الشغل' : 'Start Task',
    submit: language === 'ar' ? 'ارفع تصميمك' : 'Submit Work',
    viewLink: language === 'ar' ? 'معاينة الرابط' : 'View Work Link',
    submitTitle: language === 'ar' ? 'ارفع المخرج النهائي لشغلك' : 'Submit Design Output Credentials',
    linkPlaceholder: language === 'ar' ? 'رابط التصميم الفاينال (Figma/Drive)' : 'Output Link (e.g. Figma, Drive URL)',
    namePlaceholder: language === 'ar' ? 'اسم النسخة (مثال: المسودة الأولى)' : 'Description Name (e.g. V1 Draft)',
    cancel: language === 'ar' ? 'إلغاء' : 'Cancel',
    sendSubmit: language === 'ar' ? 'تسليم الشغل' : 'Submit Output'
  };

  return (
    <div className="py-12 px-6 max-w-7xl mx-auto luxury-page-load text-start" id="designer-workspace">
      
      {/* Upper header */}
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
              {labels.tag}
            </span>
            <h2 className="text-2xl md:text-3xl font-serif-gold tracking-widest text-[#D4AF37] font-bold mt-1 uppercase">
              {labels.workspace}
            </h2>
            <p className="text-xs text-gray-400 font-sans mt-1">
              {labels.welcome} <span className="text-[#D4AF37] font-semibold">{currentUser.name}</span>
            </p>
          </div>
        </div>

        {/* Tab switchers */}
        <div className="flex gap-2 text-xs font-mono tracking-wider">
          <button 
            onClick={() => setActiveTab('tasks')}
            className={`px-4 py-2 border transition-all rounded ${activeTab === 'tasks' ? 'bg-[#D4AF37] text-black font-semibold border-[#D4AF37]' : 'border-[#D4AF37]/25 text-gray-300 hover:border-[#D4AF37]/50'}`}
          >
            {labels.tasksTab} ({tasks.length})
          </button>
          <button 
            onClick={() => setActiveTab('messages')}
            className={`px-4 py-2 border transition-all rounded ${activeTab === 'messages' ? 'bg-[#D4AF37] text-black font-semibold border-[#D4AF37]' : 'border-[#D4AF37]/25 text-gray-300 hover:border-[#D4AF37]/50'}`}
          >
            {labels.chatTab}
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-3 border border-green-500/25 bg-green-950/10 rounded text-xs text-green-400 font-mono mb-6 max-w-md flex items-center gap-1.5">
          <Check className="w-4 h-4" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main container switcher */}
      {activeTab === 'tasks' ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          
          {/* COLUMN 1: ASSIGNED */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <span className="text-xs font-mono tracking-widest text-gray-400 uppercase font-semibold">
                ✦ {labels.assigned}
              </span>
              <span className="text-[10px] font-mono bg-white/5 text-gray-400 px-2 py-0.5 rounded">
                {getTasksByStatus('assigned').length}
              </span>
            </div>
            
            <div className="space-y-4">
              {getTasksByStatus('assigned').length === 0 ? (
                <p className="text-[10px] font-mono text-gray-600 italic">{labels.noTasks}</p>
              ) : (
                getTasksByStatus('assigned').map(task => (
                  <div key={task.id} className="liquid-glass p-5 rounded space-y-3">
                    <h4 className="font-serif-gold text-sm text-[#D4AF37] uppercase">{task.title}</h4>
                    <span className="text-[9px] bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20 px-2 py-0.5 rounded font-mono uppercase">
                      {task.companyName}
                    </span>
                    <p className="text-xs text-gray-400 font-sans line-clamp-3">{task.description}</p>
                    <button 
                      onClick={() => handleStartTask(task.id)}
                      className="w-full py-2 bg-[#D4AF37]/10 hover:bg-[#D4AF37] border border-[#D4AF37]/30 hover:border-transparent text-xs text-[#D4AF37] hover:text-black font-semibold rounded flex items-center justify-center gap-1.5 transition-all duration-300"
                    >
                      <Play className="w-3.5 h-3.5" />
                      {labels.start}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* COLUMN 2: IN PROGRESS */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <span className="text-xs font-mono tracking-widest text-amber-500 uppercase font-semibold">
                ✦ {labels.inProgress}
              </span>
              <span className="text-[10px] font-mono bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded">
                {getTasksByStatus('in-progress').length}
              </span>
            </div>

            <div className="space-y-4">
              {getTasksByStatus('in-progress').length === 0 ? (
                <p className="text-[10px] font-mono text-gray-600 italic">{labels.noTasks}</p>
              ) : (
                getTasksByStatus('in-progress').map(task => (
                  <div key={task.id} className="liquid-glass p-5 rounded border-amber-500/20 space-y-3">
                    <h4 className="font-serif-gold text-sm text-[#D4AF37] uppercase">{task.title}</h4>
                    <span className="text-[9px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded font-mono uppercase">
                      {task.companyName}
                    </span>
                    <p className="text-xs text-gray-400 font-sans line-clamp-3">{task.description}</p>
                    <button 
                      onClick={() => setSubmitTaskId(task.id)}
                      className="w-full py-2 bg-[#D4AF37] hover:bg-gold-light text-black font-bold text-xs uppercase tracking-wider rounded flex items-center justify-center gap-1.5 transition-all duration-300"
                    >
                      <Briefcase className="w-3.5 h-3.5" />
                      {labels.submit}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* COLUMN 3: SUBMITTED */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <span className="text-xs font-mono tracking-widest text-blue-400 uppercase font-semibold">
                ✦ {labels.submitted}
              </span>
              <span className="text-[10px] font-mono bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded">
                {getTasksByStatus('submitted').length}
              </span>
            </div>

            <div className="space-y-4">
              {getTasksByStatus('submitted').length === 0 ? (
                <p className="text-[10px] font-mono text-gray-600 italic">{labels.noTasks}</p>
              ) : (
                getTasksByStatus('submitted').map(task => (
                  <div key={task.id} className="liquid-glass p-5 rounded border-blue-500/10 space-y-3">
                    <h4 className="font-serif-gold text-sm text-gray-300 uppercase">{task.title}</h4>
                    <span className="text-[9px] bg-blue-500/10 text-blue-300 border border-blue-500/20 px-2 py-0.5 rounded font-mono uppercase">
                      {task.companyName}
                    </span>
                    <p className="text-xs text-gray-400 font-sans line-clamp-3">{task.description}</p>
                    
                    {task.submittedWorkLink && (
                      <a 
                        href={task.submittedWorkLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-[#D4AF37] hover:underline pt-2 font-mono"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> {task.submittedWorkName || labels.viewLink}
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* COLUMN 4: APPROVED */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <span className="text-xs font-mono tracking-widest text-green-500 uppercase font-semibold">
                ✦ {labels.approved}
              </span>
              <span className="text-[10px] font-mono bg-green-500/10 text-green-400 px-2 py-0.5 rounded">
                {getTasksByStatus('approved').length}
              </span>
            </div>

            <div className="space-y-4">
              {getTasksByStatus('approved').length === 0 ? (
                <p className="text-[10px] font-mono text-gray-600 italic">{labels.noTasks}</p>
              ) : (
                getTasksByStatus('approved').map(task => (
                  <div key={task.id} className="liquid-glass p-5 rounded border-green-500/20 space-y-3">
                    <h4 className="font-serif-gold text-sm text-gray-400 uppercase">{task.title}</h4>
                    <span className="text-[9px] bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-0.5 rounded font-mono uppercase">
                      {task.companyName}
                    </span>
                    <p className="text-xs text-gray-400 font-sans line-clamp-3">{task.description}</p>
                    
                    {task.submittedWorkLink && (
                      <a 
                        href={task.submittedWorkLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-green-400 hover:underline pt-2 font-mono"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> {task.submittedWorkName || labels.viewLink}
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      ) : (
        <div className="space-y-4">
          <InboxAndChat currentUser={currentUser} />
        </div>
      )}

      {/* SUBMIT MODAL */}
      {submitTaskId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0A0A0A] border border-[#D4AF37] max-w-md w-full rounded p-6 sm:p-8 relative gold-glow">
            <h3 className="font-serif-gold text-md text-[#D4AF37] tracking-widest uppercase mb-4 text-center">
              {labels.submitTitle}
            </h3>
            
            <form onSubmit={handleSubmitWork} className="space-y-4 text-left">
              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                  Link URL *
                </label>
                <input 
                  type="url"
                  required
                  placeholder={labels.linkPlaceholder}
                  value={submitLink}
                  onChange={(e) => setSubmitLink(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] outline-none text-xs text-white px-3 py-2.5 rounded font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                  Deliverable Name
                </label>
                <input 
                  type="text"
                  placeholder={labels.namePlaceholder}
                  value={submitName}
                  onChange={(e) => setSubmitName(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] outline-none text-xs text-white px-3 py-2.5 rounded font-sans"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 font-mono">
                <button
                  type="button"
                  onClick={() => setSubmitTaskId(null)}
                  className="px-4 py-2 border border-neutral-800 text-xs text-gray-400 uppercase tracking-wider rounded hover:bg-neutral-900"
                >
                  {labels.cancel}
                </button>
                
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#D4AF37] text-black font-semibold text-xs uppercase tracking-wider rounded hover:bg-gold-light"
                >
                  {labels.sendSubmit}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
