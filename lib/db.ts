
import { MaintenanceRequest, UserProfile } from '../types';

/**
 * كفاءة بلس - المحرك السحابي الهجين (Hybrid Cloud)
 * يدعم العمل بدون إنترنت والمزامنة فور عودة الشبكة.
 */

const CLOUD_STORAGE_KEY = 'KAFAA_GLOBAL_CLOUD_DATA';

export const cloudDB = {
  async getAllData() {
    try {
      // البحث أولاً في التخزين المحلي (للسرعة ودعم الأوفلاين)
      const data = localStorage.getItem(CLOUD_STORAGE_KEY);
      if (!data) {
        return { requests: [], customers: [], technicians: [], services: [] };
      }
      return JSON.parse(data);
    } catch (e) {
      return { requests: [], customers: [], technicians: [], services: [] };
    }
  },

  async sync(key: string, value: any) {
    try {
      const currentData = await this.getAllData();
      const newData = { ...currentData, [key]: value };
      
      // حفظ محلي فوري
      localStorage.setItem(CLOUD_STORAGE_KEY, JSON.stringify(newData));
      
      // محاكاة إرسال للسحابة
      // في الإنتاج: fetch('https://your-api.vercel.app/sync', { method: 'POST', body: JSON.stringify({key, value}) })
      
      window.dispatchEvent(new CustomEvent('kafaa-global-sync', { 
        detail: { key, value } 
      }));
      return true;
    } catch (e) {
      console.error("Sync failed", e);
      return false;
    }
  },

  subscribe(callback: (data: any) => void) {
    const handler = (e: any) => callback(e.detail);
    window.addEventListener('kafaa-global-sync', handler);
    return () => window.removeEventListener('kafaa-global-sync', handler);
  }
};
