
import React, { useState, useEffect } from 'react';

interface Props {
  onComplete: (name: string, location: { lat: number; lng: number; address: string }) => void;
}

const SAUDI_CITIES = ['الرياض', 'جدة', 'مكة المكرمة', 'المدينة المنورة', 'الدمام', 'الخبر', 'أبها', 'تبوك', 'حائل', 'القصيم'];

const Onboarding: React.FC<Props> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [city, setCity] = useState('الرياض');
  const [loc, setLoc] = useState<{ lat: number; lng: number; address: string } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLoc({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          address: city // نستخدم اسم المدينة الذي اختاره المستخدم
        });
        setLoading(false);
      },
      () => {
        setLoc({
          lat: 24.7136,
          lng: 46.6753,
          address: city
        });
        setLoading(false);
      }
    );
  }, [city]);

  const handleFinish = () => {
    if (name.trim().length < 3) {
      alert('يرجى إدخال اسمك بالكامل');
      return;
    }
    
    if (loc) {
      onComplete(name.trim(), { ...loc, address: city });
    }
  };

  return (
    <div className="min-h-screen p-6 bg-[#f4f7f6] dark:bg-slate-900 flex flex-col justify-center items-center text-center relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-kafaa-green/5 rounded-full blur-3xl -mr-32 -mt-32 opacity-60"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-kafaa-orange/5 rounded-full blur-3xl -ml-32 -mb-32 opacity-60"></div>

      <div className="w-full max-w-md space-y-8 z-10 animate-in fade-in zoom-in-95 duration-500">
        <div className="flex flex-col items-center">
          <div className="w-20 h-20 bg-white dark:bg-slate-800 soft-card flex items-center justify-center mb-6 floating shadow-xl border border-kafaa-green/10">
            <div className="w-14 h-14 kafaa-gradient rounded-2xl flex items-center justify-center text-white shadow-lg text-2xl">✨</div>
          </div>
          <h2 className="text-3xl font-black text-kafaa-dark dark:text-white">أهلاً بك في كفاءة</h2>
          <p className="text-slate-400 font-bold mt-2 text-sm uppercase tracking-widest">لنكمل إعداد ملفك الشخصي</p>
        </div>
        
        <div className="soft-card bg-white dark:bg-slate-800 p-8 border border-kafaa-green/10 shadow-2xl space-y-6">
          <div className="text-right">
            <label className="block mb-2 font-black text-[10px] text-slate-400 uppercase mr-1 tracking-widest">الاسم بالكامل</label>
            <input
              type="text"
              className="w-full p-5 bg-slate-50 dark:bg-slate-900 border-2 border-transparent focus:border-kafaa-green/20 rounded-2xl outline-none font-black text-kafaa-dark dark:text-white transition-all shadow-inner"
              placeholder="مثال: محمد أحمد العتيبي"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="text-right">
            <label className="block mb-2 font-black text-[10px] text-slate-400 uppercase mr-1 tracking-widest">المدينة</label>
            <div className="relative">
              <select
                className="w-full p-5 bg-slate-50 dark:bg-slate-900 border-2 border-transparent focus:border-kafaa-green/20 rounded-2xl outline-none font-black text-kafaa-dark dark:text-white appearance-none shadow-inner"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              >
                {SAUDI_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-kafaa-green pointer-events-none text-xl">📍</div>
            </div>
          </div>
        </div>

        <div className="pt-4 space-y-4">
          <button
            onClick={handleFinish}
            disabled={!name || loading}
            className="w-full kafaa-gradient text-white py-5 rounded-[2rem] font-black text-lg shadow-xl shadow-kafaa-green/20 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-3"
          >
            {loading ? 'جاري التحقق...' : 'حفظ البيانات وبدء الاستخدام'}
          </button>
          <p className="text-[10px] text-slate-400 font-bold">بإكمالك الإعداد، أنت تنضم لأكبر شبكة صيانة في المملكة</p>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
