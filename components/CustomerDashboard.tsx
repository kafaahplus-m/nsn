
import React, { useState, useEffect } from 'react';
import { MaintenanceRequest, RequestStatus, PaymentStatus, UserProfile } from '../types';
import { estimateMaintenanceCost } from '../geminiService';

interface Props {
  requests: MaintenanceRequest[];
  onAddRequest: (req: MaintenanceRequest) => void;
  onPay: (id: string, status: PaymentStatus, method?: string) => void;
  onUpdateRequest?: (req: MaintenanceRequest) => void;
  onDeleteRequest?: (id: string) => void;
}

const CustomerDashboard: React.FC<Props> = ({ requests, onAddRequest, onPay, onUpdateRequest }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [tab, setTab] = useState<'home' | 'current' | 'history'>('home');
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [desc, setDesc] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');
  const [currentLocation, setCurrentLocation] = useState<{ lat: number, lng: number, address: string } | null>(null);
  const [media, setMedia] = useState<{ url: string, type: 'image' | 'video' } | null>(null);
  const [estimation, setEstimation] = useState<number | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showWarranty, setShowWarranty] = useState<MaintenanceRequest | null>(null);
  const [showMapSelector, setShowMapSelector] = useState(false);
  const [trackingRequest, setTrackingRequest] = useState<MaintenanceRequest | null>(null);
  const [paymentModal, setPaymentModal] = useState<MaintenanceRequest | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('kafaa_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      if (parsedUser.location && parsedUser.location.address) {
        setCurrentLocation(parsedUser.location);
      } else {
        setCurrentLocation({ lat: 24.7136, lng: 46.6753, address: parsedUser.location?.address || 'الرياض' });
      }
    }
  }, []);

  const myRequests = requests.filter(r => r.customerPhone === user?.phoneOrCode);

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const type = file.type.startsWith('video') ? 'video' : 'image';
      setMedia({ url: URL.createObjectURL(file), type });
    }
  };

  const handleAIPrice = async () => {
    if (!selectedService || !desc) {
      alert('يرجى اختيار الخدمة ووصف المشكلة أولاً');
      return;
    }
    setLoadingAI(true);
    try {
      const price = await estimateMaintenanceCost(selectedService, desc);
      setEstimation(price);
    } catch (err) {
      setEstimation(150);
    } finally {
      setLoadingAI(false);
    }
  };

  const handleSubmitRequest = () => {
    if (!selectedService || !desc.trim() || !appointmentDate || !appointmentTime) {
      alert('يرجى إكمال جميع البيانات'); return;
    }
    setIsSubmitting(true);
    try {
      const newReq: MaintenanceRequest = {
        id: `REQ-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
        serviceType: selectedService,
        description: desc.trim(),
        location: currentLocation || { lat: 24.7136, lng: 46.6753, address: user?.location?.address || 'غير محدد' },
        mediaUrl: media?.url,
        mediaType: media?.type,
        estimatedCost: estimation || 150,
        partsRequested: false,
        status: RequestStatus.PENDING,
        paymentStatus: PaymentStatus.UNPAID,
        date: new Date().toLocaleDateString('ar-SA'),
        appointmentTime: `${appointmentDate} ${appointmentTime}`,
        customerName: user?.name || 'عميل كفاءة',
        customerPhone: user?.phoneOrCode,
        phoneOrCode: user?.phoneOrCode,
      };
      onAddRequest(newReq);
      setSelectedService(null);
      setDesc('');
      setMedia(null);
      setEstimation(null);
      setAppointmentDate('');
      setAppointmentTime('');
      setTab('current');
    } catch (error) {
      alert('حدث خطأ، يرجى المحاولة مرة أخرى.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const processPayment = (req: MaintenanceRequest, method: string) => {
    onPay(req.id, PaymentStatus.CASH_PENDING, method);
    setPaymentModal(null);
  };

  const getStatusLabel = (status: RequestStatus) => {
    switch (status) {
      case RequestStatus.PENDING: return 'بانتظار الفني';
      case RequestStatus.ACCEPTED: return 'تم قبول الطلب';
      case RequestStatus.IN_PROGRESS: return 'الفني يعمل الآن';
      case RequestStatus.COMPLETED: return 'تم الإنجاز';
      case RequestStatus.CANCELLED: return 'ملغي';
      default: return 'تحت المعالجة';
    }
  };

  return (
    <div className="pb-28 text-right animate-in fade-in duration-500">
      <div className="flex bg-white/80 dark:bg-slate-800/80 p-1.5 rounded-2xl soft-card mb-6 shadow-sm backdrop-blur-md border border-slate-100 dark:border-slate-700">
        {(['home', 'current', 'history'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`flex-1 py-3 rounded-xl text-[11px] font-black transition-all ${tab === t ? 'bg-kafaa-green text-white shadow-md scale-[1.02]' : 'text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'}`}>
            {t === 'home' ? 'طلب جديد' : t === 'current' ? 'طلباتي' : 'السجل والضمان'}
          </button>
        ))}
      </div>

      {tab === 'home' && selectedService && (
        <div className="space-y-4 animate-in slide-in-from-bottom-6 bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] shadow-xl border-t-4 border-kafaa-green">
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-2">
                <span className="w-10 h-10 bg-kafaa-green/10 rounded-xl flex items-center justify-center text-xl">🛠️</span>
                <h3 className="text-xl font-black text-kafaa-dark dark:text-white">{selectedService}</h3>
              </div>
              <button onClick={() => setSelectedService(null)} className="text-slate-400 hover:text-rose-500 text-[10px] font-black bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-full transition-colors">تغيير</button>
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 mr-1 uppercase">موقع الصيانة</label>
              <div onClick={() => setShowMapSelector(true)} className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 cursor-pointer hover:border-kafaa-green transition-all flex items-center gap-3">
                <div className="w-8 h-8 bg-white dark:bg-slate-700 rounded-lg flex items-center justify-center shadow-sm">📍</div>
                <div className="flex-1 overflow-hidden text-right">
                   <p className="text-[10px] font-black text-kafaa-green mb-0.5">تحديد الموقع على الخريطة</p>
                   <p className="text-[11px] text-slate-500 font-bold truncate">{currentLocation?.address || 'جاري التحديد...'}</p>
                </div>
              </div>
            </div>

            <textarea className="w-full p-4 bg-slate-50 dark:bg-slate-800 dark:text-white rounded-2xl h-28 font-bold text-xs border border-transparent focus:border-kafaa-green/30 outline-none transition-all resize-none shadow-inner" placeholder="ما الذي يحتاج للإصلاح؟" value={desc} onChange={(e) => setDesc(e.target.value)} />

            <div className="grid grid-cols-2 gap-3">
              <input type="date" className="w-full p-4 bg-slate-50 dark:bg-slate-800 dark:text-white rounded-2xl font-bold text-xs" value={appointmentDate} onChange={(e) => setAppointmentDate(e.target.value)} />
              <input type="time" className="w-full p-4 bg-slate-50 dark:bg-slate-800 dark:text-white rounded-2xl font-bold text-xs" value={appointmentTime} onChange={(e) => setAppointmentTime(e.target.value)} />
            </div>

            <button onClick={handleSubmitRequest} disabled={isSubmitting} className="w-full h-16 kafaa-gradient text-white rounded-[2rem] font-black text-lg shadow-xl shadow-kafaa-green/20 active:scale-95 transition-all">تأكيد طلب الصيانة ⚡</button>
        </div>
      )}

      {(tab === 'current' || tab === 'history') && (
        <div className="space-y-4">
          {myRequests.filter(r => tab === 'current' ? r.paymentStatus !== PaymentStatus.PAID : r.paymentStatus === PaymentStatus.PAID).map(r => (
            <div key={r.id} className="soft-card bg-white dark:bg-slate-800 p-6 border-r-4 border-kafaa-green shadow-md animate-in slide-in-from-right-2">
               <div className="flex justify-between items-start mb-4">
                 <div>
                   <h4 className="font-black text-kafaa-dark dark:text-white text-sm">{r.serviceType}</h4>
                   <p className="text-[10px] text-slate-400 font-bold">رقم الطلب: #{r.id}</p>
                 </div>
                 <span className={`px-3 py-1 rounded-full text-[9px] font-black ${r.status === RequestStatus.COMPLETED ? 'bg-blue-50 text-blue-600' : 'bg-green-50 text-kafaa-green'}`}>
                   {getStatusLabel(r.status)}
                 </span>
               </div>

               {/* إشعار طلب السداد من الفني */}
               {r.status === RequestStatus.COMPLETED && r.paymentStatus === PaymentStatus.UNPAID && (
                 <div className="bg-blue-600/10 border-2 border-blue-600 p-4 rounded-2xl mb-4 animate-pulse">
                    <p className="text-[11px] font-black text-blue-600 text-center">🔔 طلب الفني تحصيل المبلغ الموضح أدناه</p>
                    <button onClick={() => setPaymentModal(r)} className="w-full bg-blue-600 text-white mt-3 py-3 rounded-xl font-black text-[10px] shadow-lg">سداد الآن 💳</button>
                 </div>
               )}

               {/* إشعار بانتظار التأكيد من الفني */}
               {r.paymentStatus === PaymentStatus.CASH_PENDING && (
                 <div className="bg-amber-50 border-2 border-amber-200 p-4 rounded-2xl mb-4 text-center">
                    <p className="text-[10px] font-black text-amber-600">⌛ تم السداد - بانتظار تأكيد الاستلام من الفني</p>
                    <p className="text-[8px] text-slate-400 font-bold mt-1">بمجرد تأكيد الفني سيتم تفعيل الضمان تلقائياً</p>
                 </div>
               )}

               <p className="text-[11px] font-bold text-slate-500 mb-4 line-clamp-2">{r.description}</p>
               
               <div className="flex justify-between items-center pt-4 border-t border-slate-50">
                  <span className="text-sm font-black text-kafaa-dark dark:text-white">{r.estimatedCost} ر.س</span>
                  {r.paymentStatus === PaymentStatus.PAID && (
                    <button onClick={() => setShowWarranty(r)} className="bg-amber-50 text-amber-600 px-3 py-1 rounded-xl text-[9px] font-black">📜 الضمان الرقمي</button>
                  )}
               </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'home' && !selectedService && (
        <div className="space-y-6 animate-in fade-in">
          <div className="px-2">
            <h2 className="text-2xl font-black text-kafaa-dark dark:text-white">أهلاً بك، {user?.name.split(' ')[0] || 'عميلنا'} 👋</h2>
            <p className="text-xs text-slate-400 font-bold mt-1">ما الذي يحتاج لإصلاح اليوم؟</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {['سباكة', 'كهرباء', 'تكييف', 'دهانات', 'نجارة', 'تنظيف'].map((s, i) => (
              <button key={i} onClick={() => setSelectedService(s)} className="soft-card bg-white dark:bg-slate-800 p-7 flex flex-col items-center gap-4 active:scale-95 transition-all group">
                <div className="w-16 h-16 bg-slate-50 dark:bg-slate-700 rounded-2xl flex items-center justify-center text-3xl group-hover:bg-kafaa-green group-hover:text-white transition-all">{['💧','💡','❄️','🎨','🪵','🧹'][i]}</div>
                <span className="font-black text-kafaa-dark dark:text-white text-sm">{s}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* بوابة الدفع (مدى / نقداً) */}
      {paymentModal && (
        <div className="fixed inset-0 bg-kafaa-dark/80 backdrop-blur-md z-[200] flex items-center justify-center p-6">
           <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-[3rem] overflow-hidden shadow-2xl animate-in zoom-in-95">
              <div className="kafaa-gradient p-8 text-center text-white">
                 <h3 className="text-xl font-black">بوابة دفع كفاءة 💳</h3>
                 <p className="text-[10px] font-bold opacity-80 mt-1 uppercase">اختر وسيلة الدفع المناسبة لك</p>
              </div>
              <div className="p-8 space-y-4 text-center">
                 <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl mb-2">
                    <p className="text-[10px] font-black text-slate-400">المبلغ المستحق</p>
                    <p className="text-3xl font-black text-kafaa-dark dark:text-white">{paymentModal.estimatedCost} <span className="text-xs">ر.س</span></p>
                 </div>
                 
                 <button onClick={() => processPayment(paymentModal, 'MADA')} className="w-full flex items-center justify-between p-4 bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl hover:border-kafaa-green transition-all group">
                    <div className="flex items-center gap-3">
                       <span className="text-2xl">🏦</span>
                       <span className="text-xs font-black text-kafaa-dark dark:text-white">بطاقة مدى / ائتمانية</span>
                    </div>
                    <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-[8px] font-black">آمن 🔒</span>
                 </button>

                 <button onClick={() => processPayment(paymentModal, 'CASH')} className="w-full flex items-center justify-between p-4 bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl hover:border-kafaa-green transition-all">
                    <div className="flex items-center gap-3">
                       <span className="text-2xl">💵</span>
                       <span className="text-xs font-black text-kafaa-dark dark:text-white">دفع نقداً للفني</span>
                    </div>
                 </button>

                 <button onClick={() => setPaymentModal(null)} className="text-[10px] font-black text-slate-400 mt-4 uppercase">إلغاء</button>
              </div>
           </div>
        </div>
      )}

      {/* شهادة الضمان الرقمية */}
      {showWarranty && (
        <div className="fixed inset-0 bg-kafaa-dark/80 backdrop-blur-md z-[110] flex items-center justify-center p-6" onClick={() => setShowWarranty(null)}>
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-[3rem] overflow-hidden shadow-2xl animate-in zoom-in-95" onClick={e => e.stopPropagation()}>
            <div className="kafaa-gradient p-10 text-center text-white">
               <h2 className="text-2xl font-black mb-1">شهادة ضمان كفاءة</h2>
               <p className="text-[10px] opacity-80 font-bold uppercase tracking-widest">صيانة موثوقة بمعايير عالمية</p>
            </div>
            <div className="p-8 space-y-6 text-center">
               <p className="text-xl font-black text-kafaa-dark dark:text-white">{showWarranty.serviceType}</p>
               <div className="flex justify-around border-y border-slate-50 dark:border-slate-800 py-6">
                  <div>
                    <p className="text-[9px] font-black text-slate-400">تاريخ التنفيذ</p>
                    <p className="text-xs font-bold dark:text-slate-300">{showWarranty.date}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-rose-400">صالح لغاية</p>
                    <p className="text-xs font-black text-rose-600">{showWarranty.warrantyExpiryDate || 'بعد 3 أشهر'}</p>
                  </div>
               </div>
               
               <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-2xl border border-amber-100 dark:border-amber-900/30">
                  <p className="text-[10px] font-bold text-amber-700 dark:text-amber-400 leading-relaxed">
                    ⚠️ ملاحظة: الضمان يسري على جودة الأعمال المنفذة فقط ولا يشمل قطع الغيار المستهلكة.
                  </p>
               </div>

               <button onClick={() => setShowWarranty(null)} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-xs shadow-lg active:scale-95 transition-transform">إغلاق الشهادة</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;
