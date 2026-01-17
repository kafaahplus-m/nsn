
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { UserRole, UserProfile, MaintenanceRequest, RequestStatus, PaymentStatus } from './types';
import { cloudDB } from './lib/db';
import Login from './components/Login';
import Onboarding from './components/Onboarding';
import CustomerDashboard from './components/CustomerDashboard';
import TechnicianDashboard from './components/TechnicianDashboard';
import AdminDashboard from './components/AdminDashboard';
import SupervisorDashboard from './components/SupervisorDashboard';

const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [isCloudSynced, setIsCloudSynced] = useState(true);

  // تحديث البيانات من السحابة
  const loadCloudData = useCallback(async () => {
    const data = await cloudDB.getAllData();
    setRequests(data.requests || []);
    
    // تحديث ملف المستخدم إذا كان مسجلاً
    const active = localStorage.getItem('kafaa_active_user');
    if (active) {
      const parsed = JSON.parse(active);
      const cloudUser = (data.customers || []).find((c: any) => c.phoneOrCode === parsed.phoneOrCode) || 
                        (data.technicians || []).find((t: any) => t.phoneOrCode === parsed.phoneOrCode);
      if (cloudUser) setUser(cloudUser);
      else setUser(parsed);
    }
  }, []);

  useEffect(() => {
    loadCloudData();

    // الاشتراك في التحديثات اللحظية (Real-time Subscription)
    // هذا الجزء هو المسؤول عن جعل التطبيق "حياً"
    const unsubscribe = cloudDB.subscribe((payload) => {
      if (payload.key === 'requests') {
        setRequests(payload.value);
      }
      setIsCloudSynced(true);
      // إخفاء مؤشر المزامنة بعد ثانية
      setTimeout(() => setIsCloudSynced(false), 2000);
    });

    return () => unsubscribe();
  }, [loadCloudData]);

  // الدوال المحدثة للمزامنة السحابية
  const addRequest = async (newReq: MaintenanceRequest) => {
    const current = await cloudDB.getAllData();
    const updated = [newReq, ...(current.requests || [])];
    await cloudDB.sync('requests', updated);
  };

  const updateRequest = async (updatedReq: MaintenanceRequest) => {
    const current = await cloudDB.getAllData();
    const updated = (current.requests || []).map((r: any) => r.id === updatedReq.id ? updatedReq : r);
    await cloudDB.sync('requests', updated);
  };

  const handleLoginSuccess = async (id: string) => {
    const cleanId = id.trim().toLowerCase();
    const role = cleanId === 'admin1234' ? UserRole.ADMIN : cleanId.startsWith('tec') ? UserRole.TECHNICIAN : UserRole.CUSTOMER;
    
    const data = await cloudDB.getAllData();
    let profile: UserProfile | null = null;

    if (role === UserRole.CUSTOMER) {
      profile = (data.customers || []).find((c: any) => c.phoneOrCode === id);
    } else if (role === UserRole.TECHNICIAN) {
      profile = (data.technicians || []).find((t: any) => t.phoneOrCode === id);
    }

    if (profile) {
      setUser(profile);
      localStorage.setItem('kafaa_active_user', JSON.stringify(profile));
    } else {
      if (role === UserRole.CUSTOMER) {
        setUser({ id, role, name: '', phoneOrCode: id });
        setNeedsOnboarding(true);
      } else {
        const u = { id, role, name: role === UserRole.ADMIN ? 'المدير' : 'فني معتمد', phoneOrCode: id };
        setUser(u);
        localStorage.setItem('kafaa_active_user', JSON.stringify(u));
      }
    }
  };

  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const handleOnboardingComplete = async (name: string, location: any) => {
    if (!user) return;
    const fullProfile = { ...user, name, location };
    const data = await cloudDB.getAllData();
    const updatedCustomers = [...(data.customers || []), fullProfile];
    await cloudDB.sync('customers', updatedCustomers);
    setUser(fullProfile);
    localStorage.setItem('kafaa_active_user', JSON.stringify(fullProfile));
    setNeedsOnboarding(false);
  };

  if (!user) return <Login onLogin={handleLoginSuccess} />;
  if (needsOnboarding) return <Onboarding onComplete={handleOnboardingComplete} />;

  return (
    <div className="min-h-screen bg-kafaa-light dark:bg-slate-950 transition-colors">
      <header className="bg-white/90 dark:bg-slate-900/90 sticky top-0 z-[100] px-6 py-4 flex justify-between items-center border-b border-kafaa-green/10 backdrop-blur-md">
        <div className="flex items-center gap-2">
           <div className="w-9 h-9 kafaa-gradient rounded-xl flex items-center justify-center text-white shadow-lg">⚡</div>
           <div className="flex flex-col">
              <span className="text-md font-black text-kafaa-dark dark:text-white leading-none">كفاءة بلس</span>
              <span className="text-[7px] text-kafaa-green font-bold uppercase tracking-widest mt-1">Cloud Synchronized</span>
           </div>
        </div>
        <div className="flex items-center gap-3">
           <button onClick={() => { localStorage.removeItem('kafaa_active_user'); setUser(null); }} className="text-[10px] font-black text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg">خروج</button>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4">
        {user.role === UserRole.CUSTOMER && <CustomerDashboard requests={requests} onAddRequest={addRequest} onPay={(id, s, m) => updateRequest({...requests.find(r=>r.id===id)!, paymentStatus: s, paymentMethod: m})} onUpdateRequest={updateRequest} />}
        {user.role === UserRole.TECHNICIAN && <TechnicianDashboard requests={requests} onUpdateStatus={(id, s) => updateRequest({...requests.find(r=>r.id===id)!, status: s})} onUpdateRequest={updateRequest} onUpdatePayment={(id, s, m) => updateRequest({...requests.find(r=>r.id===id)!, paymentStatus: s, paymentMethod: m})} />}
        {user.role === UserRole.ADMIN && <AdminDashboard requests={requests} onUpdateRequest={updateRequest} onAddRequest={addRequest} />}
        {user.role === UserRole.SUPERVISOR && <SupervisorDashboard requests={requests} onUpdateStatus={(id, s) => updateRequest({...requests.find(r=>r.id===id)!, status: s})} onUpdateRequest={updateRequest} />}
      </main>

      {/* مؤشر السحابة اللحظي */}
      {isCloudSynced && (
        <div className="fixed bottom-6 right-6 z-[200] animate-in slide-in-from-bottom-2">
          <div className="bg-kafaa-dark text-white text-[9px] font-black px-4 py-2 rounded-full shadow-2xl flex items-center gap-2 border border-white/10">
            <span className="w-1.5 h-1.5 bg-kafaa-green rounded-full animate-ping"></span>
            Cloud Sync Active
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
