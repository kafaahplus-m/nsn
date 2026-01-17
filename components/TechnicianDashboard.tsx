
import React, { useState, useEffect } from 'react';
import { MaintenanceRequest, RequestStatus, PaymentStatus, UserProfile } from '../types';
import { diagnoseProblemForTech } from '../geminiService';

interface Props {
  requests: MaintenanceRequest[];
  onUpdateStatus: (id: string, status: RequestStatus) => void;
  onUpdatePayment?: (id: string, status: PaymentStatus, method: string) => void;
  onUpdateRequest?: (req: MaintenanceRequest) => void;
}

const TechnicianDashboard: React.FC<Props> = ({ requests, onUpdateStatus, onUpdatePayment, onUpdateRequest }) => {
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [incompleteForm, setIncompleteForm] = useState<{ id: string, reason: string } | null>(null);
  const [newPrice, setNewPrice] = useState<string>('');
  const [aiReport, setAiReport] = useState<{ [key: string]: any }>({});
  const [loadingAi, setLoadingAi] = useState<string | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('kafaa_user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const handleUpdate = (req: MaintenanceRequest, updates: Partial<MaintenanceRequest>) => {
    onUpdateRequest?.({ ...req, ...updates });
  };

  const handleAiDiagnosis = async (req: MaintenanceRequest) => {
    setLoadingAi(req.id);
    const report = await diagnoseProblemForTech(req.serviceType, req.description, req.mediaUrl);
    setAiReport(prev => ({ ...prev, [req.id]: report }));
    setLoadingAi(null);
  };

  const openInGoogleMaps = (location: { lat: number, lng: number, address: string }) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`;
    window.open(url, '_blank');
  };

  const activeTasks = requests.filter(r => 
    r.status !== RequestStatus.CANCELLED && 
    r.status !== RequestStatus.INCOMPLETE && 
    r.paymentStatus !== PaymentStatus.PAID &&
    (r.technicianName === user?.name || r.status === RequestStatus.PENDING)
  );

  return (
    <div className="space-y-5 pb-24 text-right animate-in fade-in duration-500">
      <div className="flex bg-white/70 dark:bg-slate-800/70 p-1.5 rounded-2xl soft-card shadow-sm backdrop-blur-md">
        <button onClick={() => setActiveTab('active')} className={`flex-1 py-3.5 rounded-xl text-xs font-black transition-all ${activeTab === 'active' ? 'bg-kafaa-green text-white shadow-md' : 'text-slate-400'}`}>المهام الحالية</button>
        <button onClick={() => setActiveTab('history')} className={`flex-1 py-3.5 rounded-xl text-xs font-black transition-all ${activeTab === 'history' ? 'bg-kafaa-green text-white shadow-md' : 'text-slate-400'}`}>السجلات</button>
      </div>

      <div className="space-y-6">
        {activeTab === 'active' && activeTasks.map(r => (
          <div key={r.id} className={`bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-xl border-t-8 p-6 space-y-5 animate-in slide-in-from-bottom-4 ${r.status === RequestStatus.PENDING ? 'border-amber-400' : 'border-kafaa-green'}`}>
            <div className="flex justify-between items-center">
              <span className={`px-3 py-1 rounded-lg text-[9px] font-black ${r.status === RequestStatus.PENDING ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-kafaa-green'}`}>
                {r.serviceType}
              </span>
              <p className="text-lg font-black text-kafaa-dark dark:text-white">{r.estimatedCost} ر.س</p>
            </div>

            {r.mediaUrl && (
              <div className="relative rounded-2xl overflow-hidden aspect-video bg-slate-100 dark:bg-slate-800 border border-slate-100 dark:border-slate-800">
                {r.mediaType === 'video' ? (
                  <video src={r.mediaUrl} controls className="w-full h-full object-cover" />
                ) : (
                  <img src={r.mediaUrl} className="w-full h-full object-cover" alt="Service" />
                )}
                <div className="absolute top-2 right-2 bg-black/50 backdrop-blur-md px-2 py-1 rounded-lg">
                  <span className="text-[8px] text-white font-black uppercase">معاينة العميل</span>
                </div>
              </div>
            )}

            <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-2xl space-y-2">
              <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">المشكلة</h5>
              <p className="text-[11px] font-bold text-slate-600 dark:text-slate-300 leading-relaxed">{r.description}</p>
            </div>

            <div className="relative">
              {!aiReport[r.id] ? (
                <button 
                  onClick={() => handleAiDiagnosis(r)}
                  disabled={loadingAi === r.id}
                  className="w-full py-3 bg-kafaa-green/5 border border-kafaa-green/20 rounded-2xl flex items-center justify-center gap-2 group hover:bg-kafaa-green hover:text-white transition-all"
                >
                  <span className={`text-lg ${loadingAi === r.id ? 'animate-spin' : ''}`}>🪄</span>
                  <span className="text-[10px] font-black text-kafaa-green group-hover:text-white">
                    {loadingAi === r.id ? 'جاري التحليل...' : 'مساعد التشخيص الذكي'}
                  </span>
                </button>
              ) : (
                <div className="bg-gradient-to-br from-green-50 to-white dark:from-green-900/10 dark:to-slate-900 p-5 rounded-3xl border-2 border-kafaa-green/20 shadow-lg space-y-4">
                  <div className="flex justify-between items-center border-b border-kafaa-green/10 pb-2">
                    <h6 className="text-[9px] font-black text-kafaa-green uppercase">تقرير التشخيص 🧪</h6>
                    <button onClick={() => setAiReport(prev => ({...prev, [r.id]: null}))} className="text-slate-300">×</button>
                  </div>
                  <div className="space-y-3">
                    <p className="text-[10px] font-bold text-slate-700 dark:text-slate-200">🔍 {aiReport[r.id].diagnosis}</p>
                    <div className="flex flex-wrap gap-1">
                      {aiReport[r.id].tools.map((t: string, i: number) => (
                        <span key={i} className="bg-white dark:bg-slate-800 px-2 py-0.5 rounded-lg text-[8px] font-black text-kafaa-green border border-kafaa-green/10">{t}</span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {r.status !== RequestStatus.PENDING && (
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-900/20 p-5 rounded-[2.5rem] border-2 border-blue-200 dark:border-blue-900/40 space-y-5 animate-in slide-in-from-top-3">
                 <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center text-3xl shadow-md border-2 border-blue-50">👤</div>
                      <div>
                        <p className="text-[9px] font-black text-blue-500 uppercase tracking-widest">العميل الحالي</p>
                        <h4 className="text-base font-black text-kafaa-dark dark:text-white">{r.customerName || 'مستفيد كفاءة'}</h4>
                      </div>
                    </div>
                    <div className="text-left">
                       <button onClick={() => openInGoogleMaps(r.location)} className="flex flex-col items-center gap-1 group">
                         <div className="w-12 h-12 bg-kafaa-green text-white rounded-2xl flex items-center justify-center text-xl shadow-lg shadow-kafaa-green/20 group-active:scale-90 transition-all">📍</div>
                         <span className="text-[8px] font-black text-kafaa-green">الموقع</span>
                       </button>
                    </div>
                 </div>

                 <div className="grid grid-cols-3 gap-3 pt-2">
                    <a href={`tel:${r.phoneOrCode || '0500000000'}`} className="bg-blue-600 text-white flex flex-col items-center justify-center py-3 rounded-2xl shadow-lg shadow-blue-500/20 active:scale-95 transition-all">
                       <span className="text-lg">📞</span>
                       <span className="text-[9px] font-black mt-1">اتصال</span>
                    </a>
                    <a href={`sms:${r.phoneOrCode || '0500000000'}`} className="bg-white dark:bg-slate-800 text-blue-600 flex flex-col items-center justify-center py-3 rounded-2xl shadow-sm active:scale-95 transition-all border border-blue-100 dark:border-blue-900/50">
                       <span className="text-lg">✉️</span>
                       <span className="text-[9px] font-black mt-1">رسالة</span>
                    </a>
                    <a href={`https://wa.me/${r.phoneOrCode || '0500000000'}?text=${encodeURIComponent('مرحباً، أنا فني كفاءة بلس بخصوص طلب الصيانة الخاص بك')}`} target="_blank" rel="noopener noreferrer" className="bg-[#25D366] text-white flex flex-col items-center justify-center py-3 rounded-2xl shadow-lg shadow-green-500/20 active:scale-95 transition-all">
                       <span className="text-lg">💬</span>
                       <span className="text-[9px] font-black mt-1">واتساب</span>
                    </a>
                 </div>
              </div>
            )}

            <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              {r.status === RequestStatus.PENDING && (
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => handleUpdate(r, { status: RequestStatus.ACCEPTED, technicianName: user?.name })} className="kafaa-gradient text-white py-5 rounded-3xl font-black text-sm shadow-xl shadow-kafaa-green/20 active:scale-95 transition-all">قبول المهمة ✅</button>
                  <button onClick={() => setIncompleteForm({ id: r.id, reason: '' })} className="bg-rose-50 text-rose-500 py-5 rounded-3xl font-black text-sm border border-rose-100">اعتذار ⚠️</button>
                </div>
              )}

              {r.status === RequestStatus.ACCEPTED && (
                <button onClick={() => onUpdateStatus(r.id, RequestStatus.IN_PROGRESS)} className="w-full lightning-gradient text-white py-5 rounded-3xl font-black text-sm shadow-xl active:scale-95 transition-all">بدء العمل 🚀</button>
              )}

              {r.status === RequestStatus.IN_PROGRESS && (
                <div className="space-y-3">
                   <input type="number" placeholder="السعر النهائي المتفق عليه" className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl font-black text-xs outline-none border-2 border-transparent focus:border-kafaa-green transition-all dark:text-white" onChange={(e) => setNewPrice(e.target.value)} />
                   <button onClick={() => { if (!newPrice) { alert('يرجى تحديد السعر النهائي'); return; } handleUpdate(r, { estimatedCost: parseFloat(newPrice), status: RequestStatus.COMPLETED }); }} className="w-full bg-kafaa-green text-white py-5 rounded-3xl font-black text-sm shadow-xl active:scale-95 transition-all">إنهاء المهمة وطلب التحصيل 🏁</button>
                </div>
              )}

              {r.status === RequestStatus.COMPLETED && r.paymentStatus !== PaymentStatus.PAID && (
                <div className="bg-blue-600 p-6 rounded-3xl text-white shadow-xl space-y-4">
                   <p className="text-xs font-black text-center animate-pulse">🛎️ بانتظار استلام {r.estimatedCost} ر.س</p>
                   <button onClick={() => onUpdatePayment?.(r.id, PaymentStatus.PAID, 'CASH')} className="w-full bg-white text-blue-600 py-4 rounded-2xl font-black text-xs shadow-lg">تأكيد الاستلام النقدي وتفعيل الضمان ✅</button>
                </div>
              )}
            </div>
          </div>
        ))}

        {activeTab === 'history' && requests.filter(r => r.paymentStatus === PaymentStatus.PAID && r.technicianName === user?.name).length === 0 && (
          <div className="text-center py-20 opacity-30 font-black">لا توجد سجلات منتهية حالياً</div>
        )}
        
        {activeTab === 'history' && requests.filter(r => r.paymentStatus === PaymentStatus.PAID && r.technicianName === user?.name).map(r => (
           <div key={r.id} className="soft-card bg-white dark:bg-slate-800 p-5 border-r-4 border-kafaa-green shadow-sm">
              <div className="flex justify-between items-center">
                <h4 className="font-black text-sm">{r.serviceType}</h4>
                <span className="text-kafaa-green font-black">{r.estimatedCost} ر.س</span>
              </div>
              <p className="text-[10px] text-slate-400 font-bold mt-1">المستفيد: {r.customerName}</p>
              <div className="mt-3 pt-3 border-t border-slate-50 dark:border-slate-700 flex justify-between items-center text-[9px] font-black uppercase text-slate-400">
                 <span>{r.date}</span>
                 <span className="text-blue-500">تم تفعيل الضمان 🛡️</span>
              </div>
           </div>
        ))}

        {activeTasks.length === 0 && activeTab === 'active' && (
          <div className="text-center py-32 bg-white dark:bg-slate-900 rounded-[3rem] border-4 border-dashed border-slate-50 dark:border-slate-800 opacity-50">
             <div className="text-5xl mb-4">✨</div>
             <p className="font-black text-slate-300">لا توجد مهام حالياً</p>
          </div>
        )}
      </div>

      {incompleteForm && (
        <div className="fixed inset-0 bg-kafaa-dark/80 backdrop-blur-md z-[110] flex items-center justify-center p-6">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-[3rem] p-8 space-y-4 shadow-2xl">
            <h3 className="font-black text-lg text-kafaa-dark dark:text-white text-center">سبب الاعتذار ⚠️</h3>
            <textarea className="w-full p-5 bg-slate-50 dark:bg-slate-800 dark:text-white rounded-2xl h-32 font-bold text-xs outline-none shadow-inner" placeholder="اشرح السبب للإدارة..." value={incompleteForm.reason} onChange={(e) => setIncompleteForm({...incompleteForm, reason: e.target.value})} />
            <div className="flex gap-2">
              <button onClick={() => { const req = requests.find(r => r.id === incompleteForm.id); if (req) handleUpdate(req, { status: RequestStatus.INCOMPLETE, incompleteReason: incompleteForm.reason }); setIncompleteForm(null); }} className="flex-1 bg-rose-500 text-white py-4 rounded-2xl font-black text-xs shadow-lg">تأكيد</button>
              <button onClick={() => setIncompleteForm(null)} className="flex-1 bg-slate-100 dark:bg-slate-800 py-4 rounded-2xl font-black text-xs dark:text-slate-400">إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TechnicianDashboard;
