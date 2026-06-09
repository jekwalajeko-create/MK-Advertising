import React, { useState, useEffect } from 'react';
import { mockDatabase } from '../firebase';
import { AppUser, SiteSettings, PortfolioProject, DesignRequest, UserRole, DesignTask } from '../types';
import { 
  Settings, Layers, Plus, Upload, Phone, Mail, Send, 
  Check, Clock, UserPlus, Info, CheckCircle, FileText, Globe, 
  Trash2, DollarSign, Briefcase, Award, ExternalLink, RefreshCw,
  Edit, X
} from 'lucide-react';
import InboxAndChat from './InboxAndChat';
import { useLanguage } from '../translations';

interface AdminDashProps {
  currentUser: AppUser;
}

export default function AdminDash({ currentUser }: AdminDashProps) {
  const isSuperAdmin = currentUser.role === 'admin';
  const isArtDirector = currentUser.role === 'art-director';
  const { language } = useLanguage();

  // State Management
  const [settings, setSettings] = useState<SiteSettings>(mockDatabase.getSettings());
  const [requests, setRequests] = useState<DesignRequest[]>(mockDatabase.getRequests());
  const [users, setUsers] = useState<AppUser[]>(mockDatabase.getUsers());
  const [tasks, setTasks] = useState<DesignTask[]>(mockDatabase.getTasks());
  const [activeTab, setActiveTab] = useState<'requests' | 'tasks' | 'settings' | 'portfolio' | 'personnel' | 'chat' | 'finances'>('requests');

  // Portfolio Form State
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Logo & Branding');
  const [newDesc, setNewDesc] = useState('');
  const [newImage, setNewImage] = useState('');
  const [portfolioSuccessMsg, setPortfolioSuccessMsg] = useState('');
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);

  // Personnel Form State
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('designer');
  const [regSuccessMsg, setRegSuccessMsg] = useState('');
  const [personnelFilter, setPersonnelFilter] = useState<string>('all');

  // Task Allocation Modal State
  const [allocatingRequest, setAllocatingRequest] = useState<DesignRequest | null>(null);
  const [allocDesignerId, setAllocDesignerId] = useState('');
  const [allocTaskTitle, setAllocTaskTitle] = useState('');
  const [allocTaskDesc, setAllocTaskDesc] = useState('');
  const [taskAllocSuccessMsg, setTaskAllocSuccessMsg] = useState('');

  // General Notification state
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');

  // Admin Profile settings state
  const [adminProfileName, setAdminProfileName] = useState(currentUser.name);
  const [adminProfileEmail, setAdminProfileEmail] = useState(currentUser.email);
  const [adminProfileUsername, setAdminProfileUsername] = useState(currentUser.username || 'MK@top');
  const [adminProfilePassword, setAdminProfilePassword] = useState((currentUser as any).password || 'MK2020@westore');

  // Edit Personnel Accounts state
  const [editingUser, setEditingUser] = useState<AppUser | null>(null);
  const [editUserName, setEditUserName] = useState('');
  const [editUserEmail, setEditUserEmail] = useState('');
  const [editUserUsername, setEditUserUsername] = useState('');
  const [editUserPassword, setEditUserPassword] = useState('');
  const [editUserRole, setEditUserRole] = useState<UserRole>('designer');

  // Dynamic service configuration state
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceNameAr, setNewServiceNameAr] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');
  const [newServiceCategory, setNewServiceCategory] = useState<'social' | 'print'>('social');

  // Invoices review pricing state
  const [editingPriceReqId, setEditingPriceReqId] = useState<string | null>(null);
  const [customInvoicePrice, setCustomInvoicePrice] = useState('');

  // Keep admin profile in sync with database updates
  useEffect(() => {
    const dbUser = users.find(u => u.uid === currentUser.uid);
    if (dbUser) {
      setAdminProfileName(dbUser.name);
      setAdminProfileEmail(dbUser.email);
      setAdminProfileUsername(dbUser.username || 'MK@top');
      setAdminProfilePassword((dbUser as any).password || 'MK2020@westore');
    }
  }, [users, currentUser]);

  const handleUpdateAdminProfile = () => {
    if (!adminProfileName.trim() || !adminProfileEmail.trim() || !adminProfileUsername.trim() || !adminProfilePassword.trim()) {
      alert(language === 'ar' ? 'يرجى ملء جميع الحقول المطلوبة.' : 'Please fill all required profile fields.');
      return;
    }
    mockDatabase.updateUser(currentUser.uid, {
      name: adminProfileName.trim(),
      email: adminProfileEmail.trim(),
      username: adminProfileUsername.trim(),
      password: adminProfilePassword.trim()
    } as any);
    setSettingsSavedMsg(language === 'ar' ? 'تم تحديث حسابك الشخصي بنجاح!' : 'Your profile has been updated successfully!');
    setTimeout(() => setSettingsSavedMsg(''), 4000);
  };

  const handleStartEditUser = (user: AppUser) => {
    setEditingUser(user);
    setEditUserName(user.name);
    setEditUserEmail(user.email);
    setEditUserUsername(user.username || '');
    setEditUserPassword((user as any).password || '');
    setEditUserRole(user.role);
  };

  const handleSaveUserEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    if (!editUserName.trim() || !editUserEmail.trim() || !editUserRole) return;

    mockDatabase.updateUser(editingUser.uid, {
      name: editUserName.trim(),
      email: editUserEmail.trim(),
      username: editUserUsername.trim(),
      password: editUserPassword.trim() || 'pass123',
      role: editUserRole
    } as any);

    setEditingUser(null);
  };

  const handleAddService = () => {
    if (!newServiceName.trim() || !newServiceNameAr.trim() || !newServicePrice.trim()) {
      alert(language === 'ar' ? 'يرجى كتابة الاسم بالعربية والإنجليزية والسعر.' : 'Please enter name in English, Arabic and price.');
      return;
    }
    const priceNum = Number(newServicePrice) || 0;
    const currentServices = settings.services || [];
    const newS = {
      id: 's_' + Math.random().toString(36).substr(2, 9),
      name: newServiceName.trim(),
      nameAr: newServiceNameAr.trim(),
      price: priceNum,
      category: newServiceCategory
    };
    const updated = {
      ...settings,
      services: [...currentServices, newS]
    };
    setSettings(updated);
    mockDatabase.updateSettings(updated);
    
    setNewServiceName('');
    setNewServiceNameAr('');
    setNewServicePrice('');
    setSettingsSavedMsg(language === 'ar' ? 'تمت إضافة الخدمة بنجاح.' : 'Service added successfully.');
    setTimeout(() => setSettingsSavedMsg(''), 4000);
  };

  const handleUpdateServicePrice = (id: string, price: number) => {
    const currentServices = settings.services || [];
    const updatedServices = currentServices.map(s => s.id === id ? { ...s, price } : s);
    const updated = { ...settings, services: updatedServices };
    setSettings(updated);
    mockDatabase.updateSettings(updated);
  };

  const handleRemoveService = (id: string) => {
    const currentServices = settings.services || [];
    const updatedServices = currentServices.filter(s => s.id !== id);
    const updated = { ...settings, services: updatedServices };
    setSettings(updated);
    mockDatabase.updateSettings(updated);
  };

  const handleIssueInvoice = (requestId: string, finalPrice: number) => {
    mockDatabase.updateRequestFinance(requestId, finalPrice, 'unpaid', true);
    setSettingsSavedMsg(language === 'ar' ? 'تم اعتماد وإصدار الفاتورة للمحاسب بنجاح.' : 'Invoice issued to accountant successfully.');
    setTimeout(() => setSettingsSavedMsg(''), 4000);
  };

  useEffect(() => {
    const syncData = () => {
      setSettings(mockDatabase.getSettings());
      setRequests(mockDatabase.getRequests());
      setUsers(mockDatabase.getUsers());
      setTasks(mockDatabase.getTasks());
    };
    syncData();
    const unsub = mockDatabase.subscribe(() => {
      syncData();
    });
    return unsub;
  }, []);

  // Handle Settings Update
  const handleSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mockDatabase.updateSettings(settings);
    setSettingsSavedMsg(language === 'ar' ? 'تم حفظ الهوية التجارية بنجاح.' : 'Brand identity configuration saved successfully.');
    setTimeout(() => setSettingsSavedMsg(''), 4000);
  };

  // Handle Logo Upload
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const updatedSettings = { ...settings, logoUrl: reader.result };
          setSettings(updatedSettings);
          mockDatabase.updateSettings(updatedSettings);
          setSettingsSavedMsg(language === 'ar' ? 'تم رفع الشعار المخصص بنجاح.' : 'Bespoke custom logo uploaded and activated.');
          setTimeout(() => setSettingsSavedMsg(''), 4000);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Cover Upload
  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const updatedSettings = { ...settings, coverUrl: reader.result };
          setSettings(updatedSettings);
          mockDatabase.updateSettings(updatedSettings);
          setSettingsSavedMsg(language === 'ar' ? 'تم رفع صورة الغلاف المخصصة بنجاح.' : 'Bespoke custom cover image uploaded and activated.');
          setTimeout(() => setSettingsSavedMsg(''), 4000);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditProjectClick = (proj: PortfolioProject) => {
    setEditingProjectId(proj.id);
    setNewTitle(proj.title);
    setNewCategory(proj.category);
    setNewDesc(proj.description);
    setNewImage(proj.imageUrl);
  };

  const handleCancelEdit = () => {
    setEditingProjectId(null);
    setNewTitle('');
    setNewCategory('Logo & Branding');
    setNewDesc('');
    setNewImage('');
  };

  // Handle Portfolio Upload / Update
  const handlePortfolioSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDesc || !newImage) {
      alert(language === 'ar' ? 'يرجى تحديد العنوان والوصف والرابط للمشروع.' : 'Aesthetics requirement: Please define title, description, and link variables.');
      return;
    }
    if (editingProjectId) {
      mockDatabase.updateProject(editingProjectId, {
        title: newTitle,
        category: newCategory,
        description: newDesc,
        imageUrl: newImage
      });
      setPortfolioSuccessMsg(language === 'ar' ? 'تم تعديل المشروع الفني بنجاح في المعرض.' : 'Exquisite portfolio project updated successfully.');
      setEditingProjectId(null);
    } else {
      mockDatabase.addProject({
        title: newTitle,
        category: newCategory,
        description: newDesc,
        imageUrl: newImage,
        authorId: currentUser.uid
      });
      setPortfolioSuccessMsg(language === 'ar' ? 'تم نشر المشروع الفني بنجاح في المعرض.' : 'Exquisite portfolio project uploaded onto gallery archway.');
    }
    setNewTitle('');
    setNewDesc('');
    setNewImage('');
    setTimeout(() => setPortfolioSuccessMsg(''), 4000);
  };

  // Handle Status updates
  const handleStatusUpdate = (requestId: string, status: DesignRequest['status']) => {
    mockDatabase.updateRequestStatus(requestId, status);
  };

  // Add Personnel Accounts
  const handleCreatePersonnel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim()) return;

    const passVal = regPassword.trim() || 'pass123';
    mockDatabase.addUser({
      uid: 'user_' + Math.random().toString(36).substr(2, 9),
      name: regName.trim(),
      email: regEmail.trim(),
      role: regRole,
      createdAt: new Date().toISOString(),
      password: passVal
    } as any);

    setRegSuccessMsg(
      language === 'ar'
        ? `تم إنشاء حساب الموظف: ${regName} (${regRole.toUpperCase()}) بنجاح. كلمة المرور: ${passVal}`
        : `Bespoke access key created for: ${regName} (${regRole.toUpperCase()}). Password: ${passVal}`
    );
    setRegName('');
    setRegEmail('');
    setRegPassword('');
    setRegRole('designer');
    setTimeout(() => setRegSuccessMsg(''), 6000);
  };

  // Delete User
  const handleDeleteUser = (uid: string, name: string) => {
    if (uid === currentUser.uid) {
      alert(language === 'ar' ? 'لا يمكنك حذف حسابك الحالي!' : 'You cannot delete your own account!');
      return;
    }
    const confirmMsg = language === 'ar' 
      ? `هل أنت متأكد من إلغاء ترخيص وحذف حساب: ${name}؟` 
      : `Are you sure you want to deauthorise and delete account: ${name}?`;
      
    if (window.confirm(confirmMsg)) {
      mockDatabase.deleteUser(uid);
    }
  };

  // Open Task Allocation
  const handleOpenAllocationModal = (req: DesignRequest) => {
    const designers = users.filter(u => u.role === 'designer');
    setAllocatingRequest(req);
    setAllocDesignerId(designers[0]?.uid || '');
    setAllocTaskTitle(language === 'ar' ? `تصميم لشركة ${req.companyName}` : `Design Concept for ${req.companyName}`);
    setAllocTaskDesc(req.comments || (language === 'ar' ? 'يرجى مراجعة تفاصيل الطلب المقدمة من العميل.' : 'Please review client brief remarks.'));
  };

  // Confirm Task Allocation
  const handleAllocateTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allocatingRequest || !allocDesignerId || !allocTaskTitle.trim()) return;

    const designer = users.find(u => u.uid === allocDesignerId);
    if (!designer) return;

    mockDatabase.addTask({
      requestId: allocatingRequest.id,
      clientUid: allocatingRequest.clientUid,
      companyName: allocatingRequest.companyName,
      title: allocTaskTitle.trim(),
      description: allocTaskDesc.trim(),
      styleSpecification: allocatingRequest.styleSelection,
      assignedDesignerId: allocDesignerId,
      assignedDesignerName: designer.name,
      status: 'assigned'
    });

    mockDatabase.updateRequestStatus(allocatingRequest.id, 'in-progress');

    setAllocatingRequest(null);
    setAllocDesignerId('');
    setAllocTaskTitle('');
    setAllocTaskDesc('');
    setTaskAllocSuccessMsg(language === 'ar' ? 'تم إسناد المهمة وبدء المشروع بنجاح!' : 'Task successfully allocated to designer!');
    setTimeout(() => setTaskAllocSuccessMsg(''), 4000);
  };

  // Approve Submitted Task
  const handleApproveTask = (taskId: string, requestId: string) => {
    mockDatabase.updateTaskStatus(taskId, 'approved');
    mockDatabase.updateRequestStatus(requestId, 'completed');
  };

  // Toggle Invoicing Payment status
  const handleTogglePaymentStatus = (reqId: string, currentStatus?: 'unpaid' | 'paid', currentPrice?: number) => {
    const nextStatus = currentStatus === 'paid' ? 'unpaid' : 'paid';
    const price = currentPrice || 0;
    mockDatabase.updateRequestFinance(reqId, price, nextStatus);
  };

  // Translations and Labels
  const labels = {
    title: language === 'ar' ? 'لوحة التحكم والقيادة التنفيذية' : 'MK Executive Controller',
    suite: language === 'ar' ? '✦ صالون الإدارة التنفيذية' : '✦ Executive Suite Area',
    welcome: language === 'ar' ? 'يا هلا بيك،' : 'Greetings,',
    privilege: language === 'ar' ? 'أنت شغال دلوقتي بصلاحيات:' : 'Greetings, authorized as:',
    
    tabBriefs: language === 'ar' ? 'الطلبات والموجزات الفنية' : 'BRIEFINGS',
    tabTasks: language === 'ar' ? 'لوحة تتبع المهام' : 'TASK BOARD',
    tabConversations: language === 'ar' ? 'المحادثات الخاصة' : 'CONVERSATIONS',
    tabUploads: language === 'ar' ? 'معرض الأعمال' : 'UPLOADS',
    tabPersonnel: language === 'ar' ? 'كادر الأستوديو' : 'PERSONNEL',
    tabIdentity: language === 'ar' ? 'هوية وشعار الموقع' : 'IDENTITY',
    tabFinances: language === 'ar' ? 'السجل المالي والمبيعات' : 'FINANCES',

    // Allocations
    allocateBtn: language === 'ar' ? 'وزع المهمة لمصمم' : 'Allocate Task',
    allocatedTo: language === 'ar' ? 'متوزعة على:' : 'Allocated to:',
    allocTitle: language === 'ar' ? 'توزيع وإسناد مهمة إبداعية جديدة' : 'Allocate Creative Task',
    allocTitleDesc: language === 'ar' ? 'خصص الطلب ده لمصمم شاطر من كادر الأستوديو عشان يبدأ يجهز المسودات.' : 'Assign this briefing concept to an expert designer.',
    taskTitlePlaceholder: language === 'ar' ? 'عنوان المهمة بتاعت الشغل' : 'Task Title',
    taskDescPlaceholder: language === 'ar' ? 'التفاصيل والملاحظات الفنية للمصمم عشان يشتغل عليها...' : 'Task details for designer...',
    selectDesigner: language === 'ar' ? 'اختر المصمم المسؤول عن التنفيذ' : 'Select Assigned Designer',
    noDesigners: language === 'ar' ? 'مفيش مصممين مسجلين حالياً في الأستوديو' : 'No designers registered',
    allocateSubmitBtn: language === 'ar' ? 'تأكيد الإسناد وتوزيع الشغل' : 'Confirm Allocation',
    cancel: language === 'ar' ? 'إلغاء' : 'Cancel',
    successAlloc: language === 'ar' ? 'تم توزيع وإسناد المهمة للمصمم بنجاح!' : 'Task allocated successfully!',

    // Finances
    revenueTotal: language === 'ar' ? 'إجمالي قيمة الفواتير والمبيعات' : 'Total Invoiced Volume',
    revenueCollected: language === 'ar' ? 'المبالغ المحصلة والجاهزة' : 'Total Revenue Collected',
    revenueOutstanding: language === 'ar' ? 'المستحقات اللي لسه متحصلتش' : 'Outstanding Receivables',
    financesTitle: language === 'ar' ? 'السجل المالي ومتابعة ميزانية الأستوديو' : 'Financial Ledger & Invoicing Control',
    financesDesc: language === 'ar' ? 'متابعة المبيعات والتحصيل والمصاريف الخاصة بطلبات عملاء MK المتميزين.' : 'Track agency collections, billing volumes, and pay statuses.',
    company: language === 'ar' ? 'الشركة أو الكيان / الطلب الفني' : 'Company / Brief',
    client: language === 'ar' ? 'الباشا العميل' : 'Client',
    amount: language === 'ar' ? 'المبلغ المطلوب' : 'Amount',
    paymentStatus: language === 'ar' ? 'موقف الدفع والسداد' : 'Payment Status',
    date: language === 'ar' ? 'التاريخ' : 'Date',
    paid: language === 'ar' ? 'تم الدفع بنجاح' : 'Paid',
    unpaid: language === 'ar' ? 'لم يسدد بعد' : 'Unpaid',
    markPaid: language === 'ar' ? 'تعديل كمدفوع' : 'Mark Paid',
    markUnpaid: language === 'ar' ? 'تعديل كغير مدفوع' : 'Mark Unpaid',

    // Personnel
    personnelTitle: language === 'ar' ? 'إدارة كادر الأستوديو والمصممين' : 'Personnel Registry & Auth Keys',
    personnelDesc: language === 'ar' ? 'إضافة حسابات موظفين ومصممين جدد للأستوديو أو إلغاء تصاريح دخولهم.' : 'Provision system credentials and clearances for specialists.',
    fullName: language === 'ar' ? 'الاسم الكامل للموظف' : 'Full Name',
    emailPlaceholder: language === 'ar' ? 'البريد الإلكتروني المهني' : 'Professional designation email',
    passwordLabel: language === 'ar' ? 'كلمة المرور' : 'Password',
    passwordPlaceholder: language === 'ar' ? 'اكتب كلمة مرور الدخول' : 'Default login password',
    roleLabelSelect: language === 'ar' ? 'الصلاحيات والمسمى الوظيفي' : 'Clearance Level Role',
    deauthorize: language === 'ar' ? 'حذف وإلغاء ترخيص الحساب' : 'Deauthorise',
    filterRole: language === 'ar' ? 'تصفية حسب صلاحية الدخول:' : 'Filter clearance:',
    allRoles: language === 'ar' ? 'كل صلاحيات الكادر' : 'All Roles',

    roleDesigner: language === 'ar' ? 'مصمم إبداعي (Designer)' : 'Designer',
    roleAccountant: language === 'ar' ? 'محاسب الأستوديو (Accountant)' : 'Accountant',
    roleArtDirector: language === 'ar' ? 'مخرج فني أول (Art Director)' : 'Art Director',
    roleAdmin: language === 'ar' ? 'المدير التنفيذي المسؤول (Admin)' : 'Admin Principal',

    // Task Board
    taskBoardTitle: language === 'ar' ? 'لوحة تتبع الشغل والمهام الإبداعية' : 'Creative Tasks Board',
    taskBoardDesc: language === 'ar' ? 'متابعة مراحل الإنتاج والتصميم والمسودات لكافة الشغل الجاري في الأستوديو.' : 'Workflow tracker visualising task progression across designers.',
    taskAssigned: language === 'ar' ? 'مسلمة جديد' : 'Assigned',
    taskInProgress: language === 'ar' ? 'شغالين عليها دلوقتي' : 'In Progress',
    taskSubmitted: language === 'ar' ? 'مرفوعة وجاهزة للمراجعة' : 'Submitted',
    taskApproved: language === 'ar' ? 'اتمضت واعتمدت بالكامل' : 'Approved',
    noTasksInCol: language === 'ar' ? 'مفيش شغل هنا حالياً' : 'No tasks'
  };

  // Financial Calculations
  const totalInvoiced = requests.reduce((acc, curr) => acc + (curr.price || 0), 0);
  const totalCollected = requests.reduce((acc, curr) => acc + (curr.paymentStatus === 'paid' ? (curr.price || 0) : 0), 0);
  const outstandingReceivables = totalInvoiced - totalCollected;

  // Kanban Tasks Helper
  const getTasksByStatus = (status: DesignTask['status']) => {
    return tasks.filter(t => t.status === status);
  };

  // Filtered Users
  const filteredUsers = users.filter(u => {
    if (personnelFilter === 'all') return true;
    return u.role === personnelFilter;
  });

  return (
    <div className="py-12 px-6 max-w-7xl mx-auto luxury-page-load text-start" id="admin-workspace-viewport">
      
      {/* Executive Welcome Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between border-b border-[#D4AF37]/30 pb-6 mb-8 gap-4">
        <div className="flex items-center gap-4 text-start">
          <div className="w-12 h-12 border border-[#D4AF37]/35 p-0.5 rounded-full overflow-hidden shrink-0 flex items-center justify-center bg-black">
            {settings.logoUrl ? (
              <img 
                src={settings.logoUrl} 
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
              {labels.suite}
            </span>
            <h2 className="text-2xl md:text-3xl font-serif-gold tracking-widest text-[#D4AF37] font-bold mt-1 uppercase">
              {settings.siteName || 'MK'} {labels.title}
            </h2>
            <p className="text-xs text-gray-400 font-sans mt-1">
              {labels.welcome} <span className="text-[#D4AF37] font-semibold">{currentUser.name}</span>. {labels.privilege} <span className="text-gold-light uppercase font-mono text-[10px] bg-[#D4AF37]/15 border border-[#D4AF37]/25 px-2 py-0.5 rounded ml-1 font-bold">{currentUser.role}</span>
            </p>
          </div>
        </div>

        {/* Dashboard Nav Tabs */}
        <div className="flex flex-wrap gap-2 text-xs font-mono tracking-wider">
          <button 
            onClick={() => setActiveTab('requests')}
            className={`px-4 py-2 border transition-all rounded ${activeTab === 'requests' ? 'bg-[#D4AF37] text-black font-semibold border-[#D4AF37]' : 'border-[#D4AF37]/25 text-gray-300 hover:border-[#D4AF37]/55'}`}
          >
            {labels.tabBriefs} ({requests.length})
          </button>
          
          {isSuperAdmin && (
            <button 
              onClick={() => setActiveTab('invoices' as any)}
              className={`px-4 py-2 border transition-all rounded ${activeTab === ('invoices' as any) ? 'bg-[#D4AF37] text-black font-semibold border-[#D4AF37]' : 'border-[#D4AF37]/25 text-gray-300 hover:border-[#D4AF37]/55'}`}
            >
              {language === 'ar' ? 'إصدار الفواتير' : 'INVOICES'}
            </button>
          )}
          
          {(isSuperAdmin || isArtDirector) && (
            <button 
              onClick={() => setActiveTab('tasks')}
              className={`px-4 py-2 border transition-all rounded ${activeTab === 'tasks' ? 'bg-[#D4AF37] text-black font-semibold border-[#D4AF37]' : 'border-[#D4AF37]/25 text-gray-300 hover:border-[#D4AF37]/55'}`}
            >
              {labels.tabTasks} ({tasks.length})
            </button>
          )}

          <button 
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-2 border transition-all rounded ${activeTab === 'chat' ? 'bg-[#D4AF37] text-black font-semibold border-[#D4AF37]' : 'border-[#D4AF37]/25 text-gray-300 hover:border-[#D4AF37]/55'}`}
          >
            {labels.tabConversations}
          </button>

          {(isSuperAdmin || isArtDirector) && (
            <button 
              onClick={() => setActiveTab('portfolio')}
              className={`px-4 py-2 border transition-all rounded ${activeTab === 'portfolio' ? 'bg-[#D4AF37] text-black font-semibold border-[#D4AF37]' : 'border-[#D4AF37]/25 text-gray-300 hover:border-[#D4AF37]/55'}`}
            >
              {labels.tabUploads}
            </button>
          )}

          {isSuperAdmin && (
            <>
              <button 
                onClick={() => setActiveTab('personnel')}
                className={`px-4 py-2 border transition-all rounded ${activeTab === 'personnel' ? 'bg-[#D4AF37] text-black font-semibold border-[#D4AF37]' : 'border-[#D4AF37]/25 text-gray-300 hover:border-[#D4AF37]/55'}`}
              >
                {labels.tabPersonnel}
              </button>
              <button 
                onClick={() => setActiveTab('finances')}
                className={`px-4 py-2 border transition-all rounded ${activeTab === 'finances' ? 'bg-[#D4AF37] text-black font-semibold border-[#D4AF37]' : 'border-[#D4AF37]/25 text-gray-300 hover:border-[#D4AF37]/55'}`}
              >
                {labels.tabFinances}
              </button>
              <button 
                onClick={() => setActiveTab('settings')}
                className={`px-4 py-2 border transition-all rounded ${activeTab === 'settings' ? 'bg-[#D4AF37] text-black font-semibold border-[#D4AF37]' : 'border-[#D4AF37]/25 text-gray-300 hover:border-[#D4AF37]/55'}`}
              >
                {labels.tabIdentity}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Success Alloc Banner */}
      {taskAllocSuccessMsg && (
        <div className="p-3 border border-green-500/25 bg-green-950/10 rounded text-xs text-green-400 font-mono mb-6 flex items-center gap-1.5">
          <Check className="w-4 h-4 text-green-500" />
          <span>{taskAllocSuccessMsg}</span>
        </div>
      )}

      {/* Dynamic Content Switching Tabs */}

      {/* 1. REQUESTS LIST TAB */}
      {activeTab === 'requests' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif-gold text-lg text-[#D4AF37] tracking-widest uppercase">
              {language === 'ar' ? 'طلبات وبلوبرنت العملاء الواردة' : 'Incoming Briefings Queued'}
            </h3>
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">
              {language === 'ar' ? 'بوابة الاستماع النشط' : 'Live Gateway Listening'}
            </span>
          </div>

          {requests.length === 0 ? (
            <div className="py-20 text-center border border-dashed border-[#D4AF37]/20 rounded-md bg-[#0A0A0A]/60 backdrop-blur-[20px]">
              <FileText className="w-8 h-8 text-gray-500 mx-auto mb-3" />
              <p className="text-xs font-mono uppercase text-gray-400 tracking-wider">No design briefings found</p>
              <p className="text-xs text-gray-600 mt-1 max-w-xs mx-auto">Active briefings submitted by customers will reflect here instantaneously.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {requests.map((req) => {
                const allocatedTask = tasks.find(t => t.requestId === req.id);
                return (
                  <div 
                    key={req.id}
                    className="bg-[#0A0A0A]/60 border border-[#D4AF37]/15 p-6 rounded-[10px] shadow-lg backdrop-blur-[20px] flex flex-col md:flex-row md:items-start justify-between gap-6"
                    id={`brief-${req.id}`}
                  >
                    <div className="space-y-4 max-w-3xl flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-[#D4AF37] font-serif-gold font-bold text-lg leading-none uppercase tracking-wide">
                          {req.companyName}
                        </span>
                        <span className="text-[10px] bg-[#D4AF37]/15 border border-[#D4AF37]/30 px-2 py-0.5 rounded text-[#D4AF37] font-mono tracking-widest lowercase">
                          {req.designType.replace('-', ' ')}
                        </span>
                        <span className="text-[10px] bg-[#D4AF37]/10 font-mono border border-gray-800 px-2.5 py-0.5 text-gray-400 uppercase tracking-wider">
                          Style: {req.styleSelection.replace('-', ' ')}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-y-2 gap-x-6 text-xs text-gray-400 font-mono">
                        <div>
                          <span className="text-gray-500 text-[10px] uppercase block mb-0.5">{language === 'ar' ? 'العميل صاحب الطلب' : 'Author client'}</span>
                          <span className="font-semibold text-gray-200">{req.clientName}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 text-[10px] uppercase block mb-0.5">{language === 'ar' ? 'رقم الاتصال المباشر' : 'Direct phone line'}</span>
                          <span>{req.contactPhone}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 text-[10px] uppercase block mb-0.5 font-mono">{language === 'ar' ? 'عدد النماذج المطلوبة' : 'Target visual counts'}</span>
                          <span className="text-[#D4AF37] font-bold">{req.quantity} Concept Files</span>
                        </div>
                      </div>

                      {req.comments && (
                        <div className="border border-white/5 bg-black/40 p-4 rounded text-xs text-gray-300 font-sans leading-relaxed">
                          <span className="text-[10px] font-mono text-[#D4AF37] uppercase tracking-wider block mb-1">
                            {language === 'ar' ? 'ملاحظات العميل الإضافية' : 'Additional Commentary Comments'}
                          </span>
                          {req.comments}
                        </div>
                      )}

                      {/* Display Task Allocation status if exists */}
                      {allocatedTask && (
                        <div className="border border-[#D4AF37]/20 bg-[#D4AF37]/5 p-4 rounded text-xs space-y-2">
                          <div className="flex items-center justify-between border-b border-[#D4AF37]/10 pb-1 mb-1">
                            <span className="text-[10px] font-mono text-[#D4AF37] uppercase tracking-wider font-semibold">
                              ✦ {language === 'ar' ? 'المهمة المسندة للمصمم' : 'Allocated Task Details'}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-mono border ${
                              allocatedTask.status === 'approved' ? 'bg-green-950/40 text-green-400 border-green-500/30' :
                              allocatedTask.status === 'submitted' ? 'bg-blue-950/40 text-blue-400 border-blue-500/30' :
                              allocatedTask.status === 'in-progress' ? 'bg-amber-950/40 text-amber-400 border-amber-500/30' :
                              'bg-gray-800 text-gray-400'
                            }`}>
                              {allocatedTask.status}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-gray-300 font-sans">
                            <p><span className="text-gray-500 font-mono text-[11px] block">{language === 'ar' ? 'عنوان المهمة' : 'Task Title'}:</span> {allocatedTask.title}</p>
                            <p><span className="text-gray-500 font-mono text-[11px] block">{language === 'ar' ? 'المصمم المسؤول' : 'Assigned Designer'}:</span> {allocatedTask.assignedDesignerName}</p>
                          </div>
                          {allocatedTask.status === 'submitted' && allocatedTask.submittedWorkLink && (
                            <div className="pt-2 flex flex-wrap gap-3 items-center border-t border-[#D4AF37]/10 mt-2">
                              <a 
                                href={allocatedTask.submittedWorkLink} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="text-xs text-[#D4AF37] hover:underline flex items-center gap-1 font-mono font-semibold"
                              >
                                <ExternalLink className="w-3.5 h-3.5" /> 
                                {language === 'ar' ? 'معاينة المسودة المقدمة' : 'Preview Submitted Work'}
                              </a>
                              <button 
                                onClick={() => handleApproveTask(allocatedTask.id, req.id)}
                                className="px-3 py-1.5 bg-[#D4AF37] hover:bg-gold-light text-black text-xs font-mono font-bold uppercase rounded transition-all"
                              >
                                {language === 'ar' ? 'اعتماد التصميم وإكمال الطلب' : 'Approve & Complete Brief'}
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="text-[9px] font-mono text-gray-500">
                        Transmitted: {new Date(req.createdAt).toLocaleString()} • ID Ref: {req.id}
                      </div>
                    </div>

                    {/* Status Progression Controls Selector & Task Allocator */}
                    <div className="border-t md:border-t-0 md:border-l border-[#D4AF37]/15 pt-4 md:pt-0 md:pl-6 flex flex-col justify-between h-full min-w-48 gap-4 self-stretch text-start">
                      <div>
                        <span className="text-gray-500 font-mono text-[10px] uppercase block mb-1">
                          {language === 'ar' ? 'الحالة الحالية' : 'Current Status'}
                        </span>
                        <span className={`inline-block text-[11px] font-mono uppercase tracking-widest px-3 py-1 font-semibold rounded ${
                          req.status === 'completed' ? 'bg-green-600/30 text-green-400 border border-green-500/30 shadow-[0_0_8px_rgba(22,163,74,0.4)]' :
                          req.status === 'in-progress' ? 'bg-amber-600/30 text-amber-400 border border-amber-500/30 shadow-[0_0_8px_rgba(217,119,6,0.4)]' :
                          req.status === 'cancelled' ? 'bg-red-800/30 text-red-400 border border-red-500/20' :
                          'bg-gray-800 text-gray-300'
                        }`}>
                          ✦ {req.status}
                        </span>
                      </div>

                      <div>
                        <span className="text-gray-500 font-mono text-[9px] uppercase tracking-wider block mb-1.5">
                          {language === 'ar' ? 'تغيير الحالة يدوياً' : 'Change Status'}
                        </span>
                        <select 
                          value={req.status}
                          onChange={(e) => handleStatusUpdate(req.id, e.target.value as DesignRequest['status'])}
                          className="bg-[#1a1a1a] border border-[#D4AF37]/35 text-xs text-white rounded px-2 py-1.5 outline-none tracking-wide w-full"
                          id={`status-select-${req.id}`}
                        >
                          <option value="pending">{language === 'ar' ? 'قيد المراجعة' : 'Pending Review'}</option>
                          <option value="in-progress">{language === 'ar' ? 'قيد العمل' : 'In Progress'}</option>
                          <option value="completed">{language === 'ar' ? 'مكتمل' : 'Completed'}</option>
                          <option value="cancelled">{language === 'ar' ? 'ملغي' : 'Cancelled'}</option>
                        </select>
                      </div>

                      {/* Allocation Trigger button */}
                      {!allocatedTask && req.status !== 'cancelled' && req.status !== 'completed' && (
                        <button 
                          onClick={() => handleOpenAllocationModal(req)}
                          className="liquid-glass-btn w-full text-xs font-mono uppercase tracking-wider font-semibold py-2.5 flex items-center justify-center gap-1.5 bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30 rounded-[18px_8px_18px_8px] hover:rounded-[8px_18px_8px_18px] transition-all"
                        >
                          <Briefcase className="w-3.5 h-3.5" />
                          {labels.allocateBtn}
                        </button>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 2. TASK BOARD TAB (KANBAN) */}
      {activeTab === 'tasks' && (isSuperAdmin || isArtDirector) && (
        <div className="space-y-6">
          <div className="border-b border-[#D4AF37]/25 pb-4">
            <h3 className="font-serif-gold text-lg text-[#D4AF37] tracking-widest uppercase">
              {labels.taskBoardTitle}
            </h3>
            <p className="text-xs text-gray-500 font-sans mt-1">
              {labels.taskBoardDesc}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* COLUMN 1: ASSIGNED */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-xs font-mono tracking-widest text-gray-400 uppercase font-semibold">
                  ✦ {labels.taskAssigned}
                </span>
                <span className="text-[10px] font-mono bg-white/5 text-gray-400 px-2 py-0.5 rounded">
                  {getTasksByStatus('assigned').length}
                </span>
              </div>
              <div className="space-y-4">
                {getTasksByStatus('assigned').length === 0 ? (
                  <p className="text-[10px] font-mono text-gray-600 italic">{labels.noTasksInCol}</p>
                ) : (
                  getTasksByStatus('assigned').map(task => (
                    <div key={task.id} className="bg-[#0A0A0A]/60 border border-[#D4AF37]/15 p-4 rounded space-y-3 shadow">
                      <h4 className="font-serif-gold text-xs text-[#D4AF37] uppercase font-bold">{task.title}</h4>
                      <div className="flex justify-between items-center text-[10px] font-mono text-gray-400">
                        <span>{task.companyName}</span>
                        <span className="bg-[#D4AF37]/10 text-[#D4AF37] px-1.5 py-0.5 rounded text-[8px] uppercase">
                          {task.styleSpecification}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 line-clamp-3">{task.description}</p>
                      <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                        <span className="text-[10px] text-gray-400 font-mono">
                          🎨 {task.assignedDesignerName}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* COLUMN 2: IN PROGRESS */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-xs font-mono tracking-widest text-amber-500 uppercase font-semibold">
                  ✦ {labels.taskInProgress}
                </span>
                <span className="text-[10px] font-mono bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded">
                  {getTasksByStatus('in-progress').length}
                </span>
              </div>
              <div className="space-y-4">
                {getTasksByStatus('in-progress').length === 0 ? (
                  <p className="text-[10px] font-mono text-gray-600 italic">{labels.noTasksInCol}</p>
                ) : (
                  getTasksByStatus('in-progress').map(task => (
                    <div key={task.id} className="bg-[#0A0A0A]/60 border border-amber-500/20 p-4 rounded space-y-3 shadow">
                      <h4 className="font-serif-gold text-xs text-[#D4AF37] uppercase font-bold">{task.title}</h4>
                      <div className="flex justify-between items-center text-[10px] font-mono text-gray-400">
                        <span>{task.companyName}</span>
                        <span className="bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded text-[8px] uppercase">
                          {task.styleSpecification}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 line-clamp-3">{task.description}</p>
                      <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                        <span className="text-[10px] text-gray-400 font-mono">
                          🎨 {task.assignedDesignerName}
                        </span>
                        <span className="flex items-center gap-1 text-[9px] font-mono text-amber-500">
                          <Clock className="w-3 h-3" /> active
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* COLUMN 3: SUBMITTED */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-xs font-mono tracking-widest text-blue-400 uppercase font-semibold">
                  ✦ {labels.taskSubmitted}
                </span>
                <span className="text-[10px] font-mono bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded">
                  {getTasksByStatus('submitted').length}
                </span>
              </div>
              <div className="space-y-4">
                {getTasksByStatus('submitted').length === 0 ? (
                  <p className="text-[10px] font-mono text-gray-600 italic">{labels.noTasksInCol}</p>
                ) : (
                  getTasksByStatus('submitted').map(task => (
                    <div key={task.id} className="bg-[#0A0A0A]/60 border border-blue-500/20 p-4 rounded space-y-3 shadow">
                      <h4 className="font-serif-gold text-xs text-gray-200 uppercase font-bold">{task.title}</h4>
                      <div className="flex justify-between items-center text-[10px] font-mono text-gray-400">
                        <span>{task.companyName}</span>
                      </div>
                      <p className="text-xs text-gray-500 line-clamp-2">{task.description}</p>
                      
                      {task.submittedWorkLink && (
                        <div className="pt-2 border-t border-white/5 space-y-2">
                          <a 
                            href={task.submittedWorkLink} 
                            target="_blank" 
                            rel="noreferrer" 
                            className="inline-flex items-center gap-1 text-xs text-[#D4AF37] hover:underline font-mono"
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> 
                            {task.submittedWorkName || 'Preview Link'}
                          </a>

                          <button 
                            onClick={() => handleApproveTask(task.id, task.requestId)}
                            className="w-full py-1.5 bg-[#D4AF37] hover:bg-gold-light text-black text-[11px] font-mono font-bold uppercase rounded transition-all"
                          >
                            {language === 'ar' ? 'اعتماد وتأكيد' : 'Approve Work'}
                          </button>
                        </div>
                      )}
                      
                      <div className="pt-1 text-[10px] text-gray-400 font-mono">
                        🎨 {task.assignedDesignerName}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* COLUMN 4: APPROVED */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-xs font-mono tracking-widest text-green-500 uppercase font-semibold">
                  ✦ {labels.taskApproved}
                </span>
                <span className="text-[10px] font-mono bg-green-500/10 text-green-400 px-2 py-0.5 rounded">
                  {getTasksByStatus('approved').length}
                </span>
              </div>
              <div className="space-y-4">
                {getTasksByStatus('approved').length === 0 ? (
                  <p className="text-[10px] font-mono text-gray-600 italic">{labels.noTasksInCol}</p>
                ) : (
                  getTasksByStatus('approved').map(task => (
                    <div key={task.id} className="bg-[#0A0A0A]/60 border border-green-500/20 p-4 rounded space-y-3 shadow">
                      <h4 className="font-serif-gold text-xs text-gray-400 uppercase font-bold">{task.title}</h4>
                      <div className="flex justify-between items-center text-[10px] font-mono text-gray-500">
                        <span>{task.companyName}</span>
                      </div>
                      <p className="text-xs text-gray-600 line-clamp-3">{task.description}</p>
                      
                      {task.submittedWorkLink && (
                        <a 
                          href={task.submittedWorkLink} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="inline-flex items-center gap-1 text-xs text-green-400 hover:underline font-mono"
                        >
                          <Check className="w-3.5 h-3.5 text-green-400" /> 
                          {task.submittedWorkName || 'Deliverable'}
                        </a>
                      )}
                      
                      <div className="pt-1 text-[10px] text-gray-500 font-mono">
                        🎨 {task.assignedDesignerName}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 3. CHAT MESSAGING CONTROL TAB */}
      {activeTab === 'chat' && (
        <div className="space-y-4">
          <h3 className="font-serif-gold text-lg text-[#D4AF37] tracking-widest uppercase mb-2">
            {labels.tabConversations}
          </h3>
          <InboxAndChat currentUser={currentUser} />
        </div>
      )}

      {/* 4. UPLOADS PORTFOLIO TAB */}
      {activeTab === 'portfolio' && (isSuperAdmin || isArtDirector) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Create upload entry form */}
          <div className="bg-[#0A0A0A]/60 border border-[#D4AF37]/30 p-6 rounded shadow-lg flex flex-col justify-between backdrop-blur-[20px] col-span-1 text-start">
            <form onSubmit={handlePortfolioSubmit} className="space-y-4">
              <div>
                <h4 className="font-serif-gold text-md text-[#D4AF37] tracking-widest uppercase mb-3">
                  {editingProjectId 
                    ? (language === 'ar' ? 'تعديل مشروع المعرض' : 'Edit Gallery Project') 
                    : (language === 'ar' ? 'رفع مشروع جديد للمعرض' : 'Upload Gallery Project')}
                </h4>
                <p className="text-[11px] text-gray-500 font-sans leading-relaxed mb-4">
                  {editingProjectId 
                    ? (language === 'ar' ? 'تعديل البيانات والصور الخاصة بالمشروع المعروض.' : 'Modify coordinates, description and visual assets for this showcase.') 
                    : (language === 'ar' ? 'إضافة مشروع جديد وتفاصيل العمل الإبداعي لمعرض الأعمال.' : 'Add custom imagery and editorial headlines to client showcase gallery instantly.')}
                </p>
              </div>

              {portfolioSuccessMsg && (
                <div className="p-3 border border-green-500/25 bg-green-950/10 rounded text-xs text-green-400 font-mono flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>{portfolioSuccessMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                  Masterpiece Title
                </label>
                <input 
                  type="text" 
                  placeholder="e.g. Imperial Watch Blueprint" 
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] outline-none text-xs text-white px-3 py-2.5 rounded"
                  id="port-title"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                  Gallery Category Tag
                </label>
                <select 
                  value={newCategory} 
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] outline-none text-xs text-white px-3 py-2.5 rounded w-full"
                  id="port-category"
                >
                  <option>Logo & Branding</option>
                  <option>Digital Campaigns</option>
                  <option>High-Fidelity UI/UX</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                  Editorial Description (Short)
                </label>
                <textarea 
                  rows={3}
                  maxLength={250}
                  placeholder="Summarize the core identity variables, type choices, and engagement success metrics..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] outline-none text-xs text-white px-3 py-2.5 rounded font-sans"
                  id="port-desc"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                  Masterpiece Image / صورة العمل الإبداعي
                </label>
                <div className="flex gap-2 items-center">
                  <input 
                    type="text" 
                    placeholder="https://images.unsplash.com/photo-..." 
                    value={newImage}
                    onChange={(e) => setNewImage(e.target.value)}
                    className="flex-grow bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] outline-none text-xs text-white px-3 py-2.5 rounded font-mono"
                    id="port-image"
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
                              setNewImage(reader.result);
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="hidden" 
                    />
                  </label>
                </div>
              </div>

              <div className="flex gap-2">
                <button 
                  type="submit"
                  className={`flex-grow h-10 text-black text-xs font-mono uppercase tracking-widest font-semibold rounded-full transition-all flex items-center justify-center gap-1.5 ${
                    editingProjectId 
                      ? 'bg-green-500 hover:bg-green-400 hover:shadow-[0_0_10px_rgba(34,197,94,0.3)]' 
                      : 'bg-[#D4AF37] hover:bg-gold-light hover:shadow-[0_0_10px_rgba(212,175,55,0.3)]'
                  }`}
                  id="port-submit-btn"
                >
                  {editingProjectId ? (
                    <>
                      <Check className="w-4 h-4" /> 
                      {language === 'ar' ? 'تعديل المشروع' : 'Update Project'}
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" /> 
                      {language === 'ar' ? 'نشر المعرض' : 'Publish to Gallery'}
                    </>
                  )}
                </button>

                {editingProjectId && (
                  <button 
                    type="button"
                    onClick={handleCancelEdit}
                    className="h-10 px-4 bg-transparent border border-white/20 text-gray-400 hover:text-white hover:bg-white/5 text-xs font-mono uppercase tracking-wider rounded-full transition-all flex items-center justify-center gap-1"
                  >
                    <X className="w-4 h-4" />
                    {language === 'ar' ? 'إلغاء' : 'Cancel'}
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Active catalog list view */}
          <div className="bg-[#0A0A0A]/60 border border-[#D4AF37]/15 p-6 rounded shadow-lg backdrop-blur-[20px] col-span-2 text-start">
            <h4 className="font-serif-gold text-md text-[#D4AF37] tracking-widest uppercase mb-4">
              Curated Dynamic Showcases
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mockDatabase.getProjects().map(p => (
                <div key={p.id} className="bg-black/60 border border-[#D4AF37]/15 rounded p-3 flex gap-4 text-xs">
                  <img 
                    src={p.imageUrl} 
                    alt={p.title} 
                    className="w-20 h-20 object-cover rounded border border-[#D4AF37]/10 shrink-0" 
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200';
                    }}
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h5 className="font-serif-gold text-sm text-[#D4AF37] uppercase">{p.title}</h5>
                      <span className="text-[9px] font-mono text-gray-500 tracking-wider block mb-1">{p.category}</span>
                      <p className="text-gray-400 font-sans line-clamp-2 leading-relaxed text-[11px] mb-2">{p.description}</p>
                    </div>
                    <div className="flex gap-2 justify-end mt-1">
                      <button
                        type="button"
                        onClick={() => handleEditProjectClick(p)}
                        className="px-3 py-1 bg-[#D4AF37]/10 border border-[#D4AF37]/30 hover:bg-[#D4AF37]/20 text-[#D4AF37] text-[10px] font-mono uppercase tracking-wider rounded-full transition-all flex items-center gap-1"
                      >
                        <Edit className="w-3 h-3" />
                        {language === 'ar' ? 'تعديل' : 'Edit'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const confirmMsg = language === 'ar' 
                            ? `هل أنت متأكد من حذف هذا المشروع من المعرض؟` 
                            : `Are you sure you want to delete this project from the gallery?`;
                          if (window.confirm(confirmMsg)) {
                            mockDatabase.deleteProject(p.id);
                          }
                        }}
                        className="px-3 py-1 bg-red-950/20 border border-red-500/30 hover:bg-red-950/40 text-red-400 text-[10px] font-mono uppercase tracking-wider rounded-full transition-all flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        {language === 'ar' ? 'حذف' : 'Delete'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* 5. PERSONNEL ACCOUNTS TAB (SUPER ADMINS ONLY) */}
      {activeTab === 'personnel' && isSuperAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="bg-[#0A0A0A]/60 border border-[#D4AF37]/35 p-6 rounded shadow-lg backdrop-blur-[20px] text-start">
            <h4 className="font-serif-gold text-md text-[#D4AF37] tracking-widest uppercase mb-2">
              {labels.personnelTitle}
            </h4>
            <p className="text-xs text-gray-500 mb-6 font-sans">
              {labels.personnelDesc}
            </p>

            {regSuccessMsg && (
              <div className="p-3 border border-green-500/25 bg-green-950/10 rounded text-xs text-green-400 font-mono mb-4">
                ✦ {regSuccessMsg}
              </div>
            )}

            <form onSubmit={handleCreatePersonnel} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                  {labels.fullName}
                </label>
                <input 
                  type="text" 
                  placeholder="e.g. Christian Dior" 
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] outline-none text-xs text-white px-3 py-2.5 rounded"
                  id="reg-name"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                  {labels.emailPlaceholder}
                </label>
                <input 
                  type="email" 
                  placeholder="e.g. christian@aureum.agency" 
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] outline-none text-xs text-white px-3 py-2.5 rounded font-mono"
                  id="reg-email"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                  {labels.passwordLabel}
                </label>
                <input 
                  type="password" 
                  placeholder={labels.passwordPlaceholder} 
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] outline-none text-xs text-white px-3 py-2.5 rounded font-mono"
                  id="reg-password"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                  {labels.roleLabelSelect}
                </label>
                <select 
                  value={regRole} 
                  onChange={(e) => setRegRole(e.target.value as UserRole)}
                  className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] outline-none text-xs text-white px-3 py-2.5 rounded w-full"
                  id="reg-role"
                >
                  <option value="designer">{labels.roleDesigner}</option>
                  <option value="accountant">{labels.roleAccountant}</option>
                  <option value="art-director">{labels.roleArtDirector}</option>
                  <option value="admin">{labels.roleArtDirector}</option>
                </select>
              </div>

              <button 
                type="submit"
                className="w-full h-10 bg-[#D4AF37] text-black text-xs font-mono uppercase tracking-widest font-semibold rounded hover:bg-gold-light hover:shadow-[0_0_10px_rgba(212,175,55,0.3)] transition-all flex items-center justify-center gap-1.5"
                id="personnel-submit-btn"
              >
                <UserPlus className="w-4 h-4" /> Authorize Personnel
              </button>
            </form>
          </div>

          <div className="bg-[#0A0A0A]/60 border border-[#D4AF37]/15 p-6 rounded shadow-lg backdrop-blur-[20px] col-span-2 text-start">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h4 className="font-serif-gold text-md text-[#D4AF37] tracking-widest uppercase">
                Registered Credentials Registry
              </h4>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-gray-500 font-mono uppercase">{labels.filterRole}</span>
                <select
                  value={personnelFilter}
                  onChange={(e) => setPersonnelFilter(e.target.value)}
                  className="bg-[#121212] border border-[#D4AF37]/20 text-xs text-[#D4AF37] px-2 py-1 rounded outline-none font-mono"
                >
                  <option value="all">{labels.allRoles}</option>
                  <option value="admin">Admin</option>
                  <option value="art-director">Art Director</option>
                  <option value="designer">Designer</option>
                  <option value="accountant">Accountant</option>
                  <option value="client">Client</option>
                </select>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans tracking-wide">
                <thead>
                  <tr className="border-b border-[#D4AF37]/20 text-gray-500 font-mono text-[9px] uppercase tracking-wider">
                    <th className="py-2">{language === 'ar' ? 'الاسم الكامل للموظف' : 'Authorized Name'}</th>
                    <th className="py-2">{language === 'ar' ? 'البريد الإلكتروني' : 'System Email'}</th>
                    <th className="py-2">{language === 'ar' ? 'اسم المستخدم' : 'Username'}</th>
                    <th className="py-2">{language === 'ar' ? 'الصلاحية والمسار' : 'Clearance Role'}</th>
                    <th className="py-2 text-right">{language === 'ar' ? 'إجراءات' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredUsers.map(u => (
                    <tr key={u.uid} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 font-semibold text-gray-200">{u.name}</td>
                      <td className="py-3 font-mono text-gray-400">{u.email}</td>
                      <td className="py-3 font-mono text-gray-400">{u.username || '-'}</td>
                      <td className="py-3">
                        <span className={`inline-block text-[9px] font-mono uppercase px-2 py-0.5 rounded border border-[#D4AF37]/30 ${
                          u.role === 'admin' ? 'bg-[#D4AF37]/20 text-[#D4AF37]' :
                          u.role === 'art-director' ? 'bg-amber-900/20 text-amber-400 border-amber-500/30' :
                          u.role === 'accountant' ? 'bg-blue-900/20 text-blue-400 border-blue-500/30' :
                          u.role === 'client' ? 'bg-purple-900/20 text-purple-400 border-purple-500/30' :
                          'bg-gray-800 text-gray-300'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex gap-2 justify-end items-center text-right">
                          <button
                            onClick={() => handleStartEditUser(u)}
                            className="text-[#D4AF37] hover:text-white transition-colors p-1 flex items-center justify-center gap-1 font-mono text-[10px] uppercase border border-[#D4AF37]/20 rounded hover:bg-[#D4AF37]/10 px-2"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            {language === 'ar' ? 'تعديل' : 'Edit'}
                          </button>
                          {u.uid !== currentUser.uid && u.email !== 'MK@top' && (
                            <button
                              onClick={() => handleDeleteUser(u.uid, u.name)}
                              className="text-red-500 hover:text-red-400 transition-colors p-1 flex items-center justify-center gap-1 font-mono text-[10px] ml-auto uppercase border border-red-500/20 rounded hover:bg-red-500/10 px-2"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              {labels.deauthorize}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* 6. FINANCES TAB (SUPER ADMINS ONLY) */}
      {activeTab === 'finances' && isSuperAdmin && (
        <div className="space-y-6">
          <div className="border-b border-[#D4AF37]/25 pb-4">
            <h3 className="font-serif-gold text-lg text-[#D4AF37] tracking-widest uppercase">
              {labels.financesTitle}
            </h3>
            <p className="text-xs text-gray-500 font-sans mt-1">
              {labels.financesDesc}
            </p>
          </div>

          {/* Cards metrics summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#0A0A0A]/60 border border-[#D4AF37]/20 p-6 rounded-[10px] backdrop-blur-[20px] flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase text-gray-500 tracking-wider block mb-1">
                  {labels.revenueTotal}
                </span>
                <span className="text-2xl font-serif-gold text-[#D4AF37] font-bold">
                  ${totalInvoiced.toLocaleString()}
                </span>
              </div>
              <div className="w-10 h-10 bg-[#D4AF37]/10 border border-[#D4AF37]/35 rounded flex items-center justify-center">
                <FileText className="w-5 h-5 text-[#D4AF37]" />
              </div>
            </div>

            <div className="bg-[#0A0A0A]/60 border border-green-500/25 p-6 rounded-[10px] backdrop-blur-[20px] flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase text-gray-500 tracking-wider block mb-1">
                  {labels.revenueCollected}
                </span>
                <span className="text-2xl font-serif-gold text-green-400 font-bold">
                  ${totalCollected.toLocaleString()}
                </span>
              </div>
              <div className="w-10 h-10 bg-green-500/10 border border-green-500/35 rounded flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-green-400" />
              </div>
            </div>

            <div className="bg-[#0A0A0A]/60 border border-red-500/20 p-6 rounded-[10px] backdrop-blur-[20px] flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase text-gray-500 tracking-wider block mb-1">
                  {labels.revenueOutstanding}
                </span>
                <span className="text-2xl font-serif-gold text-red-400 font-bold">
                  ${outstandingReceivables.toLocaleString()}
                </span>
              </div>
              <div className="w-10 h-10 bg-red-500/10 border border-red-500/25 rounded flex items-center justify-center">
                <Clock className="w-5 h-5 text-red-400" />
              </div>
            </div>
          </div>

          {/* Detailed ledger table */}
          <div className="bg-[#0A0A0A]/60 border border-[#D4AF37]/15 p-6 rounded shadow-lg backdrop-blur-[20px]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans tracking-wide">
                <thead>
                  <tr className="border-b border-[#D4AF37]/20 text-gray-500 font-mono text-[9px] uppercase tracking-wider">
                    <th className="py-2">{labels.company}</th>
                    <th className="py-2">{labels.client}</th>
                    <th className="py-2">{labels.amount}</th>
                    <th className="py-2">{labels.paymentStatus}</th>
                    <th className="py-2">{labels.date}</th>
                    <th className="py-2 text-right">{language === 'ar' ? 'تبديل الحالة' : 'Quick Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {requests.map(req => (
                    <tr key={req.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 font-semibold text-gray-200">
                        <p>{req.companyName}</p>
                        <span className="text-[9px] text-gray-500 font-mono block">{req.id}</span>
                      </td>
                      <td className="py-3 font-mono text-gray-300">{req.clientName}</td>
                      <td className="py-3 text-[#D4AF37] font-bold font-mono">
                        ${(req.price || 0).toLocaleString()}
                      </td>
                      <td className="py-3">
                        <span className={`inline-block text-[9px] font-mono uppercase px-2 py-0.5 rounded border ${
                          req.paymentStatus === 'paid' 
                            ? 'bg-green-950/40 text-green-400 border-green-500/30' 
                            : 'bg-red-950/40 text-red-400 border-red-500/20'
                        }`}>
                          {req.paymentStatus === 'paid' ? labels.paid : labels.unpaid}
                        </span>
                      </td>
                      <td className="py-3 font-mono text-gray-500">
                        {new Date(req.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => handleTogglePaymentStatus(req.id, req.paymentStatus, req.price)}
                          className="text-[#D4AF37] hover:text-white transition-colors p-1 flex items-center justify-center gap-1 font-mono text-[10px] ml-auto uppercase border border-[#D4AF37]/20 rounded hover:bg-[#D4AF37]/10 px-2"
                        >
                          <RefreshCw className="w-3 h-3" />
                          {req.paymentStatus === 'paid' ? labels.markUnpaid : labels.markPaid}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 7. SITE IDENTITY TAB (SUPER ADMINS ONLY) */}
      {activeTab === 'settings' && isSuperAdmin && (
        <div className="bg-[#0A0A0A]/60 border border-[#D4AF37]/35 p-6 sm:p-8 rounded shadow-lg backdrop-blur-[20px] max-w-2xl mx-auto text-start">
          <div className="border-b border-[#D4AF37]/25 pb-4 mb-6">
            <h4 className="font-serif-gold text-lg text-[#D4AF37] tracking-widest uppercase">
              Brand Identity Configuration
            </h4>
            <p className="text-[11px] text-gray-400 font-sans mt-1">
              Maintained under elite Admin security. Update global communication vectors dynamically.
            </p>
          </div>

          {settingsSavedMsg && (
            <div className="p-3 border border-green-500/25 bg-green-950/10 rounded text-xs text-green-400 font-mono mb-6">
              ✦ {settingsSavedMsg}
            </div>
          )}

          <form onSubmit={handleSettingsSubmit} className="space-y-6">
            
            {/* Site Name and Basic Parameters */}
            <div className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-gray-400 mb-1.5 font-mono">
                  Site Name / الاسم التجاري للموقع
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs text-[#D4AF37] font-mono font-bold">✦</span>
                  <input 
                    type="text" 
                    placeholder="e.g. MK" 
                    value={settings.siteName || ''}
                    onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                    className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] text-sm text-white pl-10 pr-4 py-2.5 rounded outline-none font-sans"
                    id="settings-sitename"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-gray-400 mb-1.5 font-mono">
                  Support WhatsApp Redirection Number / رقم واتساب
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                  <input 
                    type="text" 
                    placeholder="+1 555 0199" 
                    value={settings.whatsappPhone}
                    onChange={(e) => setSettings({ ...settings, whatsappPhone: e.target.value })}
                    className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] text-sm text-white pl-10 pr-4 py-2.5 rounded outline-none font-mono"
                    id="settings-whatsapp"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-gray-400 mb-1.5 font-mono">
                  Support Telegram Redirection Channel URL / رابط تيليجرام
                </label>
                <div className="relative">
                  <Globe className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                  <input 
                    type="url" 
                    placeholder="https://t.me/your_telegram" 
                    value={settings.telegramLink}
                    onChange={(e) => setSettings({ ...settings, telegramLink: e.target.value })}
                    className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] text-sm text-white pl-10 pr-4 py-2.5 rounded outline-none font-mono"
                    id="settings-telegram"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-gray-400 mb-1.5 font-mono">
                  Official Support Communication Email / البريد الإلكتروني
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                  <input 
                    type="email" 
                    placeholder="concierge@aureum.agency" 
                    value={settings.supportEmail}
                    onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                    className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] text-sm text-white pl-10 pr-4 py-2.5 rounded outline-none font-mono"
                    id="settings-support-email"
                  />
                </div>
              </div>
            </div>

            {/* Custom Logo / Site Icon Configuration */}
            <div className="p-5 border border-[#D4AF37]/20 rounded bg-black/40 space-y-4">
              <div>
                <span className="text-[11px] font-mono text-gray-300 uppercase tracking-widest block mb-1">
                  Site Icon & Logo / أيقونة وشعار الموقع
                </span>
                <p className="text-[11px] text-gray-500 leading-normal font-sans">
                  Choose between local upload (image conversion) or pasting an online website link.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-1">
                    Paste Online URL Link / رابط مباشر أونلاين
                  </label>
                  <input 
                    type="text" 
                    placeholder="https://example.com/logo.png" 
                    value={settings.logoUrl || ''}
                    onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
                    className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] text-xs text-white px-3 py-2 rounded outline-none font-mono"
                  />
                </div>

                <div className="flex flex-col justify-end">
                  <span className="block text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-1">
                    Or Upload Local File / أو استيراد محلي
                  </span>
                  <div className="flex items-center gap-3">
                    {settings.logoUrl && (
                      <img 
                        src={settings.logoUrl} 
                        alt="Logo Preview" 
                        className="w-10 h-10 object-contain border border-[#D4AF37]/40 rounded p-1 bg-[#121212]" 
                        referrerPolicy="no-referrer"
                      />
                    )}
                    <label className="cursor-pointer bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 border border-[#D4AF37] px-4 py-2 rounded text-xs text-[#D4AF37] font-mono tracking-wider transition-all flex items-center justify-center gap-1.5 uppercase font-semibold h-[34px] w-full">
                      <Upload className="w-3.5 h-3.5" /> Select Local File
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleLogoUpload}
                        className="hidden" 
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Custom Site Cover Configuration */}
            <div className="p-5 border border-[#D4AF37]/20 rounded bg-black/40 space-y-4">
              <div>
                <span className="text-[11px] font-mono text-gray-300 uppercase tracking-widest block mb-1">
                  Site Background & Cover Image / صورة خلفية وغلاف الموقع
                </span>
                <p className="text-[11px] text-gray-500 leading-normal font-sans">
                  Upload an elegant photo or set an online link to style the hero banner space.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-1">
                    Paste Online URL Link / رابط مباشر أونلاين
                  </label>
                  <input 
                    type="text" 
                    placeholder="https://images.unsplash.com/photo-..." 
                    value={settings.coverUrl || ''}
                    onChange={(e) => setSettings({ ...settings, coverUrl: e.target.value })}
                    className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] text-xs text-white px-3 py-2 rounded outline-none font-mono"
                  />
                </div>

                <div className="flex flex-col justify-end">
                  <span className="block text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-1">
                    Or Upload Local File / أو استيراد محلي
                  </span>
                  <div className="flex items-center gap-3">
                    {settings.coverUrl && (
                      <img 
                        src={settings.coverUrl} 
                        alt="Cover Preview" 
                        className="w-10 h-10 object-contain border border-[#D4AF37]/40 rounded p-1 bg-[#121212]" 
                        referrerPolicy="no-referrer"
                      />
                    )}
                    <label className="cursor-pointer bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 border border-[#D4AF37] px-4 py-2 rounded text-xs text-[#D4AF37] font-mono tracking-wider transition-all flex items-center justify-center gap-1.5 uppercase font-semibold h-[34px] w-full">
                      <Upload className="w-3.5 h-3.5" /> Select Local File
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleCoverUpload}
                        className="hidden" 
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Dynamic Branch Addresses Configuration */}
            <div className="p-5 border border-[#D4AF37]/20 rounded bg-black/40 space-y-4">
              <div>
                <span className="text-[11px] font-mono text-gray-300 uppercase tracking-widest block mb-1">
                  Manage Office Branches / إدارة عناوين الفروع
                </span>
                <p className="text-[11px] text-gray-500 leading-normal font-sans">
                  Add branch office addresses to display dynamically on the landing coordinates map.
                </p>
              </div>

              {/* Branch list */}
              <div className="space-y-2">
                {settings.branches && settings.branches.map((branch, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-[#121212] border border-[#D4AF37]/10 p-3 rounded text-xs text-white">
                    <span className="font-sans whitespace-pre-line">{branch}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = settings.branches?.filter((_, i) => i !== idx) || [];
                        setSettings({ ...settings, branches: updated });
                      }}
                      className="text-red-400 hover:text-red-300 font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 border border-red-900/40 rounded bg-red-950/10 transition-all ml-2"
                    >
                      Delete / حذف
                    </button>
                  </div>
                ))}
                {(!settings.branches || settings.branches.length === 0) && (
                  <p className="text-[10px] text-gray-500 italic">No office branches added. Using main branch address default.</p>
                )}
              </div>

              {/* Add branch form controls */}
              <div className="flex gap-2 items-center">
                <input
                  type="text"
                  placeholder="e.g. مدينة المنزلة - الدقهلية"
                  id="new-branch-input"
                  className="flex-grow bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] text-xs text-white px-3 py-2 rounded outline-none font-sans"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = (e.target as HTMLInputElement).value.trim();
                      if (val) {
                        const current = settings.branches || [];
                        if (!current.includes(val)) {
                          setSettings({ ...settings, branches: [...current, val] });
                          (e.target as HTMLInputElement).value = '';
                        }
                      }
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    const input = document.getElementById('new-branch-input') as HTMLInputElement;
                    const val = input?.value.trim();
                    if (val) {
                      const current = settings.branches || [];
                      if (!current.includes(val)) {
                        setSettings({ ...settings, branches: [...current, val] });
                        input.value = '';
                      }
                    }
                  }}
                  className="bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 border border-[#D4AF37] px-4 py-2 rounded text-xs text-[#D4AF37] font-mono tracking-wider transition-all uppercase font-semibold h-[32px] shrink-0"
                >
                  Add Branch / إضافة
                </button>
              </div>
            </div>

            <button 
              type="submit"
              className="w-full h-11 bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 text-[#D4AF37] font-semibold text-xs font-mono uppercase tracking-widest rounded-full transition-all hover:shadow-[0_0_12px_rgba(212,175,55,0.3)] border border-[#D4AF37]/30 flex items-center justify-center gap-1.5"
              id="settings-submit-btn"
            >
              <Check className="w-4 h-4" /> Save Brand Parameters
            </button>
          </form>

          {/* Admin Profile settings Section */}
          <div className="border-t border-[#D4AF37]/25 pt-6 mt-8 space-y-4">
            <div>
              <span className="text-[11px] font-mono text-gray-300 uppercase tracking-widest block mb-1">
                Admin Profile Credentials / الحساب الشخصي للمدير
              </span>
              <p className="text-[11px] text-gray-500 leading-normal font-sans">
                Update your name, email, username, or login password below.
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                    Full Name / الاسم
                  </label>
                  <input 
                    type="text" 
                    value={adminProfileName}
                    onChange={(e) => setAdminProfileName(e.target.value)}
                    className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] text-xs text-white px-3 py-2 rounded outline-none font-sans"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                    Email Address / الإيميل
                  </label>
                  <input 
                    type="email" 
                    value={adminProfileEmail}
                    onChange={(e) => setAdminProfileEmail(e.target.value)}
                    className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] text-xs text-white px-3 py-2 rounded outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                    Username / اسم المستخدم
                  </label>
                  <input 
                    type="text" 
                    value={adminProfileUsername}
                    onChange={(e) => setAdminProfileUsername(e.target.value)}
                    className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] text-xs text-white px-3 py-2 rounded outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                    Password / كلمة المرور
                  </label>
                  <input 
                    type="password" 
                    placeholder="Enter new password"
                    value={adminProfilePassword}
                    onChange={(e) => setAdminProfilePassword(e.target.value)}
                    className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] text-xs text-white px-3 py-2 rounded outline-none font-mono"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleUpdateAdminProfile}
                className="px-4 py-2 bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 border border-[#D4AF37] rounded-full text-xs text-[#D4AF37] font-mono uppercase tracking-wider transition-all font-semibold"
              >
                Update Profile / تحديث الحساب الشخصي
              </button>
            </div>
          </div>

          {/* Questionnaire Services Configurator */}
          <div className="border-t border-[#D4AF37]/25 pt-6 mt-8 space-y-4">
            <div>
              <span className="text-[11px] font-mono text-gray-300 uppercase tracking-widest block mb-1">
                Questionnaire Services & Pricing / خدمات وأسعار الاستبيان
              </span>
              <p className="text-[11px] text-gray-500 leading-normal font-sans">
                Manage services and adjust prices dynamically for the client questionnaire.
              </p>
            </div>

            {/* List of current services */}
            <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
              {(settings.services || []).map((service) => (
                <div key={service.id} className="flex flex-wrap items-center justify-between bg-[#121212] border border-[#D4AF37]/10 p-3 rounded text-xs text-white gap-2 text-start">
                  <div className="space-y-0.5">
                    <span className="font-sans font-bold">{language === 'ar' ? service.nameAr : service.name}</span>
                    <span className="text-[9px] font-mono text-gray-500 block uppercase">{service.category}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <span className="text-gray-500 font-mono">$</span>
                      <input 
                        type="number" 
                        value={service.price}
                        onChange={(e) => handleUpdateServicePrice(service.id, Number(e.target.value) || 0)}
                        className="w-16 bg-[#1a1a1a] border border-[#D4AF37]/20 text-white px-2 py-1 rounded outline-none font-mono text-xs text-center"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveService(service.id)}
                      className="text-red-400 hover:text-red-300 font-mono text-[9px] uppercase px-2 py-1 border border-red-900/40 rounded bg-red-950/10"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add new service form */}
            <div className="p-4 border border-[#D4AF37]/20 rounded bg-black/40 space-y-4">
              <span className="text-[10px] font-mono text-gray-300 uppercase tracking-widest block text-start">Add New Service / إضافة خدمة جديدة</span>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-mono text-gray-500 uppercase tracking-wider mb-1 text-start">Name (English)</label>
                  <input 
                    type="text" 
                    value={newServiceName}
                    onChange={(e) => setNewServiceName(e.target.value)}
                    placeholder="e.g. Story Layout"
                    className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 text-xs text-white px-3 py-2 rounded outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-mono text-gray-500 uppercase tracking-wider mb-1 text-start">الاسم بالعربية</label>
                  <input 
                    type="text" 
                    value={newServiceNameAr}
                    onChange={(e) => setNewServiceNameAr(e.target.value)}
                    placeholder="مثال: تصميم استوري"
                    className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 text-xs text-white px-3 py-2 rounded outline-none font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-mono text-gray-500 uppercase tracking-wider mb-1 text-start">Price ($)</label>
                  <input 
                    type="number" 
                    value={newServicePrice}
                    onChange={(e) => setNewServicePrice(e.target.value)}
                    placeholder="e.g. 40"
                    className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 text-xs text-white px-3 py-2 rounded outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-mono text-gray-500 uppercase tracking-wider mb-1 text-start">Category / التصنيف</label>
                  <select 
                    value={newServiceCategory}
                    onChange={(e) => setNewServiceCategory(e.target.value as any)}
                    className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 text-xs text-white px-3 py-2 rounded outline-none w-full"
                  >
                    <option value="social">Social Media Ads / السوشيال ميديا</option>
                    <option value="print">Branding & Print / الهويات والمطبوعات</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddService}
                className="px-4 py-2 bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 border border-[#D4AF37] rounded-full text-xs text-[#D4AF37] font-mono uppercase tracking-wider transition-all font-semibold"
              >
                Add Service / إضافة الخدمة
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. INVOICES REVIEW AND APPROVAL TAB */}
      {activeTab === ('invoices' as any) && isSuperAdmin && (
        <div className="space-y-6">
          <div className="border-b border-[#D4AF37]/25 pb-4">
            <h3 className="font-serif-gold text-lg text-[#D4AF37] tracking-widest uppercase">
              {language === 'ar' ? 'مراجعة وإصدار الفواتير' : 'Invoices Review & Approval'}
            </h3>
            <p className="text-xs text-gray-500 font-sans mt-1">
              {language === 'ar' ? 'مراجعة وتأكيد المبالغ المتقاضاة وتصديرها للمحاسب لتأكيد الدفع.' : 'Confirm design brief valuation pricing to issue final invoice coordinates to the accountant.'}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6">
            
            {/* Section A: Pending Invoice approvals */}
            <div className="space-y-4">
              <h4 className="font-serif-gold text-sm text-[#D4AF37] tracking-widest uppercase">
                {language === 'ar' ? 'طلبات الفواتير المعلقة' : 'Pending Invoice Approvals'}
              </h4>
              
              {requests.filter(r => !r.invoiceGenerated).length === 0 ? (
                <p className="text-xs text-gray-500 italic p-6 border border-dashed border-[#D4AF37]/15 rounded bg-black/40 text-center">
                  {language === 'ar' ? 'لا توجد فواتير معلقة للمراجعة.' : 'No design requests are pending invoice approval.'}
                </p>
              ) : (
                <div className="space-y-4">
                  {requests.filter(r => !r.invoiceGenerated).map(req => {
                    const isPriceEditing = req.id === editingPriceReqId;
                    const calculatedTotal = req.selectedServices 
                      ? req.selectedServices.reduce((sum, s) => sum + (s.price * s.quantity), 0)
                      : (req.price || 0);
                    return (
                      <div key={req.id} className="bg-[#0A0A0A]/60 border border-[#D4AF37]/15 p-5 rounded-[10px] space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
                          <div>
                            <span className="font-serif-gold text-white font-bold text-sm uppercase">{req.companyName}</span>
                            <span className="text-[10px] font-mono text-gray-500 ml-2">({req.clientName})</span>
                          </div>
                          <span className="text-[10px] bg-[#D4AF37]/15 border border-[#D4AF37]/30 px-2 py-0.5 rounded text-[#D4AF37] font-mono tracking-widest lowercase">
                            {req.designType.replace('-', ' ')}
                          </span>
                        </div>

                        {req.selectedServices && req.selectedServices.length > 0 && (
                          <div className="text-xs space-y-1 bg-black/40 border border-white/5 p-3 rounded">
                            <span className="text-[9px] font-mono text-[#D4AF37] uppercase tracking-wider block mb-1">
                              {language === 'ar' ? 'تفاصيل الخدمات المختارة:' : 'Sub-Services breakdown:'}
                            </span>
                            {req.selectedServices.map(s => (
                              <div key={s.serviceId} className="flex justify-between text-gray-400">
                                <span>• {language === 'ar' ? s.nameAr : s.name} (x{s.quantity}) {s.comment && <span className="text-gray-600 font-sans italic ml-1">"{s.comment}"</span>}</span>
                                <span className="font-mono">${s.price * s.quantity}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-400">{language === 'ar' ? 'المبلغ المتقاضى:' : 'Price charged:'}</span>
                            {isPriceEditing ? (
                              <input 
                                type="number" 
                                value={customInvoicePrice}
                                onChange={(e) => setCustomInvoicePrice(e.target.value)}
                                className="w-24 bg-[#1a1a1a] border border-[#D4AF37]/35 text-xs text-white rounded px-2 py-1 outline-none font-mono"
                              />
                            ) : (
                              <span className="font-mono text-sm text-[#D4AF37] font-bold">${(req.price || calculatedTotal).toLocaleString()}</span>
                            )}

                            {isPriceEditing ? (
                              <button
                                type="button"
                                onClick={() => {
                                  mockDatabase.updateRequestFinance(req.id, Number(customInvoicePrice) || 0, req.paymentStatus || 'unpaid');
                                  setEditingPriceReqId(null);
                                }}
                                className="px-2.5 py-1 bg-green-700 text-white rounded-full text-[10px] font-mono hover:bg-green-600"
                              >
                                {language === 'ar' ? 'تطبيق' : 'Apply'}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingPriceReqId(req.id);
                                  setCustomInvoicePrice(String(req.price || calculatedTotal));
                                }}
                                className="text-gray-500 hover:text-white text-[10px] font-mono underline"
                              >
                                {language === 'ar' ? 'تعديل السعر' : 'Change Price'}
                              </button>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleIssueInvoice(req.id, req.price || calculatedTotal)}
                            className="px-4 py-2 bg-[#D4AF37] text-black text-xs font-mono font-bold uppercase rounded-full hover:bg-gold-light transition-all flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            {language === 'ar' ? 'تأكيد وإصدار الفاتورة' : 'Approve & Issue Invoice'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Section B: Finalized/Issued Invoices */}
            <div className="space-y-4 pt-6 border-t border-[#D4AF37]/15">
              <h4 className="font-serif-gold text-sm text-[#D4AF37] tracking-widest uppercase">
                {language === 'ar' ? 'الفواتير الصادرة للتحصيل' : 'Finalized & Issued Invoices'}
              </h4>

              {requests.filter(r => r.invoiceGenerated).length === 0 ? (
                <p className="text-xs text-gray-500 italic p-6 border border-dashed border-white/5 rounded bg-black/40 text-center">
                  {language === 'ar' ? 'لا توجد فواتير صادرة بعد.' : 'No finalized invoices have been issued yet.'}
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {requests.filter(r => r.invoiceGenerated).map(req => (
                    <div key={req.id} className="bg-black/60 border border-green-500/20 p-4 rounded text-xs space-y-3">
                      <div className="flex items-center justify-between border-b border-white/5 pb-1">
                        <span className="font-semibold text-gray-200">{req.companyName}</span>
                        <span className={`px-2 py-0.5 rounded text-[8px] uppercase font-mono border ${
                          req.paymentStatus === 'paid' ? 'bg-green-950/40 text-green-400 border-green-500/30' : 'bg-red-950/40 text-red-400 border-red-500/20'
                        }`}>
                          {req.paymentStatus}
                        </span>
                      </div>
                      <div className="space-y-1 text-gray-400 font-sans">
                        <p>{language === 'ar' ? 'العميل: ' : 'Client: '} {req.clientName}</p>
                        <p>{language === 'ar' ? 'المبلغ الصادر: ' : 'Amount Billed: '} <span className="text-[#D4AF37] font-bold font-mono">${(req.price || 0).toLocaleString()}</span></p>
                        <p className="text-[9px] text-gray-500 font-mono">ID: {req.id} • Issued: {new Date(req.updatedAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* EDIT USER ACCOUNT MODAL */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-[#0A0A0A] border border-[#D4AF37]/40 max-w-md w-full rounded p-6 sm:p-8 relative gold-glow text-start">
            <h3 className="font-serif-gold text-md text-[#D4AF37] tracking-widest uppercase mb-2">
              {language === 'ar' ? 'تعديل بيانات الحساب' : 'Edit User Account'}
            </h3>
            <p className="text-xs text-gray-500 font-sans mb-4">
              {language === 'ar' ? 'قم بتحديث بيانات الحساب والصلاحيات مباشرة.' : 'Update user profile details, credentials and clearances directly.'}
            </p>
            
            <form onSubmit={handleSaveUserEdit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                  {language === 'ar' ? 'الاسم الكامل' : 'Full Name'} *
                </label>
                <input 
                  type="text"
                  required
                  value={editUserName}
                  onChange={(e) => setEditUserName(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] outline-none text-xs text-white px-3 py-2.5 rounded font-sans"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                  {language === 'ar' ? 'البريد الإلكتروني' : 'System Email'} *
                </label>
                <input 
                  type="email"
                  required
                  value={editUserEmail}
                  onChange={(e) => setEditUserEmail(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] outline-none text-xs text-white px-3 py-2.5 rounded font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                  {language === 'ar' ? 'اسم المستخدم' : 'Username'}
                </label>
                <input 
                  type="text"
                  value={editUserUsername}
                  onChange={(e) => setEditUserUsername(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] outline-none text-xs text-white px-3 py-2.5 rounded font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                  {language === 'ar' ? 'كلمة المرور' : 'Password'} *
                </label>
                <input 
                  type="password"
                  required
                  value={editUserPassword}
                  onChange={(e) => setEditUserPassword(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] outline-none text-xs text-white px-3 py-2.5 rounded font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                  {language === 'ar' ? 'الصلاحيات والمسمى الوظيفي' : 'Clearance Role'} *
                </label>
                <select
                  required
                  disabled={editingUser.uid === currentUser.uid}
                  value={editUserRole}
                  onChange={(e) => setEditUserRole(e.target.value as UserRole)}
                  className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] outline-none text-xs text-white px-3 py-2.5 rounded w-full"
                >
                  <option value="designer">{labels.roleDesigner}</option>
                  <option value="accountant">{labels.roleAccountant}</option>
                  <option value="art-director">{labels.roleArtDirector}</option>
                  <option value="admin">{labels.roleAdmin}</option>
                  <option value="client">{language === 'ar' ? 'عميل (Client)' : 'Client'}</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 border border-neutral-800 text-gray-400 uppercase tracking-wider rounded-full hover:bg-neutral-900"
                >
                  {labels.cancel}
                </button>
                
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#D4AF37] text-black font-semibold uppercase tracking-wider rounded-full hover:bg-gold-light"
                >
                  {language === 'ar' ? 'حفظ التغييرات' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ALLOCATION MODAL */}
      {allocatingRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-[#0A0A0A] border border-[#D4AF37]/40 max-w-md w-full rounded p-6 sm:p-8 relative gold-glow text-start">
            <h3 className="font-serif-gold text-md text-[#D4AF37] tracking-widest uppercase mb-2">
              {labels.allocTitle}
            </h3>
            <p className="text-xs text-gray-500 font-sans mb-4">
              {labels.allocTitleDesc}
            </p>
            
            <form onSubmit={handleAllocateTaskSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                  {labels.taskTitlePlaceholder} *
                </label>
                <input 
                  type="text"
                  required
                  placeholder={labels.taskTitlePlaceholder}
                  value={allocTaskTitle}
                  onChange={(e) => setAllocTaskTitle(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] outline-none text-xs text-white px-3 py-2.5 rounded font-sans"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                  {labels.selectDesigner} *
                </label>
                <select
                  required
                  value={allocDesignerId}
                  onChange={(e) => setAllocDesignerId(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] outline-none text-xs text-white px-3 py-2.5 rounded w-full"
                >
                  <option value="" disabled>{language === 'ar' ? '-- اختر المصمم --' : '-- Select Designer --'}</option>
                  {users.filter(u => u.role === 'designer').map(designer => (
                    <option key={designer.uid} value={designer.uid}>
                      {designer.name} ({designer.email})
                    </option>
                  ))}
                  {users.filter(u => u.role === 'designer').length === 0 && (
                    <option value="" disabled>{labels.noDesigners}</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                  {language === 'ar' ? 'وصف وتوجيهات المهمة للمصمم' : 'Task Instructions'}
                </label>
                <textarea 
                  rows={4}
                  placeholder={labels.taskDescPlaceholder}
                  value={allocTaskDesc}
                  onChange={(e) => setAllocTaskDesc(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-[#D4AF37]/20 focus:border-[#D4AF37] outline-none text-xs text-white px-3 py-2.5 rounded font-sans"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setAllocatingRequest(null)}
                  className="px-4 py-2 border border-neutral-800 text-gray-400 uppercase tracking-wider rounded hover:bg-neutral-900"
                >
                  {labels.cancel}
                </button>
                
                <button
                  type="submit"
                  disabled={!allocDesignerId}
                  className="px-5 py-2 bg-[#D4AF37] disabled:bg-neutral-800 disabled:text-neutral-500 text-black font-semibold uppercase tracking-wider rounded hover:bg-gold-light"
                >
                  {labels.allocateSubmitBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
