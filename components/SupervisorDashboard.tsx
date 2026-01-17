
import React, { useState, useEffect } from 'react';
import { MaintenanceRequest, RequestStatus, UserProfile, UserRole } from '../types';

interface Props {
  requests: MaintenanceRequest[];
  onUpdateStatus: (id: string, status: RequestStatus) => void;
  onUpdateRequest?: (req: MaintenanceRequest) => void;
}

const SupervisorDashboard: React.FC<Props> = ({ requests, onUpdateStatus, onUpdateRequest }) => {
  const [technicians, setTechnicians] = useState<UserProfile[]>([]);
  const pendingRequests = requests.filter(r => r.status === RequestStatus.PENDING);

  useEffect(() => {
    const savedTechs = JSON.parse(localStorage.getItem('kafaa_technicians') || '[]');
    setTechnicians(savedTechs);
  }, []);

  const getCompatibleTechs = (serviceType: string) => {
    // محرك الربط الذكي: يبحث عن الفنيين الذين يحتوي وصف موقعهم/تخصصهم على نوع الخدمة
    return technicians.filter(t => {
      const techInfo = (t.location?.address || '').toLowerCase();
      return techInfo.includes(serviceType.toLowerCase()) || serviceType.toLowerCase().includes(techInfo);
    });
  };

  const handleAssignTask = (request: MaintenanceRequest, tech: UserProfile) => {
    if (onUpdateRequest) {
      onUpdateRequest({
        ...request,
        status: RequestStatus.ACCEPTED,
        technicianName: tech.name
      });
      alert(`🚀 تم توجيه المهمة بنجاح للفني المختص: ${tech.name}`);
    }
  };

  return (
    <div className="space-y-6 text-right animate-in fade-in duration-500 pb-24">
      {/* توجيه كفاءة بلس للمشرفين */}
      <div className="bg-purple-600 p-6 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
        <div className="relative z-10">
          <h2 className="text-2xl font-black mb-1">توجيه من كفاءة بلس</h2>
          <p className="text-[11px] font-bold opacity-90 leading-relaxed">"الدقة في إسناد المهمة للفني المختص توفر 40% من وقت التنفيذ. استخدم التوجيه الذكي لضمان الجودة."</p>
        </div>
      </div>

      <div className="flex justify-between items-center px-2">
        <h3 className="font-black text-lg text-kafaa-dark">الطلبات المعلقة ({pendingRequests.length})</h3>
        <div className="flex gap-1">
          <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span>
          <span className="text-[10px] font-black text-purple-600 uppercase">مراقبة ذكية</span>
        </div>
      </div>
      
      <div className="space-y-5">
        {pendingRequests.map(r => {
          const compatibleTechs = getCompatibleTechs(r.serviceType);
          
          return (
            <div key={r.id} className="soft-card bg-white p-6 border-r-8 border-purple-500 shadow-xl overflow-hidden animate-in slide-in-from-left-4">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-purple-50 text-purple-600 rounded text-[9px] font-black border border-purple-100">{r.serviceType}</span>
                    <h4 className="font-black text-slate-800 text-sm">#{r.id.toUpperCase()}</h4>
                  </div>
                  <p className="text-[10px] text-slate-400 font-bold mt-2 italic">بواسطة: {r.customerName || 'عميل كفاءة'}</p>
                </div>
                <span className="text-kafaa-green font-black text-lg">{r.estimatedCost} <span className="text-[10px]">ر.س</span></span>
              </div>
              
              <p className="text-xs text-slate-500 font-bold leading-relaxed mb-6 bg-slate-50 p-3 rounded-xl border border-slate-100">{r.description}</p>
              
              <div className="space-y-3">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">توجيه ذكي للفنيين المختصين 👇</p>
                
                {compatibleTechs.length > 0 ? (
                  <div className="flex flex-col gap-2">
                    {compatibleTechs.map(tech => (
                      <button
                        key={tech.id}
                        onClick={() => handleAssignTask(r, tech)}
                        className="flex items-center justify-between p-3 bg-white border-2 border-purple-50 hover:border-purple-200 rounded-2xl transition-all active:scale-95 group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-xl group-hover:bg-purple-600 group-hover:text-white transition-colors">👷</div>
                          <div className="text-right">
                            <p className="text-xs font-black text-kafaa-dark">{tech.name}</p>
                            <p className="text-[9px] font-bold text-slate-400">{tech.location?.address.split('|')[0] || 'فني معتمد'}</p>
                          </div>
                        </div>
                        <span className="text-[8px] font-black bg-green-50 text-kafaa-green px-2 py-1 rounded-lg">مطابق 🎯</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 bg-orange-50 rounded-2xl border border-orange-100">
                    <p className="text-[10px] font-bold text-orange-600 text-center">⚠️ لا يوجد فنيين متاحين بتخصص مطابق حالياً. يمكنك التوجيه اليدوي من الإدارة.</p>
                  </div>
                )}
                
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => onUpdateStatus(r.id, RequestStatus.CANCELLED)}
                    className="flex-1 py-3 bg-rose-50 text-rose-500 rounded-xl font-black text-[10px] border border-rose-100"
                  >
                    إلغاء الطلب
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        
        {pendingRequests.length === 0 && (
          <div className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">✨</div>
            <p className="text-slate-400 font-black text-sm">كل الطلبات تم توجيهها بنجاح</p>
            <p className="text-slate-300 text-[10px] mt-1 font-bold">نظام كفاءة بلس يعمل بكامل طاقته</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SupervisorDashboard;
