
import React, { useState, useEffect } from 'react';

interface Props {
  onLogin: (identifier: string) => void;
}

const Login: React.FC<Props> = ({ onLogin }) => {
  const [step, setStep] = useState(1);
  const [identifier, setIdentifier] = useState('');
  const [otp, setOtp] = useState('');
  const [isSpecialRole, setIsSpecialRole] = useState(false);

  useEffect(() => {
    const cleanId = identifier.trim().toLowerCase();
    if (cleanId === 'admin1234' || cleanId.startsWith('tec') || cleanId.startsWith('sub')) {
      setIsSpecialRole(true);
    } else {
      setIsSpecialRole(false);
    }
  }, [identifier]);

  const handleNext = () => {
    const cleanId = identifier.trim().toLowerCase();
    if (!cleanId) return;

    if (isSpecialRole) {
      onLogin(cleanId);
      return;
    }

    const savedCustomers = JSON.parse(localStorage.getItem('kafaa_customers') || '[]');
    const isExisting = savedCustomers.some((c: any) => c.phoneOrCode.toLowerCase() === cleanId);

    if (isExisting) {
      onLogin(cleanId);
    } else if (cleanId.length >= 9) {
      setStep(2);
    } else {
      alert('يرجى إدخال رقم جوال صحيح');
    }
  };

  const handleVerify = () => {
    if (otp === '1111') {
      onLogin(identifier.trim());
    } else {
      alert('كود التحقق خاطئ. استخدم 1111');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#f4f7f6] relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1/2 bg-kafaa-green/5 -skew-y-12 origin-top-left"></div>
      
      <div className="w-full max-w-md z-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-white soft-card mb-6 floating shadow-xl border border-kafaa-green/10">
             <div className="w-16 h-16 kafaa-gradient rounded-2xl flex items-center justify-center text-white shadow-inner">
                <svg className="w-10 h-10 text-kafaa-orange" fill="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
             </div>
          </div>
          <h1 className="text-4xl font-black text-kafaa-dark tracking-tight">كفاءة <span className="text-kafaa-green">بلس</span></h1>
          <p className="text-slate-400 mt-2 font-bold uppercase tracking-widest text-[10px]">للصيانة والتشطيب</p>
        </div>

        <div className="soft-card bg-white p-8 border border-kafaa-green/10 shadow-2xl">
          {step === 1 ? (
            <div className="space-y-6">
              <div>
                <label className="block text-slate-500 text-[10px] font-black mb-3 mr-1 uppercase">رقم الجوال أو كود الفني</label>
                <input
                  type="text"
                  autoFocus
                  className={`w-full bg-slate-50 border-2 p-5 rounded-2xl text-slate-800 placeholder-slate-300 outline-none transition-all duration-300 ${isSpecialRole ? 'border-kafaa-orange/30 bg-orange-50/20' : 'border-transparent focus:border-kafaa-green/20'}`}
                  placeholder="05xxxxxxx / tec01"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleNext()}
                />
              </div>
              <button
                onClick={handleNext}
                className="w-full kafaa-gradient text-white py-5 rounded-2xl font-black text-lg shadow-lg shadow-kafaa-green/20 transition-all active:scale-95 flex items-center justify-center gap-3"
              >
                <span>دخول سريع</span>
                <svg className="w-5 h-5 text-kafaa-orange" fill="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </button>
            </div>
          ) : (
            <div className="space-y-8 py-4">
              <div className="text-center">
                <h3 className="text-xl font-black text-kafaa-dark mb-2">التحقق</h3>
                <p className="text-slate-400 text-sm font-bold italic">استخدم الكود 1111 للتجربة</p>
              </div>
              <input
                type="text"
                maxLength={4}
                autoFocus
                className="w-full bg-slate-50 border-2 border-transparent focus:border-kafaa-green/20 p-6 rounded-2xl text-4xl font-black text-center tracking-[0.4em] outline-none text-kafaa-green"
                placeholder="----"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleVerify()}
              />
              <button
                onClick={handleVerify}
                className="w-full lightning-gradient text-white py-5 rounded-2xl font-black text-lg shadow-lg shadow-kafaa-orange/20 active:scale-95 transition-transform"
              >
                تأكيد الكود
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
