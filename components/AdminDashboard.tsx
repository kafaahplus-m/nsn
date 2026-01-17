
import React, { useState, useEffect } from 'react';
import { MaintenanceRequest, RequestStatus, PaymentStatus, UserProfile, UserRole } from '../types';

interface Props {
  requests: MaintenanceRequest[];
  onUpdateRequest: (req: MaintenanceRequest) => void;
  onAddRequest: (req: MaintenanceRequest) => void;
}

interface ServiceItem { id: string; title: string; icon: string; color: string; active: boolean; }

interface ExtendedUserProfile extends UserProfile {
  isActive?: boolean;
  joinedDate?: string;
  specialty?: string;
  phone?: string;
  city?: string;
}

const SERVICE_ICONS = ['💧', '💡', '❄️', '🎨', '🪵', '🧹', '🛠️', '🏗️', '🧼', '🔌', '🪚', '🧱', '🔑', '🚪', '🪟', '🧺', '🪴', '🚿', '🚽', '🪛', '🏎️', '⛽', '📦', '🪜', '🧯'];
const SAUDI_CITIES = ['الرياض', 'جدة', 'مكة المكرمة', 'المدينة المنورة', 'الدمام', 'الخبر', 'أبها', 'تبوك', 'حائل', 'القصيم', 'جازان', 'نجران'];

const AdminDashboard: React.FC<Props> = ({ requests }) => {
  const [activeTab, setActiveTab] = useState<'stats' | 'services' | 'technicians' | 'customers' | 'history' | 'warranties'>('stats');
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [technicians, setTechnicians] = useState<ExtendedUserProfile[]>([]);
  const [customers, setCustomers] = useState<ExtendedUserProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals States
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [serviceEditMode, setServiceEditMode] = useState<'add' | 'edit'>('add');
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  
  const [showAddTech, setShowAddTech] = useState(false);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<{id: string, type: 'tech' | 'service' | 'customer' | 'request'} | null>(null);

  // Form States
  const [serviceForm, setServiceForm] = useState({ title: '', icon: '🛠️' });
  const [newTech, setNewTech] = useState({ name: '', phoneOrCode: '', phone: '', city: 'الرياض', specialty: '' });
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', city: 'الرياض' });

  useEffect(() => {
    const savedServices = localStorage.getItem('kafaa_services');
    let currentServices: ServiceItem[] = [];
    if (savedServices) {
      currentServices = JSON.parse(savedServices);
    } else {
      currentServices = [
        { id: '1', title: 'سباكة', icon: '💧', color: 'blue', active: true },
        { id: '2', title: 'كهرباء', icon: '💡', color: 'yellow', active: true },
        { id: '3', title: 'تكييف', icon: '❄️', color: 'cyan', active: true }
      ];
      localStorage.setItem('kafaa_services', JSON.stringify(currentServices));
    }
    setServices(currentServices);
    
    const savedTechs = localStorage.getItem('kafaa_technicians');
    if (savedTechs) setTechnicians(JSON.parse(savedTechs));

    const savedCustomers = localStorage.getItem('kafaa_customers');
    if (savedCustomers) setCustomers(JSON.parse(savedCustomers));
  }, []);

  const saveToLocal = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  const handleSaveService = () => {
    if (!serviceForm.title.trim()) return;
    let updated: ServiceItem[];
    if (serviceEditMode === 'edit' && editingServiceId) {
      updated = services.map(s => s.id === editingServiceId ? { ...s, title: serviceForm.title, icon: serviceForm.icon } : s);
    } else {
      updated = [...services, { id: `ser-${Date.now()}`, title: serviceForm.title, icon: serviceForm.icon, color: 'kafaa-green', active: true }];
    }
    setServices(updated);
    saveToLocal('kafaa_services', updated);
    setIsServiceModalOpen(false);
  };

  const handleAddTech = () => {
    if (!newTech.name || !newTech.phone) return;
    const tech: ExtendedUserProfile = {
      id: `tech-${Date.now()}`,
      role: UserRole.TECHNICIAN,
      name: newTech.name,
      phoneOrCode: newTech.phoneOrCode || newTech.phone,
      phone: newTech.phone,
      city: newTech.city,
      specialty: newTech.specialty || (services[0]?.title || 'عام'),
      isActive: true,
      joinedDate: new Date().toLocaleDateString('ar-SA')
    };
    const updated = [tech, ...technicians];
    setTechnicians(updated);
    saveToLocal('kafaa_technicians', updated);
    setShowAddTech(false);
  };

  const handleAddCustomer = () => {
    if (!newCustomer.name || !newCustomer.phone) return;
    const customer: ExtendedUserProfile = {
      id: `cust-${Date.now()}`,
      role: UserRole.CUSTOMER,
      name: newCustomer.name,
      phoneOrCode: newCustomer.phone,
      city: newCustomer.city,
      isActive: true,
      joinedDate: new Date().toLocaleDateString('ar-SA')
    };
    const updated = [customer, ...customers];
    setCustomers(updated);
    saveToLocal('kafaa_customers', updated);
    setShowAddCustomer(false);
  };

  return (
    <div className="space-y-6 text-right pb-32 max-w-4xl mx-auto animate-in fade-in duration-500">
      {/* Header */}
      <div className="kafaa-gradient p-8 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
        <h4 className="text-xl font-black mb-1">لوحة الإدارة المركزية</h4>
        <p className="text-[10px] opacity-80 font-bold tracking-widest uppercase">كفاءة بلس - الرقابة الشاملة والضمانات</p>
      </div>

      {/* Tabs - Scrollable for mobile */}
      <div className="flex bg-white dark:bg-slate-800 p-1.5 rounded-3xl shadow-xl overflow-x-auto no-scrollbar gap-2 border border-slate-100 dark:border-slate-700 sticky top-20 z-40 backdrop-blur-md bg-white/90">
        {[
          { id: 'stats', label: '📊 الإحصائيات' },
          { id: 'services', label: '🛠️ الخدمات' },
          { id: 'technicians', label: '👷 الفنيين' },
          { id: 'customers', label: '👥 العملاء' },
          { id: 'history', label: '📜 السجلات' },
          { id: 'warranties', label: '🛡️ الضمانات' }
        ].map(t => (
          <button 
            key={t.id} 
            onClick={() => setActiveTab(t.id as any)} 
            className={`flex-none py-3 px-6 rounded-2xl text-[11px] font-black transition-all ${activeTab === t.id ? 'bg-kafaa-dark text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB: STATS */}
      {activeTab === 'stats' && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 animate-in zoom-in-95">
          <div className="soft-card bg-blue-50 p-6 text-center">
            <p className="text-[9px] font-black text-slate-500 uppercase">إجمالي الطلبات</p>
            <h3 className="text-2xl font-black text-blue-600">{requests.length}</h3>
          </div>
          <div className="soft-card bg-green-50 p-6 text-center">
            <p className="text-[9px] font-black text-slate-500 uppercase">ضمانات نشطة</p>
            <h3 className="text-2xl font-black text-kafaa-green">{requests.filter(r => r.paymentStatus === PaymentStatus.PAID).length}</h3>
          </div>
          <div className="soft-card bg-amber-50 p-6 text-center">
            <p className="text-[9px] font-black text-slate-500 uppercase">الفنيين المسجلين</p>
            <h3 className="text-2xl font-black text-amber-600">{technicians.length}</h3>
          </div>
        </div>
      )}

      {/* TAB: HISTORY (المهام السابقة) */}
      {activeTab === 'history' && (
        <div className="space-y-4 animate-in slide-in-from-bottom-4">
          <h3 className="font-black text-kafaa-dark mr-2">أرشيف العمليات المنفذة</h3>
          <div className="grid gap-4">
            {requests.filter(r => r.status === RequestStatus.COMPLETED || r.status === RequestStatus.CANCELLED).length > 0 ? (
              requests.filter(r => r.status === RequestStatus.COMPLETED || r.status === RequestStatus.CANCELLED).map(r => (
                <div key={r.id} className="soft-card bg-white p-6 border-r-4 border-slate-300 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                       <span className="text-[10px] font-black bg-slate-100 px-2 py-0.5 rounded uppercase">#{r.id}</span>
                       <h5 className="font-black text-sm">{r.serviceType}</h5>
                    </div>
                    <p className="text-[10px] font-bold text-slate-500">الفني: {r.technicianName || 'غير محدد'} | العميل: {r.customerName}</p>
                    <p className="text-[9px] text-slate-400">{r.date}</p>
                  </div>
                  <div className="text-left">
                    <p className="font-black text-kafaa-dark mb-1">{r.estimatedCost} ر.س</p>
                    <span className={`text-[8px] font-black px-2 py-1 rounded-full ${r.status === RequestStatus.COMPLETED ? 'bg-green-50 text-kafaa-green' : 'bg-rose-50 text-rose-500'}`}>
                      {r.status === RequestStatus.COMPLETED ? 'مكتمل' : 'ملغي'}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-20 bg-white rounded-[2rem] opacity-40 font-black">لا توجد سجلات سابقة</div>
            )}
          </div>
        </div>
      )}

      {/* TAB: WARRANTIES (الضمانات) */}
      {activeTab === 'warranties' && (
        <div className="space-y-4 animate-in slide-in-from-bottom-4">
          <h3 className="font-black text-kafaa-dark mr-2">مراقبة الضمانات النشطة 🛡️</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {requests.filter(r => r.paymentStatus === PaymentStatus.PAID).length > 0 ? (
              requests.filter(r => r.paymentStatus === PaymentStatus.PAID).map(r => (
                <div key={r.id} className="soft-card bg-white p-6 border-r-4 border-amber-400 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-16 h-16 bg-amber-500/5 -ml-8 -mt-8 rounded-full"></div>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h5 className="font-black text-sm">{r.serviceType}</h5>
                      <p className="text-[10px] font-bold text-slate-400">العميل: {r.customerName}</p>
                    </div>
                    <span className="bg-amber-50 text-amber-600 px-2 py-1 rounded-lg text-[8px] font-black">ضمان ساري ✅</span>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t border-slate-50">
                    <div>
                      <p className="text-[8px] font-black text-slate-300 uppercase">تاريخ الانتهاء</p>
                      <p className="text-[10px] font-black text-rose-500">{r.warrantyExpiryDate || 'قريباً'}</p>
                    </div>
                    <button className="bg-slate-50 text-slate-400 p-2 rounded-lg text-[10px]">👁️</button>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-20 bg-white rounded-[2rem] opacity-40 font-black">لا توجد ضمانات نشطة حالياً</div>
            )}
          </div>
        </div>
      )}

      {/* Standard Tabs Logic (Services, Techs, Customers) - Stays same but within the new UI structure */}
      {activeTab === 'services' && (
        <div className="space-y-4 animate-in slide-in-from-bottom-4">
          <div className="flex justify-between items-center px-2">
            <h3 className="font-black text-kafaa-dark">إدارة الخدمات</h3>
            <button onClick={() => { setServiceEditMode('add'); setIsServiceModalOpen(true); }} className="bg-kafaa-green text-white px-4 py-2 rounded-xl text-[10px] font-black shadow-lg">+ إضافة خدمة</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map(s => (
              <div key={s.id} className={`soft-card bg-white p-6 border-t-8 ${s.active ? 'border-kafaa-green' : 'border-slate-200 opacity-60'}`}>
                <div className="flex justify-between items-start mb-4">
                  <div className="text-4xl">{s.icon}</div>
                </div>
                <h5 className="font-black text-sm mb-4">{s.title}</h5>
                <div className="grid grid-cols-2 gap-2 border-t pt-4">
                  <button onClick={() => { setServiceForm({title: s.title, icon: s.icon}); setEditingServiceId(s.id); setServiceEditMode('edit'); setIsServiceModalOpen(true); }} className="py-2 bg-blue-50 text-blue-600 rounded-xl text-[9px] font-black">تعديل</button>
                  <button onClick={() => setConfirmDeleteId({id: s.id, type: 'service'})} className="py-2 bg-rose-50 text-rose-500 rounded-xl text-[9px] font-black">حذف</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'technicians' && (
        <div className="space-y-4 animate-in slide-in-from-bottom-4">
          <div className="flex justify-between items-center px-2">
            <h3 className="font-black text-kafaa-dark">إدارة الفنيين</h3>
            <button onClick={() => setShowAddTech(true)} className="bg-amber-500 text-white px-4 py-2 rounded-xl text-[10px] font-black shadow-lg">+ إضافة فني</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {technicians.map(t => (
              <div key={t.id} className="soft-card bg-white p-6 border-r-4 border-amber-400 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-2xl">👷</div>
                  <div>
                    <h5 className="font-black text-sm">{t.name}</h5>
                    <p className="text-[10px] font-bold text-slate-400">{t.specialty} | {t.city}</p>
                  </div>
                </div>
                <button onClick={() => setConfirmDeleteId({id: t.id, type: 'tech'})} className="p-2 text-rose-500">🗑️</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'customers' && (
        <div className="space-y-4 animate-in slide-in-from-bottom-4">
          <div className="flex justify-between items-center px-2">
            <h3 className="font-black text-kafaa-dark">إدارة العملاء</h3>
            <button onClick={() => setShowAddCustomer(true)} className="bg-kafaa-green text-white px-4 py-2 rounded-xl text-[10px] font-black shadow-lg">+ إضافة عميل</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {customers.map(c => (
              <div key={c.id} className="soft-card bg-white p-6 border-r-4 border-kafaa-green flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-2xl">👤</div>
                  <div>
                    <h5 className="font-black text-sm">{c.name}</h5>
                    <p className="text-[10px] font-bold text-slate-400">{c.phoneOrCode} | {c.city}</p>
                  </div>
                </div>
                <button onClick={() => setConfirmDeleteId({id: c.id, type: 'customer'})} className="p-2 text-rose-500">🗑️</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODALS */}
      {isServiceModalOpen && (
        <div className="fixed inset-0 bg-kafaa-dark/80 backdrop-blur-md z-[300] flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 space-y-6 shadow-2xl animate-in zoom-in-95">
            <h3 className="font-black text-lg text-center">{serviceEditMode === 'add' ? 'إضافة خدمة جديدة' : 'تحديث الخدمة'}</h3>
            <input type="text" placeholder="اسم الخدمة" className="w-full p-4 bg-slate-50 rounded-2xl font-bold text-xs outline-none" value={serviceForm.title} onChange={e => setServiceForm({...serviceForm, title: e.target.value})} />
            <div className="grid grid-cols-5 gap-2 p-3 bg-slate-50 rounded-2xl max-h-40 overflow-y-auto no-scrollbar">
              {SERVICE_ICONS.map(icon => (
                <button key={icon} onClick={() => setServiceForm({...serviceForm, icon})} className={`aspect-square flex items-center justify-center text-2xl rounded-xl transition-all ${serviceForm.icon === icon ? 'bg-kafaa-green text-white scale-110 shadow-lg' : 'opacity-40'}`}>{icon}</button>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={handleSaveService} className="flex-1 bg-kafaa-green text-white py-4 rounded-2xl font-black text-xs shadow-xl">حفظ</button>
              <button onClick={() => setIsServiceModalOpen(false)} className="flex-1 bg-slate-100 py-4 rounded-2xl font-black text-xs">إلغاء</button>
            </div>
          </div>
        </div>
      )}

      {showAddTech && (
        <div className="fixed inset-0 bg-kafaa-dark/80 backdrop-blur-md z-[300] flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 space-y-4 shadow-2xl animate-in zoom-in-95">
            <h3 className="font-black text-lg text-center">إضافة فني جديد 👷</h3>
            <div className="space-y-4 pt-2">
              <input type="text" placeholder="الاسم الكامل" className="w-full p-4 bg-slate-50 rounded-2xl font-bold text-xs outline-none" value={newTech.name} onChange={e => setNewTech({...newTech, name: e.target.value})} />
              <input type="tel" inputMode="numeric" placeholder="رقم الجوال" className="w-full p-4 bg-slate-50 rounded-2xl font-bold text-xs outline-none" value={newTech.phone} onChange={e => setNewTech({...newTech, phone: e.target.value})} />
              <div className="grid grid-cols-2 gap-3">
                <select className="w-full p-4 bg-slate-50 rounded-2xl font-bold text-xs outline-none" value={newTech.city} onChange={e => setNewTech({...newTech, city: e.target.value})}>
                  {SAUDI_CITIES.map(city => <option key={city} value={city}>{city}</option>)}
                </select>
                <input type="text" placeholder="كود الدخول" className="w-full p-4 bg-slate-50 rounded-2xl font-bold text-xs outline-none" value={newTech.phoneOrCode} onChange={e => setNewTech({...newTech, phoneOrCode: e.target.value})} />
              </div>
              <select className="w-full p-4 bg-slate-50 rounded-2xl font-bold text-xs outline-none" value={newTech.specialty} onChange={e => setNewTech({...newTech, specialty: e.target.value})}>
                {services.map(s => <option key={s.id} value={s.title}>{s.title}</option>)}
              </select>
            </div>
            <div className="flex gap-2 pt-2">
              <button onClick={handleAddTech} className="flex-1 bg-amber-500 text-white py-4 rounded-2xl font-black text-xs shadow-lg">إضافة</button>
              <button onClick={() => setShowAddTech(false)} className="flex-1 bg-slate-100 py-4 rounded-2xl font-black text-xs">إلغاء</button>
            </div>
          </div>
        </div>
      )}

      {showAddCustomer && (
        <div className="fixed inset-0 bg-kafaa-dark/80 backdrop-blur-md z-[300] flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 space-y-4 shadow-2xl animate-in zoom-in-95">
            <h3 className="font-black text-lg text-center">إضافة عميل جديد 👤</h3>
            <div className="space-y-4 pt-2">
              <input type="text" placeholder="اسم العميل" className="w-full p-4 bg-slate-50 rounded-2xl font-bold text-xs outline-none" value={newCustomer.name} onChange={e => setNewCustomer({...newCustomer, name: e.target.value})} />
              <input type="tel" inputMode="numeric" placeholder="رقم الجوال" className="w-full p-4 bg-slate-50 rounded-2xl font-bold text-xs outline-none" value={newCustomer.phone} onChange={e => setNewCustomer({...newCustomer, phone: e.target.value})} />
              <select className="w-full p-4 bg-slate-50 rounded-2xl font-bold text-xs outline-none" value={newCustomer.city} onChange={e => setNewCustomer({...newCustomer, city: e.target.value})}>
                {SAUDI_CITIES.map(city => <option key={city} value={city}>{city}</option>)}
              </select>
            </div>
            <div className="flex gap-2 pt-2">
              <button onClick={handleAddCustomer} className="flex-1 bg-kafaa-green text-white py-4 rounded-2xl font-black text-xs shadow-lg">حفظ</button>
              <button onClick={() => setShowAddCustomer(false)} className="flex-1 bg-slate-100 py-4 rounded-2xl font-black text-xs">إلغاء</button>
            </div>
          </div>
        </div>
      )}

      {confirmDeleteId && (
        <div className="fixed inset-0 bg-kafaa-dark/95 backdrop-blur-md z-[400] flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-xs rounded-[2.5rem] p-8 text-center space-y-6 shadow-2xl animate-in zoom-in-95">
            <h3 className="font-black text-lg">تأكيد الحذف ⚠️</h3>
            <p className="text-xs text-slate-400 font-bold">هل أنت متأكد من الحذف؟</p>
            <div className="flex flex-col gap-2">
              <button onClick={() => {
                if (confirmDeleteId.type === 'service') {
                   const updated = services.filter(s => s.id !== confirmDeleteId.id);
                   setServices(updated); saveToLocal('kafaa_services', updated);
                } else if (confirmDeleteId.type === 'tech') {
                   const updated = technicians.filter(t => t.id !== confirmDeleteId.id);
                   setTechnicians(updated); saveToLocal('kafaa_technicians', updated);
                } else if (confirmDeleteId.type === 'customer') {
                   const updated = customers.filter(c => c.id !== confirmDeleteId.id);
                   setCustomers(updated); saveToLocal('kafaa_customers', updated);
                }
                setConfirmDeleteId(null);
              }} className="w-full bg-rose-500 text-white py-4 rounded-2xl font-black text-xs">نعم، احذف</button>
              <button onClick={() => setConfirmDeleteId(null)} className="w-full bg-slate-100 py-4 rounded-2xl font-black text-xs">تراجع</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
