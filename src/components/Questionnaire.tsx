import React, { useState } from 'react';
import { DesignCategory, DesignStyle, AppUser } from '../types';
import { mockDatabase } from '../firebase';
import { 
  ChevronRight, ChevronLeft, Sparkles, AlertCircle, 
  User, Phone, Mail, Building, Image, Layers, Palette, 
  MessageSquare, Compass, ShieldCheck, Upload
} from 'lucide-react';
import { useLanguage } from '../translations';

interface QuestionnaireProps {
  currentUser: AppUser;
  onSuccess: () => void;
  onCancel: () => void;
}

const defaultServices = [
  // Social
  { id: 's1', name: 'Poster', nameAr: 'بوستر', price: 50, category: 'social' as const },
  { id: 's2', name: 'Carousel', nameAr: 'كاروسيل', price: 100, category: 'social' as const },
  { id: 's3', name: 'Video', nameAr: 'فيديو', price: 200, category: 'social' as const },
  { id: 's4', name: 'Influencer Ad', nameAr: 'إعلان مع أنفلونسر', price: 500, category: 'social' as const },
  // Print
  { id: 'p1', name: 'Folded Brochures', nameAr: 'بروشورات مطوية', price: 80, category: 'print' as const },
  { id: 'p2', name: 'Product Packaging', nameAr: 'تغليف المنتجات', price: 150, category: 'print' as const },
  { id: 'p3', name: 'Outdoor Prints', nameAr: 'مطبوعات الطرق', price: 300, category: 'print' as const },
  { id: 'p4', name: 'Storefront Facades', nameAr: 'الواجهات', price: 400, category: 'print' as const },
  { id: 'p5', name: 'Business Cards', nameAr: 'الكارت الشخصي', price: 30, category: 'print' as const },
  { id: 'p6', name: 'Special Prints', nameAr: 'مطبوعات خاصة', price: 100, category: 'print' as const }
];

export default function Questionnaire({ currentUser, onSuccess, onCancel }: QuestionnaireProps) {
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const { language, t } = useLanguage();
  const settings = mockDatabase.getSettings();

  // 10-Step Questionnaire Fields
  const [fullName, setFullName] = useState(currentUser.name || '');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState(currentUser.email || '');
  const [companyName, setCompanyName] = useState('');
  const [designTypeSelect, setDesignTypeSelect] = useState<'social' | 'print'>('social');
  
  // Dynamic Services Selection state
  const [selectedSubServices, setSelectedSubServices] = useState<Record<string, { quantity: number; comment: string }>>({});
  
  const [styleSelection, setStyleSelection] = useState<DesignStyle>('swiss-minimal');
  const [comments, setComments] = useState('');
  const [attachedImageUrl, setAttachedImageUrl] = useState('');

  // Retrieve services filtered by selected category
  const activeServices = (settings.services || defaultServices).filter(s => s.category === designTypeSelect);

  const calculateTotalPrice = () => {
    return Object.keys(selectedSubServices).reduce((sum, serviceId) => {
      const service = (settings.services || defaultServices).find(s => s.id === serviceId);
      if (!service) return sum;
      return sum + (service.price * selectedSubServices[serviceId].quantity);
    }, 0);
  };

  const handleNext = () => {
    setError(null);
    if (step === 2 && !fullName.trim()) {
      setError(language === 'ar' ? 'يتطلب إدخال الاسم الكامل لمتابعة الطلب.' : 'Required field: Full Name must be defined.');
      return;
    }
    if (step === 3 && !contactPhone.trim()) {
      setError(language === 'ar' ? 'يتطلب إدخال رقم الهاتف للتواصل.' : 'Required field: Contact Phone number is necessary.');
      return;
    }
    if (step === 4 && !companyName.trim()) {
      setError(language === 'ar' ? 'يتطلب إدخال اسم المنشأة أو المشروع.' : 'Required field: Company/Project name is necessary.');
      return;
    }
    if (step === 6 && Object.keys(selectedSubServices).length === 0) {
      setError(language === 'ar' ? 'يرجى تحديد خدمة فرعية واحدة على الأقل للمتابعة.' : 'Required: Select at least one sub-service to proceed.');
      return;
    }
    setStep(prev => prev + 1);
  };

  const handlePrev = () => {
    setError(null);
    setStep(prev => prev - 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !contactPhone.trim() || !companyName.trim()) {
      setError(language === 'ar' ? 'يرجى ملء جميع الحقول المطلوبة أولاً.' : 'Please fill all required diagnostic fields.');
      return;
    }

    const dbCategory: DesignCategory = designTypeSelect === 'social' ? 'digital-campaign' : 'print-editorial';

    const finalSelectedServices = Object.keys(selectedSubServices).map(id => {
      const s = (settings.services || defaultServices).find(x => x.id === id)!;
      return {
        serviceId: id,
        name: s.name,
        nameAr: s.nameAr,
        price: s.price,
        quantity: selectedSubServices[id].quantity,
        comment: selectedSubServices[id].comment
      };
    });

    const totalPrice = calculateTotalPrice();

    try {
      mockDatabase.addRequest({
        clientUid: currentUser.uid,
        clientName: fullName,
        contactPhone,
        contactEmail,
        companyName,
        designType: dbCategory,
        quantity: finalSelectedServices.reduce((acc, curr) => acc + curr.quantity, 0),
        styleSelection,
        comments,
        status: 'pending',
        selectedServices: finalSelectedServices,
        price: totalPrice,
        attachedImageUrl: attachedImageUrl || undefined
      } as any);
      onSuccess();
    } catch (err: any) {
      setError(err?.message || 'Failed to submit briefing. Please try again.');
    }
  };

  // Curated visual styles for Step 8 featuring fluid morphing frames
  const visualStyles: { value: DesignStyle; label: string; labelAr: string; desc: string; descAr: string; preview: string }[] = [
    {
      value: 'heritage-editorial',
      label: 'Vintage Heritage',
      labelAr: 'كلاسيكي عريق / فينتج',
      desc: 'Ornate serif typography, royal golden frames, and hand-sketched classic crest accents.',
      descAr: 'خطوط كلاسيكية فاخرة، إطارات ذهبية ملكية، وعناصر تصميمية توحي بالأصالة والعراقة.',
      preview: 'bg-gradient-to-tr from-amber-950 via-neutral-900 to-amber-950 border-[#D4AF37]/35'
    },
    {
      value: 'swiss-minimal',
      label: 'Modern Swiss',
      labelAr: 'مودرن نيومينيمال',
      desc: 'Absolute mathematical precision, generous negative spacing, and bold crisp geometry.',
      descAr: 'دقة هندسية مطلقة، مساحات بيضاء واسعة، وخطوط عصرية حادة شديدة الوضوح والتأثير.',
      preview: 'bg-gradient-to-tr from-neutral-950 via-neutral-900 to-neutral-800 border-[#D4AF37]/20'
    },
    {
      value: 'avant-garde',
      label: 'Elegant Couture',
      labelAr: 'أوراق إبداعية كوتور',
      desc: 'Curated artistic typography, flowing organic glass shapes, and soft luminous gold gradients.',
      descAr: 'تنسيقات فنية إبداعية، زجاجيات متموجة، وتدرجات ذهبية ناعمة تفيض بالجمال والفخامة.',
      preview: 'bg-gradient-to-tr from-[#121212] via-neutral-900 to-[#1e1a12] border-[#D4AF37]/50'
    },
    {
      value: 'cyber-brutalist',
      label: 'Luxe Brutalist',
      labelAr: 'بروتالست تكنولوجي',
      desc: 'Raw monospaced elements, futuristic liquid metallics, and high-contrast space accents.',
      descAr: 'عناصر برمجية خام، تدرجات معدنية سائلة، ولمسات فضائية ذهبية متباينة للغاية.',
      preview: 'bg-gradient-to-tr from-black via-zinc-900 to-amber-950/40 border-[#D4AF37]/40 shadow-[0_0_15px_rgba(212,175,55,0.08)]'
    }
  ];

  return (
    <div className="liquid-glass rounded-xl p-8 max-w-3xl mx-auto relative overflow-hidden text-start group border border-[#D4AF37]/25 shadow-2xl transition-all duration-700" id="design-questionnaire-panel">
      {/* Dynamic backdrop blob spotlight inside the panel */}
      <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-[#D4AF37]/5 blur-[80px] rounded-full pointer-events-none group-hover:bg-[#D4AF37]/8 transition-all duration-700"></div>

      {/* Header coordinates */}
      <div className="flex items-center justify-between border-b border-[#D4AF37]/15 pb-5 mb-8 relative z-10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg border border-[#D4AF37]/40 flex items-center justify-center bg-black/80 shadow-[0_0_15px_rgba(212,175,55,0.15)]">
            <Compass className="w-6 h-6 text-[#D4AF37] animate-spin" style={{ animationDuration: '20s' }} />
          </div>
          <div>
            <h3 className="font-serif-gold text-lg md:text-xl text-[#D4AF37] tracking-[0.15em] uppercase font-bold text-transparent bg-clip-text bg-gradient-to-b from-[#F3E5AB] via-[#D4AF37] to-[#A67C00]">
              {language === 'ar' ? 'طلب مسار عمل فني' : 'ART DIRECTIVE BLUEPRINT'}
            </h3>
            <p className="text-[10px] text-gray-500 font-mono uppercase tracking-[0.25em] mt-0.5">
              {language === 'ar' ? `المرحلة ${step} من 10 • صياغة المعايير` : `Step ${step} of 10 • Progressive Salon Briefing`}
            </p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-xs font-mono text-[#D4AF37] bg-[#D4AF37]/10 px-3 py-1 rounded-sm border border-[#D4AF37]/30 tracking-widest">
            {Math.round((step / 10) * 100)}%
          </span>
        </div>
      </div>

      {/* Step Indicators - High-end gold design */}
      <div className="hidden sm:flex justify-between items-center mb-8 px-2 relative z-10">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
          <React.Fragment key={i}>
            <div 
              className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-mono border transition-all duration-500 relative z-10 ${
                i === step 
                  ? 'bg-[#D4AF37] border-[#D4AF37] text-black font-extrabold shadow-[0_0_15px_rgba(212,175,55,0.6)] scale-110' 
                  : i < step 
                    ? 'bg-[#D4AF37]/25 border-[#D4AF37] text-[#D4AF37] font-semibold' 
                    : 'bg-[#0a0a0add]/90 border-[#D4AF37]/15 text-gray-600 hover:border-[#D4AF37]/35'
              }`}
            >
              {i}
            </div>
            {i < 10 && (
              <div className={`flex-grow h-[1px] transition-all duration-500 ${i < step ? 'bg-[#D4AF37]' : 'bg-[#D4AF37]/10'}`} />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Error message view */}
      {error && (
        <div className="flex items-center gap-3 border border-red-500/25 bg-red-950/15 p-4 rounded-lg text-xs text-red-400 mb-6 font-mono animate-pulse">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {/* PAGINATED STEP VIEWS */}
      <div key={step} className="min-h-[260px] flex flex-col justify-center relative z-10 py-2 animate-fade-in-slide">
        
        {/* Step 1: Warm welcome screen */}
        {step === 1 && (
          <div className="space-y-5 text-center sm:text-start">
            <div className="inline-flex items-center gap-2 border border-[#D4AF37]/35 px-4 py-1.5 rounded-full bg-black/60 backdrop-blur">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] animate-ping"></span>
              <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#D4AF37]">
                {language === 'ar' ? 'أهلاً بك في فترينات التفاعل الفاخرة' : 'WELCOMING COUTURE LABS'}
              </span>
            </div>
            <h4 className="text-xl sm:text-3xl font-serif-gold text-white uppercase tracking-wider font-semibold">
              {language === 'ar' ? 'الاستشارة وصياغة التوجه الهيكلي' : 'Initiate Your Signature Campaign'}
            </h4>
            <p className="text-gray-400 text-xs sm:text-sm leading-relaxed max-w-2xl font-sans">
              {language === 'ar' 
                ? 'مرحباً بك في مساعدك الخاص لصياغة الهويات والأنظمة التصميمية الرقمية الراقية. سيقوم هذا الممر الممنهج بتوجيه أهدافكم بدقة لتفعيل خط تواصل مباشر مع الإدارة الفنية.' 
                : 'Welcome to our bespoke campaign diagnostic experience. This sequence will capture your organizational identity, artistic goals, and creative scope to initiate direct channels.'}
            </p>
            <div className="p-4 rounded-lg bg-[#000000]/60 border border-[#D4AF37]/10 inline-flex items-center gap-3 text-xs text-gray-500 max-w-md">
              <ShieldCheck className="w-5 h-5 text-[#D4AF37] flex-shrink-0" />
              <span>{language === 'ar' ? 'تشفير وحفظ البيانات بشكل دائم وسري في خوادم أوريوم.' : 'Enterprise-grade encryption secures your brief registry.'}</span>
            </div>
          </div>
        )}

        {/* Step 2: Full Name Input */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[#D4AF37]">
              <User className="w-4 h-4" />
              <span className="text-[10px] font-mono uppercase tracking-widest">{language === 'ar' ? 'الهوية الفردية' : 'Executive Identity'}</span>
            </div>
            <h4 className="text-lg sm:text-xl font-serif-gold text-white uppercase tracking-wider">
              {language === 'ar' ? 'ما هو اسمك الكريم؟' : 'What is your full executive name?'}
            </h4>
            <div className="relative">
              <input 
                type="text" 
                placeholder={language === 'ar' ? 'مثال: جوليان ستيرلينغ' : 'e.g. Julian Sterling'}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-black/60 border border-[#D4AF37]/25 focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 text-sm text-white px-5 py-4 rounded outline-none transition-all duration-300 font-sans"
                id="form9-fullname"
                autoFocus
              />
            </div>
            <p className="text-[10px] text-gray-500 italic">
              {language === 'ar' ? '* حقل مطلوب لربط حساب المعاملة وتوثيق المحررات.' : '* Required field: Helps us personalize configuration records.'}
            </p>
          </div>
        )}

        {/* Step 3: Phone & Email Contacts */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[#D4AF37]">
              <Phone className="w-4 h-4" />
              <span className="text-[10px] font-mono uppercase tracking-widest">{language === 'ar' ? 'قنوات تواصل الدعم' : 'Communication Channels'}</span>
            </div>
            <h4 className="text-lg sm:text-xl font-serif-gold text-white uppercase tracking-wider">
              {language === 'ar' ? 'كيف ترغب بأن تتواصل معك الإدارة الإبداعية؟' : 'How should our directors contact you?'}
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-gray-500 mb-1.5 font-mono">
                  {language === 'ar' ? 'رقم الهاتف المعتمد *' : 'Contact Phone Line *'}
                </label>
                <input 
                  type="tel" 
                  placeholder="e.g. +41 22 555 8192" 
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full bg-black/60 border border-[#D4AF37]/25 focus:border-[#D4AF37] text-sm text-white px-4 py-4.5 rounded outline-none transition-all font-sans"
                  id="form9-phone"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider text-gray-500 mb-1.5 font-mono">
                  {language === 'ar' ? 'البريد الإلكتروني (اختياري)' : 'Official Email (Optional)'}
                </label>
                <input 
                  type="email" 
                  placeholder="e.g. sterling@luxury.ch"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full bg-black/60 border border-[#D4AF37]/25 focus:border-[#D4AF37] text-sm text-white px-4 py-4.5 rounded outline-none transition-all font-sans"
                  id="form9-email"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Company name */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[#D4AF37]">
              <Building className="w-4 h-4" />
              <span className="text-[10px] font-mono uppercase tracking-widest">{language === 'ar' ? 'الهوية المؤسسية' : 'Corporate Brand'}</span>
            </div>
            <h4 className="text-lg sm:text-xl font-serif-gold text-white uppercase tracking-wider">
              {language === 'ar' ? 'ما هو اسم المحل، المنشأة، أو فكرة المشروع المقترحة؟' : 'What is your Company, Project, or Boutique Boutique name?'}
            </h4>
            <input 
              type="text" 
              placeholder={language === 'ar' ? 'مثال: ستيرلينغ للمعادن الثمينة والذهب' : 'e.g. Sterling Precious Metals Group'}
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full bg-black/60 border border-[#D4AF37]/25 focus:border-[#D4AF37] text-sm text-white px-5 py-4 rounded outline-none transition-all font-sans"
              id="form9-company"
              autoFocus
            />
          </div>
        )}

        {/* Step 5: Design Type */}
        {step === 5 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[#D4AF37]">
              <Layers className="w-4 h-4" />
              <span className="text-[10px] font-mono uppercase tracking-widest">{language === 'ar' ? 'فصل التوريد الفني' : 'Asset Medium Classification'}</span>
            </div>
            <h4 className="text-lg sm:text-xl font-serif-gold text-white uppercase tracking-wider">
              {language === 'ar' ? 'ما هو تصنيف التوجه الإبداعي الأساسي؟' : 'Select your primary requested medium scope:'}
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div 
                onClick={() => {
                  setDesignTypeSelect('social');
                  setSelectedSubServices({});
                }}
                className={`p-5 rounded-lg border text-left cursor-pointer transition-all duration-300 relative ${
                  designTypeSelect === 'social' 
                    ? 'bg-[#D4AF37]/10 border-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.15)]' 
                    : 'bg-[#0a0a0add]/70 border-[#D4AF37]/15 hover:border-[#D4AF37]/45'
                }`}
              >
                <div className="absolute top-3 right-3 w-4 h-4 rounded-full border flex items-center justify-center border-[#D4AF37]">
                  {designTypeSelect === 'social' && <div className="w-2 h-2 rounded-full bg-[#D4AF37]" />}
                </div>
                <h5 className="font-serif-gold text-sm text-white uppercase tracking-wider mb-2">
                  {language === 'ar' ? 'إعلانات وحملات السوشيال ميديا' : 'Social Media & Brand Campaign'}
                </h5>
                <p className="text-[10px] text-gray-400 leading-relaxed font-sans">
                  {language === 'ar' 
                    ? 'منشورات تسويقية فاخرة، تصاميم للمنصات الرقمية، وبقايا بصرية شديدة الفعالية.'
                    : 'Ultra-luxurious social media assets, marketing creative visuals, grid curation, and high-impact digital ads.'}
                </p>
              </div>

              <div 
                onClick={() => {
                  setDesignTypeSelect('print');
                  setSelectedSubServices({});
                }}
                className={`p-5 rounded-lg border text-left cursor-pointer transition-all duration-300 relative ${
                  designTypeSelect === 'print' 
                    ? 'bg-[#D4AF37]/10 border-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.15)]' 
                    : 'bg-[#0a0a0add]/70 border-[#D4AF37]/15 hover:border-[#D4AF37]/45'
                }`}
              >
                <div className="absolute top-3 right-3 w-4 h-4 rounded-full border flex items-center justify-center border-[#D4AF37]">
                  {designTypeSelect === 'print' && <div className="w-2 h-2 rounded-full bg-[#D4AF37]" />}
                </div>
                <h5 className="font-serif-gold text-sm text-white uppercase tracking-wider mb-2">
                  {language === 'ar' ? 'الهويات والمطبوعات' : 'Print collateral & Editorial branding'}
                </h5>
                <p className="text-[10px] text-gray-400 leading-relaxed font-sans">
                  {language === 'ar'
                    ? 'بروشورات مطوية، حزم تغليف المنتجات، اللوحات، والكتيبات الرسمية.'
                    : 'High-end print brochures, physical retail product packaging, elegant boutique banners, and luxury catalogue layouts.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Step 6: Sub-options selection */}
        {step === 6 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[#D4AF37]">
              <Layers className="w-4 h-4" />
              <span className="text-[10px] font-mono uppercase tracking-widest">
                {language === 'ar' ? 'الخدمات الفرعية المطلوبة' : 'Sub-Services Selection'}
              </span>
            </div>
            <h4 className="text-lg sm:text-xl font-serif-gold text-white uppercase tracking-wider">
              {language === 'ar' 
                ? 'اختر الخدمات المطلوبة (يمكنك اختيار خدمة واحدة أو أكثر):' 
                : 'Select requested services (choose one or more):'}
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[300px] overflow-y-auto pr-2">
              {activeServices.map((service) => {
                const isSelected = !!selectedSubServices[service.id];
                return (
                  <div 
                    key={service.id}
                    onClick={() => {
                      setSelectedSubServices(prev => {
                        const copy = { ...prev };
                        if (isSelected) {
                          delete copy[service.id];
                        } else {
                          copy[service.id] = { quantity: 1, comment: '' };
                        }
                        return copy;
                      });
                    }}
                    className={`p-4 rounded-lg border text-left cursor-pointer transition-all duration-300 relative ${
                      isSelected 
                        ? 'bg-[#D4AF37]/10 border-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.15)]' 
                        : 'bg-[#0a0a0add]/70 border-[#D4AF37]/15 hover:border-[#D4AF37]/45'
                    }`}
                  >
                    <div className="absolute top-3 right-3 w-4 h-4 rounded border flex items-center justify-center border-[#D4AF37]">
                      {isSelected && <div className="w-2.5 h-2.5 bg-[#D4AF37]" />}
                    </div>
                    <h5 className="font-serif-gold text-sm text-white uppercase tracking-wider mb-1">
                      {language === 'ar' ? service.nameAr : service.name}
                    </h5>
                    <span className="text-xs font-mono text-[#D4AF37] font-bold">
                      ${service.price}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 7: Quantity & Comments input */}
        {step === 7 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[#D4AF37]">
              <Image className="w-4 h-4" />
              <span className="text-[10px] font-mono uppercase tracking-widest">
                {language === 'ar' ? 'حساب الحصصة والكمية' : 'Deliverables Volume & Billing'}
              </span>
            </div>
            <h4 className="text-lg sm:text-xl font-serif-gold text-white uppercase tracking-wider">
              {language === 'ar' ? 'تحديد الكميات والملاحظات لكل خدمة فنية:' : 'Define quantity & custom feedback for selected services:'}
            </h4>
            
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
              {Object.keys(selectedSubServices).map((serviceId) => {
                const service = (settings.services || defaultServices).find(s => s.id === serviceId);
                if (!service) return null;
                const item = selectedSubServices[serviceId];
                return (
                  <div key={serviceId} className="bg-black/60 border border-[#D4AF37]/15 p-4 rounded-lg space-y-3">
                    <div className="flex items-center justify-between border-b border-[#D4AF37]/10 pb-2">
                      <span className="font-serif-gold text-white text-sm uppercase">
                        {language === 'ar' ? service.nameAr : service.name}
                      </span>
                      <span className="text-xs font-mono text-[#D4AF37] font-bold">
                        Unit Price: ${service.price}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                      <div className="flex items-center gap-2">
                        <label className="text-[10px] font-mono text-gray-500 uppercase block shrink-0">{language === 'ar' ? 'العدد المطلوب:' : 'Qty:'}</label>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedSubServices(prev => ({
                                ...prev,
                                [serviceId]: { ...prev[serviceId], quantity: Math.max(1, prev[serviceId].quantity - 1) }
                              }));
                            }}
                            className="w-7 h-7 bg-black hover:bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] rounded flex items-center justify-center text-sm"
                          >
                            -
                          </button>
                          <span className="w-8 text-center font-mono text-xs font-bold text-white">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedSubServices(prev => ({
                                ...prev,
                                [serviceId]: { ...prev[serviceId], quantity: prev[serviceId].quantity + 1 }
                              }));
                            }}
                            className="w-7 h-7 bg-black hover:bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] rounded flex items-center justify-center text-sm"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <input 
                          type="text"
                          placeholder={language === 'ar' ? 'تعليق أو ملاحظة خاصة...' : 'Custom notes for this design...'}
                          value={item.comment}
                          onChange={(e) => {
                            setSelectedSubServices(prev => ({
                              ...prev,
                              [serviceId]: { ...prev[serviceId], comment: e.target.value }
                            }));
                          }}
                          className="w-full bg-black/80 border border-[#D4AF37]/25 text-xs text-white px-3 py-1.5 rounded outline-none font-sans"
                        />
                      </div>
                    </div>

                    <div className="text-right text-[10px] font-mono text-gray-400">
                      {language === 'ar' ? 'الإجمالي الفرعي: ' : 'Subtotal: '}
                      <span className="text-[#D4AF37] font-bold">${service.price * item.quantity}</span>
                    </div>
                  </div>
                );
              })}

              {Object.keys(selectedSubServices).length === 0 && (
                <p className="text-xs text-gray-500 italic text-center py-10">
                  {language === 'ar' ? 'يرجى الرجوع للخلف واختيار خدمة واحدة على الأقل.' : 'Please go back and select at least one service.'}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Step 8: Style Selection */}
        {step === 8 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[#D4AF37]">
              <Palette className="w-4 h-4" />
              <span className="text-[10px] font-mono uppercase tracking-widest">{language === 'ar' ? 'اختيار القالب والروح المرئية' : 'Curated Aesthetic Presets'}</span>
            </div>
            <h4 className="text-lg sm:text-xl font-serif-gold text-white uppercase tracking-wider">
              {language === 'ar' ? 'ما هي الروح البصرية والتوجيه المفضل لديك؟' : 'Identify your desired visual aesthetic direction:'}
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {visualStyles.map((item) => (
                <div 
                  key={item.value}
                  onClick={() => setStyleSelection(item.value)}
                  className={`p-4 rounded-lg border text-start cursor-pointer transition-all duration-500 relative overflow-hidden flex flex-col justify-between min-h-[145px] hover:scale-[1.01] ${
                    styleSelection === item.value 
                      ? `${item.preview} border-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.25)]` 
                      : 'bg-[#0a0a0add]/60 border-[#D4AF37]/15 hover:border-[#D4AF37]/45'
                  }`}
                >
                  <div className="absolute top-0 right-0 w-8 h-8 rounded-bl-full bg-[#D4AF37]/5"></div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <h5 className={`text-xs uppercase font-mono font-bold tracking-widest ${styleSelection === item.value ? 'text-[#D4AF37]' : 'text-gray-300'}`}>
                        {language === 'ar' ? item.labelAr : item.label}
                      </h5>
                      <span className={`w-3.5 h-3.5 rounded-full border border-[#D4AF37] flex items-center justify-center`}>
                        {styleSelection === item.value && <div className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-400 leading-normal font-sans">
                      {language === 'ar' ? item.descAr : item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 9: Comments & Image Attachment */}
        {step === 9 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[#D4AF37]">
              <MessageSquare className="w-4 h-4" />
              <span className="text-[10px] font-mono uppercase tracking-widest">{language === 'ar' ? 'موجهات إضافية وملاحظات' : 'Supplementary Guidelines'}</span>
            </div>
            <h4 className="text-lg sm:text-xl font-serif-gold text-white uppercase tracking-wider">
              {language === 'ar' ? 'هل تود صياغة أي ملاحظات أو إرفاق صورة توضيحية؟' : 'Is there any additional commentary or image attachment reference?'}
            </h4>
            <textarea 
              rows={3}
              maxLength={1000}
              placeholder={language === 'ar' ? 'اكتب تطلعات هويتك، الألوان المطلوبة، الشعارات الكتابية أو قيود التنفيذ هنا...' : 'e.g. Include specific slogans, color boundaries, brand objectives, or target execution dates.'}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              className="w-full bg-black/60 border border-[#D4AF37]/25 focus:border-[#D4AF37] text-sm text-white px-4 py-3 rounded outline-none transition-all font-sans"
              id="form9-comments"
              autoFocus
            />

            <div className="space-y-2 pt-4 border-t border-[#D4AF37]/10 text-start">
              <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">
                {language === 'ar' ? 'إرفاق صورة مرجعية (اختياري)' : 'Attach Reference Image (Optional)'}
              </label>
              <div className="flex gap-2 items-center">
                <input 
                  type="text" 
                  placeholder="https://example.com/ref-image.jpg" 
                  value={attachedImageUrl}
                  onChange={(e) => setAttachedImageUrl(e.target.value)}
                  className="flex-grow bg-black/60 border border-[#D4AF37]/25 focus:border-[#D4AF37] text-xs text-white px-3 py-2.5 rounded font-mono outline-none"
                />
                <label className="cursor-pointer bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 border border-[#D4AF37] px-4 py-2.5 rounded text-xs text-[#D4AF37] font-mono tracking-wider transition-all flex items-center justify-center gap-1.5 uppercase font-semibold h-[37px] shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            setAttachedImageUrl(reader.result);
                          }
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="hidden" 
                  />
                </label>
              </div>
              {attachedImageUrl && (
                <div className="mt-2 relative inline-block border border-[#D4AF37]/30 rounded p-1 bg-black/50">
                  <img src={attachedImageUrl} alt="Attached Ref" className="max-h-20 max-w-full object-contain rounded" />
                  <button
                    type="button"
                    onClick={() => setAttachedImageUrl('')}
                    className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full w-4 h-4 flex items-center justify-center text-xs hover:bg-red-500 font-bold"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 10: Summary page */}
        {step === 10 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[#D4AF37]">
              <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: '6s' }} />
              <span className="text-[10px] font-mono uppercase tracking-widest">{language === 'ar' ? 'تأكيد وحفظ التوجه' : 'Technical Quality Verification'}</span>
            </div>
            <h4 className="text-lg sm:text-xl font-serif-gold text-white uppercase tracking-wider">
              {language === 'ar' ? 'مراجعة واعتماد تفاصيل التوجه الفني الكلي' : 'Review and Authorize Design Directive Blueprint'}
            </h4>
            
            <div className="p-4 rounded border border-[#D4AF37]/25 bg-black/80 grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-xs max-w-2xl text-start max-h-[300px] overflow-y-auto">
              <div>
                <span className="text-gray-500 font-mono text-[9px] uppercase tracking-wider block">{language === 'ar' ? 'الشريك المتعاقد' : 'Boutique Client'}</span>
                <span className="text-white font-sans font-bold tracking-wide">{fullName}</span>
              </div>

              <div>
                <span className="text-gray-500 font-mono text-[9px] uppercase tracking-wider block">{language === 'ar' ? 'خطوط الاتصال' : 'Phone Terminal'}</span>
                <span className="text-white font-mono tracking-wide">{contactPhone}</span>
              </div>

              <div>
                <span className="text-gray-500 font-mono text-[9px] uppercase tracking-wider block">{language === 'ar' ? 'الاسم التجاري للهوية' : 'Corporate Identity'}</span>
                <span className="text-[#D4AF37] font-sans font-semibold tracking-wide">{companyName}</span>
              </div>

              <div>
                <span className="text-gray-500 font-mono text-[9px] uppercase tracking-wider block">{language === 'ar' ? 'نوع التصميم والمحتوى' : 'Design Class register'}</span>
                <span className="text-white font-sans font-semibold capitalize">{designTypeSelect === 'social' ? 'Social Campaign' : 'Premium Print Work'}</span>
              </div>

              <div>
                <span className="text-gray-500 font-mono text-[9px] uppercase tracking-wider block">{language === 'ar' ? 'الروح البصرية المفضلة' : 'Visual Presets Style'}</span>
                <span className="text-neutral-300 font-mono font-semibold uppercase">{styleSelection.replace('-', ' ')}</span>
              </div>

              <div>
                <span className="text-gray-500 font-mono text-[9px] uppercase tracking-wider block">{language === 'ar' ? 'السعر النهائي المقدر' : 'Estimated Valuation Price'}</span>
                <span className="text-[#D4AF37] font-mono font-bold text-sm">${calculateTotalPrice().toLocaleString()}</span>
              </div>

              {/* Sub services list */}
              <div className="col-span-1 sm:col-span-2 border-t border-[#D4AF37]/10 pt-3">
                <span className="text-gray-500 font-mono text-[9px] uppercase tracking-wider block mb-1">{language === 'ar' ? 'الخدمات الفرعية المختارة' : 'Selected Sub-Services'}</span>
                <div className="space-y-1">
                  {Object.keys(selectedSubServices).map(id => {
                    const s = (settings.services || defaultServices).find(x => x.id === id);
                    if (!s) return null;
                    const item = selectedSubServices[id];
                    return (
                      <div key={id} className="flex justify-between text-[11px] text-gray-300">
                        <span>• {language === 'ar' ? s.nameAr : s.name} (x{item.quantity})</span>
                        <span className="font-mono text-[#D4AF37]">${s.price * item.quantity}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {comments.trim() && (
                <div className="col-span-1 sm:col-span-2 border-t border-[#D4AF37]/10 pt-2">
                  <span className="text-gray-500 font-mono text-[9px] uppercase tracking-wider block">{language === 'ar' ? 'ملاحظات إضافية' : 'Supplementary notes'}</span>
                  <p className="text-[11px] text-gray-400 italic font-sans mt-0.5">"{comments}"</p>
                </div>
              )}

              {attachedImageUrl && (
                <div className="col-span-1 sm:col-span-2 border-t border-[#D4AF37]/10 pt-2">
                  <span className="text-gray-500 font-mono text-[9px] uppercase tracking-wider block mb-1">{language === 'ar' ? 'الصورة المرفقة' : 'Attached Reference Image'}</span>
                  <img src={attachedImageUrl} alt="Preview Attachment" className="max-h-20 object-contain rounded border border-[#D4AF37]/20" />
                </div>
              )}
            </div>
          </div>
        )}

      </div>

      {/* FOOTER ACTIONS Pagers */}
      <div className="flex items-center justify-between pt-6 mt-8 border-t border-[#D4AF37]/15 relative z-10 font-mono">
        {step > 1 ? (
          <button
            type="button"
            onClick={handlePrev}
            className="flex items-center gap-1.5 px-4 h-11 border border-[#D4AF37]/35 text-xs text-[#D4AF37] uppercase tracking-widest rounded-full hover:bg-[#D4AF37]/10 transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" /> {language === 'ar' ? 'السابق' : 'Previous'}
          </button>
        ) : (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 h-11 border border-neutral-800 text-xs text-neutral-500 uppercase tracking-widest rounded-full hover:bg-neutral-950 transition-all cursor-pointer"
          >
            {language === 'ar' ? 'إلغاء' : 'Cancel'}
          </button>
        )}

        {step < 10 ? (
          <button
            type="button"
            onClick={handleNext}
            className="flex items-center gap-1.5 px-5 h-11 bg-[#D4AF37]/10 border border-[#D4AF37] text-xs text-[#D4AF37] uppercase tracking-widest rounded-full hover:bg-[#D4AF37]/15 transition-all cursor-pointer"
          >
            {language === 'ar' ? 'التالي' : 'Next Step'} <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            className="flex items-center gap-2 px-6 h-11 bg-[#D4AF37] text-neutral-950 text-xs uppercase tracking-widest font-bold rounded-full shadow-[0_0_20px_rgba(212,175,55,0.4)] hover:shadow-[0_0_30px_rgba(212,175,55,0.7)] hover:bg-gold-light transition-all cursor-pointer"
            id="form-submit-btn"
          >
            ✦ {language === 'ar' ? 'اعتماد وإرسال التوجيه الفني الكلي' : 'Launch Design Directive Blueprint'}
          </button>
        )}
      </div>
    </div>
  );
}
