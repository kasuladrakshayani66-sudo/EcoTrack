
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, WasteType, RequestStatus, WasteRequest } from '../types';
import { WASTE_TYPES } from '../constants';
import { storageService } from '../services/storage';
import { geminiService } from '../services/gemini';

interface RequestFormProps {
  user: User;
}

const TIME_SLOTS = [
  '08:00 AM - 10:00 AM',
  '10:00 AM - 12:00 PM',
  '12:00 PM - 02:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 06:00 PM'
];

const RequestForm: React.FC<RequestFormProps> = ({ user }) => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    wasteType: WasteType.DRY,
    preferredDate: '',
    preferredTime: TIME_SLOTS[0],
    address: user.address || '',
    phone: user.phone || '',
    description: ''
  });

  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError(null);
  };

  const handleTimeSelect = (slot: string) => {
    setFormData(prev => ({ ...prev, preferredTime: slot }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImage(base64String);
        analyzeImage(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async (imageUri: string) => {
    setIsAnalyzing(true);
    setAnalysis(null);
    try {
      const result = await geminiService.analyzeWaste(imageUri, formData.description);
      if (result) {
        setAnalysis(result);
        if (result.classification && WASTE_TYPES.includes(result.classification as WasteType)) {
          setFormData(prev => ({ ...prev, wasteType: result.classification as WasteType }));
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Basic Validation
    if (!formData.preferredDate) {
      setError("Please select a preferred pickup date.");
      return;
    }

    setIsSubmitting(true);

    const newRequest: WasteRequest = {
      id: '', 
      userId: user.id,
      userName: user.name,
      phone: formData.phone,
      address: formData.address,
      wasteType: formData.wasteType,
      preferredDate: formData.preferredDate,
      preferredTime: formData.preferredTime,
      imageUrl: image || undefined,
      status: RequestStatus.PENDING,
      createdAt: new Date().toISOString(),
      geminiAnalysis: analysis ? {
        classification: analysis.classification,
        hazardLevel: analysis.hazardLevel,
        description: analysis.description
      } : undefined
    };

    try {
      await storageService.saveRequest(newRequest);
      navigate('/dashboard');
    } catch (err: any) {
      console.error("Submission Error:", err);
      const msg = err.message || "Unknown communication failure.";
      setError(`Node Broadcast Error: ${msg}. Hint: Check if 'preferred_time' column exists in Supabase.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 animate-fade-in font-sans">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tighter">Initiate Pickup</h1>
        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Connected to Cloud Fulfillment</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-6">
          {error && (
            <div className="p-5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs font-bold rounded-2xl border border-red-100 dark:border-red-900/30 flex items-start gap-3">
              <span className="text-lg">⚠️</span>
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8 bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Waste Category</label>
                <select 
                  name="wasteType"
                  className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all"
                  value={formData.wasteType}
                  onChange={handleInputChange}
                >
                  {WASTE_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Preferred Date</label>
                  <input 
                    type="date"
                    name="preferredDate"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all"
                    value={formData.preferredDate}
                    onChange={handleInputChange}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Arrival Window (Time Template)</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {TIME_SLOTS.map(slot => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => handleTimeSelect(slot)}
                        className={`px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                          formData.preferredTime === slot 
                          ? 'bg-emerald-500 text-white border-emerald-600 shadow-lg shadow-emerald-500/20 scale-[1.02]' 
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-emerald-500/50'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Exact Address</label>
                <input 
                  name="address"
                  required
                  className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all"
                  value={formData.address}
                  onChange={handleInputChange}
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Mobile Contact</label>
                <input 
                  name="phone"
                  required
                  className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all"
                  value={formData.phone}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={isSubmitting}
              className="w-full py-5 bg-emerald-500 text-white font-black uppercase text-[11px] tracking-widest rounded-2xl shadow-2xl hover:bg-emerald-600 transition-all disabled:opacity-50 active:scale-95"
            >
              {isSubmitting ? (
                 <span className="flex items-center justify-center gap-2">
                   <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                   Syncing...
                 </span>
              ) : 'Broadcast Request'}
            </button>
          </form>
        </div>

        <div className="space-y-8">
          <div className="bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden sticky top-8">
            <h3 className="text-sm font-black text-slate-900 dark:text-white mb-6 uppercase tracking-widest">AI Inspection</h3>
            
            <div 
              className="relative aspect-video rounded-3xl border-4 border-dashed border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-white dark:hover:bg-slate-900 transition-all overflow-hidden group"
              onClick={() => fileInputRef.current?.click()}
            >
              {image ? (
                <img src={image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Waste" />
              ) : (
                <div className="text-center p-6">
                  <span className="text-4xl mb-4 block group-hover:scale-125 transition-transform">📸</span>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Upload evidence for AI classification</p>
                </div>
              )}
              <input type="file" ref={fileInputRef} onChange={handleImageChange} className="hidden" accept="image/*" />
            </div>

            {isAnalyzing && (
              <div className="mt-8 flex items-center gap-4 text-emerald-500 font-black text-[10px] uppercase tracking-widest animate-pulse">
                <span className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></span>
                Gemini Neural Analysis...
              </div>
            )}

            {analysis && (
              <div className="mt-8 p-6 rounded-[2rem] bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800 animate-fade-in">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Verdict</span>
                  <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${analysis.hazardLevel === 'High' ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'}`}>
                    Risk: {analysis.hazardLevel}
                  </span>
                </div>
                <h4 className="font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tight">{analysis.classification} Identified</h4>
                <p className="text-[11px] text-slate-500 font-bold uppercase leading-relaxed tracking-tighter">
                  {analysis.description}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RequestForm;
