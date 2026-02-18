
import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { User, WasteRequest, RequestStatus } from '../types';
import { storageService } from '../services/storage';
import TrackingView from '../components/TrackingView';
import ChatWidget from '../components/ChatWidget';

interface ResidentDashboardProps {
  user: User;
}

const ResidentDashboard: React.FC<ResidentDashboardProps> = ({ user }) => {
  const [requests, setRequests] = useState<WasteRequest[]>([]);
  const [trackingRequest, setTrackingRequest] = useState<WasteRequest | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      const all = await storageService.getRequests();
      setRequests(all.filter(r => r.userId === user.id));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [user.id, trackingRequest]);

  const activeRequest = useMemo(() => {
    return requests.find(r => ![RequestStatus.COMPLETED, RequestStatus.REJECTED].includes(r.status));
  }, [requests]);

  const ecoPoints = user.ecoPoints || 0;
  const level = Math.floor(ecoPoints / 500) + 1;

  const getStatusColor = (status: RequestStatus) => {
    switch (status) {
      case RequestStatus.PENDING: return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30';
      case RequestStatus.APPROVED: return 'bg-green-100 text-green-700 dark:bg-green-900/30';
      case RequestStatus.COMPLETED: return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30';
      default: return 'bg-slate-100 text-slate-700 dark:bg-slate-800';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 animate-fade-in font-sans">
      <div className="mb-10">
        <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tighter">My Terminal</h1>
        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Connected to Cloud Node</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-8">
          <div className="p-8 rounded-3xl bg-[#0a0f1c] text-white shadow-2xl relative overflow-hidden">
            <h3 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-4">Eco Level {level}</h3>
            <div className="flex items-baseline gap-2 mb-6">
              <span className="text-5xl font-black">{ecoPoints}</span>
              <span className="text-slate-500 font-bold uppercase text-[10px]">PTS</span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: `${(ecoPoints % 500) / 5}%` }}></div>
            </div>
          </div>

          <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-4 uppercase tracking-widest">Stats</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl text-center">
                <p className="text-[9px] text-slate-500 uppercase font-black mb-1">Logs</p>
                <p className="text-2xl font-black">{requests.length}</p>
              </div>
              <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl text-center">
                <p className="text-[9px] text-emerald-600 uppercase font-black mb-1">Yield</p>
                <p className="text-2xl font-black text-emerald-500">{requests.filter(r => r.status === RequestStatus.COMPLETED).length}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-8">
           {activeRequest ? (
            <div className="p-8 bg-white dark:bg-slate-800 rounded-[2.5rem] border border-slate-200 dark:border-slate-700 shadow-xl relative">
              <div className="flex flex-col md:flex-row justify-between gap-8">
                <div className="flex-1">
                  <span className="inline-block px-3 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-500 text-[10px] font-black uppercase mb-4 tracking-widest">Next Scheduled Activity</span>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">{activeRequest.wasteType} Waste Collection</h2>
                  <p className="text-slate-500 text-xs font-bold mb-2 uppercase tracking-tighter">📅 {new Date(activeRequest.preferredDate).toLocaleDateString()} • {activeRequest.preferredTime}</p>
                  <p className="text-slate-500 text-xs font-bold mb-6 italic opacity-70">📍 {activeRequest.address}</p>
                  <div className="space-y-4">
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                      <span>Cloud Status</span>
                      <span className="text-emerald-500">{activeRequest.status}</span>
                    </div>
                    <div className="w-full h-3 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500" style={{ width: '40%' }}></div>
                    </div>
                  </div>
                </div>
                <div className="md:w-56 flex flex-col justify-center">
                  <button 
                    onClick={() => setTrackingRequest(activeRequest)}
                    className="w-full py-4 bg-slate-900 dark:bg-emerald-600 text-white font-black uppercase text-[10px] tracking-widest rounded-2xl hover:scale-105 transition-all shadow-xl"
                  >
                    Satellite View
                  </button>
                </div>
              </div>
            </div>
           ) : (
            <div className="p-16 bg-white dark:bg-slate-800 rounded-[2.5rem] border-2 border-dashed border-slate-200 dark:border-slate-700 text-center">
              <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">📦</div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tight">System Ready</h3>
              <p className="text-slate-500 text-xs font-bold mb-8 uppercase tracking-widest">No active requests found on your node.</p>
              <Link to="/new-request" className="px-10 py-4 bg-emerald-500 text-white text-[10px] font-black rounded-2xl shadow-xl uppercase tracking-widest">Schedule Input</Link>
            </div>
           )}

           <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
             <div className="p-8 border-b border-slate-100 dark:border-slate-700">
               <h3 className="font-black text-sm uppercase tracking-widest text-slate-900 dark:text-white">Recent Activity Log</h3>
             </div>
             <div className="divide-y divide-slate-50 dark:divide-slate-700">
               {requests.map(req => (
                 <div key={req.id} className="p-8 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors flex items-center justify-between">
                   <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-xl">
                        {req.wasteType === 'Dry' ? '📦' : req.wasteType === 'Wet' ? '🍎' : '☢️'}
                      </div>
                      <div>
                        <p className="font-black text-sm text-slate-900 dark:text-white uppercase">{req.wasteType} Waste</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">
                          {new Date(req.preferredDate).toLocaleDateString()} • {req.preferredTime}
                        </p>
                      </div>
                   </div>
                   <span className={`text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest border ${getStatusColor(req.status)}`}>
                      {req.status}
                   </span>
                 </div>
               ))}
               {requests.length === 0 && <p className="p-12 text-center text-slate-400 font-bold uppercase text-[10px] tracking-widest">No history found</p>}
             </div>
           </div>
        </div>
      </div>

      <ChatWidget user={user} requests={requests} />
      {trackingRequest && <TrackingView request={trackingRequest} onClose={() => setTrackingRequest(null)} />}
    </div>
  );
};

export default ResidentDashboard;
