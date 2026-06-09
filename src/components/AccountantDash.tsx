import React, { useState, useEffect } from 'react';
import { AppUser, DesignRequest } from '../types';
import { mockDatabase } from '../firebase';
import { 
  FileText, CheckCircle2, DollarSign, Printer, 
  MessageSquare, Edit3, X, Check, Eye
} from 'lucide-react';
import InboxAndChat from './InboxAndChat';
import { useLanguage } from '../translations';

interface AccountantDashProps {
  currentUser: AppUser;
}

export default function AccountantDash({ currentUser }: AccountantDashProps) {
  const [requests, setRequests] = useState<DesignRequest[]>([]);
  const [activeTab, setActiveTab] = useState<'billing' | 'messages'>('billing');
  const [activeInvoice, setActiveInvoice] = useState<DesignRequest | null>(null);
  
  // Pricing edit state
  const [editingReqId, setEditingReqId] = useState<string | null>(null);
  const [tempPrice, setTempPrice] = useState<string>('');
  const [tempPayment, setTempPayment] = useState<'unpaid' | 'paid'>('unpaid');

  const { language } = useLanguage();

  useEffect(() => {
    const syncData = () => {
      const allReqs = mockDatabase.getRequests();
      const invoiceReqs = allReqs.filter(r => r.invoiceGenerated === true);
      setRequests(invoiceReqs);
    };
    syncData();
    const unsub = mockDatabase.subscribe(() => {
      syncData();
    });
    return unsub;
  }, []);

  const handleStartEdit = (req: DesignRequest) => {
    setEditingReqId(req.id);
    setTempPrice(req.price ? String(req.price) : '');
    setTempPayment(req.paymentStatus || 'unpaid');
  };

  const handleSaveFinance = (e: React.FormEvent, reqId: string) => {
    e.preventDefault();
    const priceNum = Number(tempPrice) || 0;
    mockDatabase.updateRequestFinance(reqId, priceNum, tempPayment);
    setEditingReqId(null);
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  const labels = {
    workspace: language === 'ar' ? 'الصالون المالي وتصفية الحسابات' : 'Concierge Financial Harbor',
    tag: language === 'ar' ? '✦ الفواتير والتسويات المالية' : '✦ Billing Operations',
    welcome: language === 'ar' ? 'يا هلا بيك يا' : 'Welcome,',
    billingTab: language === 'ar' ? 'حسابات وميزانية المشاريع' : 'Billing Ledger',
    chatTab: language === 'ar' ? 'شات المكتب' : 'Office Chat',
    id: language === 'ar' ? 'رقم الطلب' : 'Request ID',
    client: language === 'ar' ? 'الباشا العميل' : 'Boutique Client',
    company: language === 'ar' ? 'اسم الكيان / الشركة' : 'Brand Name',
    type: language === 'ar' ? 'نوع التصميم' : 'Design Type',
    price: language === 'ar' ? 'التكلفة المعتمدة' : 'Valuation Cost',
    payment: language === 'ar' ? 'موقف الدفع وسداد المبالغ' : 'Payment Status',
    action: language === 'ar' ? 'الإجراء' : 'Directive',
    unpaid: language === 'ar' ? 'لم يسدد بعد' : 'Unpaid',
    paid: language === 'ar' ? 'تم الدفع بنجاح' : 'Paid',
    invoice: language === 'ar' ? 'الفاتورة' : 'Invoice',
    invoiceTitle: language === 'ar' ? 'فاتورة تسوية مالية معتمدة وموثقة' : 'Bespoke Agency Invoice Document',
    issuedTo: language === 'ar' ? 'فاتورة موجهة لـ:' : 'Billed To:',
    total: language === 'ar' ? 'المبلغ الإجمالي المطلوب دفعه:' : 'Total Amount Due:',
    print: language === 'ar' ? 'طباعة مستند الفاتورة' : 'Print Invoice Document',
    close: language === 'ar' ? 'إغلاق' : 'Close',
    edit: language === 'ar' ? 'تعديل الفاتورة' : 'Edit Invoice',
    save: language === 'ar' ? 'حفظ الحساب' : 'Save',
    noBilling: language === 'ar' ? 'مفيش أي طلبات فواتير مسجلة دلوقتي.' : 'No active invoices recorded.'
  };

  return (
    <div className="py-12 px-6 max-w-7xl mx-auto luxury-page-load text-start" id="accountant-workspace">
      
      {/* Header coordinates */}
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

        {/* Tab Switchers */}
        <div className="flex gap-2 text-xs font-mono tracking-wider">
          <button 
            onClick={() => setActiveTab('billing')}
            className={`px-4 py-2 border transition-all rounded ${activeTab === 'billing' ? 'bg-[#D4AF37] text-black font-semibold border-[#D4AF37]' : 'border-[#D4AF37]/25 text-gray-300 hover:border-[#D4AF37]/50'}`}
          >
            {labels.billingTab} ({requests.length})
          </button>
          <button 
            onClick={() => setActiveTab('messages')}
            className={`px-4 py-2 border transition-all rounded ${activeTab === 'messages' ? 'bg-[#D4AF37] text-black font-semibold border-[#D4AF37]' : 'border-[#D4AF37]/25 text-gray-300 hover:border-[#D4AF37]/50'}`}
          >
            {labels.chatTab}
          </button>
        </div>
      </div>

      {activeTab === 'billing' ? (
        <div className="space-y-6">
          {requests.length === 0 ? (
            <div className="py-20 text-center border border-dashed border-[#D4AF37]/20 rounded bg-black/40">
              <FileText className="w-8 h-8 text-gray-600 mx-auto mb-3" />
              <p className="text-xs font-mono uppercase text-gray-500 tracking-wider">{labels.noBilling}</p>
            </div>
          ) : (
            <div className="liquid-glass rounded overflow-hidden shadow-2xl">
              
              {/* Spreadsheet Grid */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-sans tracking-wide">
                  <thead>
                    <tr className="border-b border-[#D4AF37]/20 bg-black/40 text-gray-500 font-mono text-[9px] uppercase tracking-wider">
                      <th className="py-4 px-6">{labels.id}</th>
                      <th className="py-4 px-6">{labels.client}</th>
                      <th className="py-4 px-6">{labels.company}</th>
                      <th className="py-4 px-6">{labels.type}</th>
                      <th className="py-4 px-6">{labels.price}</th>
                      <th className="py-4 px-6">{labels.payment}</th>
                      <th className="py-4 px-6 text-center">{labels.action}</th>
                    </tr>
                  </thead>
                  
                  <tbody className="divide-y divide-white/5 bg-transparent">
                    {requests.map(req => {
                      const isEditing = req.id === editingReqId;
                      return (
                        <tr key={req.id} className="hover:bg-white/5 transition-colors">
                          <td className="py-4 px-6 font-mono text-[10px] text-gray-500">#{req.id.substring(4, 9)}</td>
                          <td className="py-4 px-6 font-semibold text-gray-200">{req.clientName}</td>
                          <td className="py-4 px-6 text-[#D4AF37] font-serif-gold">{req.companyName}</td>
                          <td className="py-4 px-6 font-mono text-[10px] uppercase text-gray-400">{req.designType.replace('-', ' ')}</td>
                          
                          {/* Cost column */}
                          <td className="py-4 px-6">
                            {isEditing ? (
                              <input 
                                type="number"
                                placeholder="Cost"
                                value={tempPrice}
                                onChange={(e) => setTempPrice(e.target.value)}
                                className="w-20 bg-black border border-[#D4AF37]/30 text-xs text-[#D4AF37] rounded px-2 py-1 font-mono outline-none"
                              />
                            ) : (
                              <span className="font-mono text-gray-200 font-semibold">
                                {req.price ? `$${req.price.toLocaleString()}` : '-'}
                              </span>
                            )}
                          </td>

                          {/* Payment status */}
                          <td className="py-4 px-6">
                            {isEditing ? (
                              <select 
                                value={tempPayment}
                                onChange={(e) => setTempPayment(e.target.value as 'unpaid' | 'paid')}
                                className="bg-[#121212] border border-[#D4AF37]/30 text-[11px] text-gray-200 rounded px-2 py-1 outline-none font-mono"
                              >
                                <option value="unpaid">{labels.unpaid}</option>
                                <option value="paid">{labels.paid}</option>
                              </select>
                            ) : (
                              <span className={`inline-block text-[9px] font-mono uppercase tracking-widest px-2.5 py-0.5 rounded font-semibold ${
                                req.paymentStatus === 'paid' 
                                  ? 'bg-green-950/20 border border-green-800 text-green-400' 
                                  : 'bg-red-950/20 border border-red-900 text-red-400'
                              }`}>
                                {req.paymentStatus === 'paid' ? labels.paid : labels.unpaid}
                              </span>
                            )}
                          </td>

                          {/* Action panel */}
                          <td className="py-4 px-6 text-center flex items-center justify-center gap-2">
                            {isEditing ? (
                              <button 
                                onClick={(e) => handleSaveFinance(e, req.id)}
                                className="p-1.5 bg-green-700 hover:bg-green-600 rounded text-white"
                                title={labels.save}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <>
                                <button 
                                  onClick={() => handleStartEdit(req)}
                                  className="p-1.5 bg-[#1a1a1a] border border-[#D4AF37]/35 hover:border-[#D4AF37] rounded text-[#D4AF37]"
                                  title={labels.edit}
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                
                                {req.price !== undefined && (
                                  <button 
                                    onClick={() => setActiveInvoice(req)}
                                    className="p-1.5 bg-[#1a1a1a] border border-blue-900/40 hover:border-blue-500 rounded text-blue-400"
                                    title={labels.invoice}
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <InboxAndChat currentUser={currentUser} />
        </div>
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
                  <span className="text-gray-500 block text-[9px] uppercase mb-0.5">{labels.issuedTo}</span>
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
                    {activeInvoice.paymentStatus === 'paid' ? labels.paid : labels.unpaid}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-gray-500 font-mono text-[10px] uppercase block">{labels.total}</span>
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
                {labels.close}
              </button>
              
              <button 
                onClick={handlePrintInvoice}
                className="px-5 py-2 bg-[#D4AF37] text-black font-semibold text-xs uppercase tracking-wider rounded-full hover:bg-gold-light flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                {labels.print}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
