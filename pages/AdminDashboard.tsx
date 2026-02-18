
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { User, WasteRequest, RequestStatus, DashboardStats, ChatMessage, WasteType } from '../types';
import { storageService } from '../services/storage';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface AdminDashboardProps {
  user: User;
}

interface FleetUnit {
  id: string;
  name: string;
  status: 'ACTIVE' | 'IDLE' | 'CHARGING';
  fuel: number;
  lat: number;
  lng: number;
  targetId?: string;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user }) => {
  const [requests, setRequests] = useState<WasteRequest[]>([]);
  const [chats, setChats] = useState<ChatMessage[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [activeTab, setActiveTab] = useState<'Analytics' | 'Requests' | 'Fleet' | 'Messages'>('Analytics');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [replyText, setReplyText] = useState('');
  const [activeChatUser, setActiveChatUser] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  
  // Fleet Specific State
  const [isSyncing, setIsSyncing] = useState(false);
  const [fleetUnits, setFleetUnits] = useState<FleetUnit[]>([
    { id: 'V1', name: 'EcoTruck-Alpha', status: 'ACTIVE', fuel: 82, lat: 20, lng: 30 },
    { id: 'V2', name: 'EcoTruck-Beta', status: 'IDLE', fuel: 45, lat: 70, lng: 10 },
    { id: 'V3', name: 'EcoTruck-Gamma', status: 'ACTIVE', fuel: 91, lat: 40, lng: 80 },
    { id: 'D1', name: 'AeroScan-01', status: 'ACTIVE', fuel: 60, lat: 50, lng: 50 },
  ]);

  const fetchAllData = async () => {
    const fetchedRequests = await storageService.getRequests();
    const fetchedChats = await storageService.getChats();
    const fetchedUsers = await storageService.getUsers();
    
    setRequests(fetchedRequests);
    setChats(fetchedChats);
    setUsers(fetchedUsers);
    
    const uniqueUsers = Array.from(new Set(fetchedChats.map(c => c.userId)));
    if (uniqueUsers.length > 0 && !activeChatUser) setActiveChatUser(uniqueUsers[0] as string);
  };

  useEffect(() => {
    fetchAllData();
  }, [activeTab]);

  // Simulation effect for Fleet GPS
  useEffect(() => {
    if (activeTab !== 'Fleet') return;
    
    const interval = setInterval(() => {
      setFleetUnits(prev => prev.map(unit => {
        if (unit.status !== 'ACTIVE') return unit;
        // Simple drift simulation
        return {
          ...unit,
          lat: Math.max(0, Math.min(100, unit.lat + (Math.random() - 0.5) * 2)),
          lng: Math.max(0, Math.min(100, unit.lng + (Math.random() - 0.5) * 2)),
          fuel: Math.max(0, unit.fuel - 0.05)
        };
      }));
    }, 2000);
    
    return () => clearInterval(interval);
  }, [activeTab]);

  const stats = useMemo((): DashboardStats => {
    return {
      total: requests.length,
      pending: requests.filter(r => r.status === RequestStatus.PENDING).length,
      assigned: requests.filter(r => [RequestStatus.APPROVED, RequestStatus.ASSIGNED].includes(r.status)).length,
      completed: requests.filter(r => r.status === RequestStatus.COMPLETED).length,
      rejected: requests.filter(r => r.status === RequestStatus.REJECTED).length
    };
  }, [requests]);

  // FIX: Derive chatUsers from messages and users to fix errors on lines 464 and 479
  const chatUsers = useMemo(() => {
    const uniqueUserIds = Array.from(new Set(chats.map(c => c.userId)));
    return uniqueUserIds.map(uid => {
      const userObj = users.find(u => u.id === uid);
      const userChats = chats.filter(c => c.userId === uid);
      const isEscalated = userChats.some(c => c.needsHuman);
      return {
        id: uid,
        name: userObj?.name || `Citizen ${uid.slice(0, 4)}`,
        isEscalated
      };
    });
  }, [chats, users]);

  const filteredRequests = useMemo(() => {
    return requests.filter(r => {
      const matchesSearch = r.userName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            r.address.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [requests, searchTerm, statusFilter]);

  const handleUpdateStatus = async (id: string, newStatus: RequestStatus) => {
    await storageService.updateRequestStatus(id, newStatus);
    
    if (newStatus === RequestStatus.COMPLETED) {
      const req = requests.find(r => r.id === id);
      if (req) {
        const resident = users.find(u => u.id === req.userId);
        if (resident) {
          const updatedResident = {
            ...resident,
            ecoPoints: (resident.ecoPoints || 0) + (req.wasteType === WasteType.HAZARDOUS ? 100 : 50)
          };
          await storageService.updateUser(updatedResident);
        }
      }
    }

    if (newStatus === RequestStatus.ASSIGNED) {
      const unit = fleetUnits.find(u => u.status === 'IDLE') || fleetUnits[0];
      await storageService.updateRequestStatus(id, newStatus, { 
        name: "Agent " + unit.name.split('-')[1], 
        vehicleNo: unit.id + "-77", 
        phone: "555-0" + Math.floor(Math.random() * 900 + 100) 
      });
    }
    
    fetchAllData();
  };

  // FIX: Implement handleSendAdminReply to fix error on line 516
  const handleSendAdminReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeChatUser) return;

    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      userId: activeChatUser,
      sender: 'admin',
      text: replyText,
      timestamp: new Date().toISOString(),
      isRead: true,
      needsHuman: false
    };

    try {
      await storageService.saveChatMessage(newMsg);
      setReplyText('');
      await fetchAllData();
    } catch (error) {
      console.error("Failed to send reply:", error);
    }
  };

  const handleForceSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      fetchAllData();
      setIsSyncing(false);
    }, 1500);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 font-sans animate-fade-in relative bg-slate-50 dark:bg-slate-950 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter mb-2 uppercase">Command Console</h1>
          <p className="text-emerald-500 text-[10px] font-black uppercase tracking-[0.5em] ml-1">Municipal Governance & Logistics</p>
        </div>

        <div className="flex bg-white dark:bg-slate-900 p-2 rounded-[2rem] w-full md:w-auto shadow-2xl border border-slate-200 dark:border-slate-800">
          {['Analytics', 'Requests', 'Fleet', 'Messages'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`flex-1 md:flex-none px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                activeTab === tab 
                  ? 'bg-emerald-500 text-white shadow-xl shadow-emerald-500/20 scale-105' 
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'Analytics' && (
        <div className="space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Total Volume', value: stats.total, color: 'text-slate-900 dark:text-white', icon: '📦' },
              { label: 'Unprocessed', value: stats.pending, color: 'text-amber-500', icon: '⏳' },
              { label: 'Fleet Active', value: stats.assigned, color: 'text-blue-500', icon: '🚛' },
              { label: 'Total Yield', value: stats.completed, color: 'text-emerald-500', icon: '♻️' }
            ].map((s, i) => (
              <div key={i} className="p-8 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-xl group hover:-translate-y-2 transition-all">
                <div className="flex justify-between items-start mb-6">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{s.label}</p>
                   <span className="text-2xl group-hover:scale-125 transition-transform">{s.icon}</span>
                </div>
                <p className={`text-5xl font-black ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>

          <div className="bg-white dark:bg-slate-900 p-10 rounded-[3rem] border border-slate-200 dark:border-slate-800 shadow-2xl">
             <div className="flex justify-between items-center mb-10">
                <h3 className="font-black text-slate-900 dark:text-white text-xl uppercase tracking-widest">Intake distribution</h3>
                <div className="px-5 py-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-full text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Live Updates</div>
             </div>
             <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[
                    { name: 'Sector A', v: 45 },
                    { name: 'Sector B', v: 82 },
                    { name: 'Industrial', v: 38 },
                    { name: 'Downtown', v: 61 },
                    { name: 'Green V.', v: 29 },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#94a3b8' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#94a3b8' }} />
                    <Tooltip 
                      cursor={{fill: 'rgba(16,185,129,0.05)'}} 
                      contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)' }} 
                    />
                    <Bar dataKey="v" fill="#10b981" radius={[15, 15, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
             </div>
          </div>
        </div>
      )}

      {activeTab === 'Requests' && (
        <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-fade-in">
          <div className="p-10 border-b border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-950/30 flex flex-col lg:flex-row justify-between items-center gap-6">
             <div>
                <h3 className="font-black text-2xl uppercase tracking-tighter text-slate-900 dark:text-white">Active Logs</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-2">Municipal Disposal Manifest</p>
             </div>
             <div className="flex flex-wrap gap-4 w-full lg:w-auto">
                <select 
                  className="flex-grow lg:flex-none px-6 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-[10px] font-black uppercase outline-none focus:ring-4 focus:ring-emerald-500/10 shadow-sm"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Status</option>
                  {Object.values(RequestStatus).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <input 
                  type="text" 
                  placeholder="Resident search..."
                  className="flex-grow lg:w-80 px-6 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-medium outline-none focus:ring-4 focus:ring-emerald-500/10 shadow-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
             </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[1000px]">
              <thead>
                <tr className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] border-b border-slate-100 dark:border-slate-800">
                  <th className="px-10 py-8">Resident</th>
                  <th className="px-10 py-8">Category</th>
                  <th className="px-10 py-8">Schedule</th>
                  <th className="px-10 py-8">Intelligence</th>
                  <th className="px-10 py-8">Status</th>
                  <th className="px-10 py-8 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {filteredRequests.map(req => (
                  <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-10 py-8">
                      <div className="flex items-center gap-5">
                         {req.imageUrl ? (
                           <button onClick={() => setPreviewImage(req.imageUrl!)} className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 overflow-hidden border border-slate-200 dark:border-slate-700 hover:scale-110 transition-transform">
                              <img src={req.imageUrl} className="w-full h-full object-cover" />
                           </button>
                         ) : (
                           <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-2xl">👤</div>
                         )}
                         <div>
                            <p className="font-black text-sm text-slate-900 dark:text-white uppercase tracking-tight">{req.userName}</p>
                            <p className="text-[10px] text-slate-500 font-bold uppercase truncate max-w-[200px] mt-1">{req.address}</p>
                         </div>
                      </div>
                    </td>
                    <td className="px-10 py-8">
                       <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                         req.wasteType === WasteType.HAZARDOUS ? 'bg-red-50 text-red-500 border-red-500/20' : 'bg-emerald-50 text-emerald-500 border-emerald-500/20'
                       }`}>
                         {req.wasteType}
                       </span>
                    </td>
                    <td className="px-10 py-8">
                       <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-tighter">{new Date(req.preferredDate).toLocaleDateString()}</p>
                       <p className="text-[9px] text-emerald-500 font-black uppercase tracking-widest mt-1">{req.preferredTime}</p>
                    </td>
                    <td className="px-10 py-8">
                       {req.geminiAnalysis ? (
                         <div className="flex items-center gap-3">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"></span>
                            <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Verified</span>
                         </div>
                       ) : <span className="text-[10px] text-slate-400 font-bold uppercase italic">Claim</span>}
                    </td>
                    <td className="px-10 py-8">
                       <span className="text-[11px] font-black text-slate-700 dark:text-slate-200 uppercase tracking-tighter">{req.status}</span>
                    </td>
                    <td className="px-10 py-8 text-right">
                       <div className="flex justify-end gap-3">
                         {req.status === RequestStatus.PENDING && (
                           <>
                             <button onClick={() => handleUpdateStatus(req.id, RequestStatus.APPROVED)} className="px-5 py-2.5 bg-emerald-500 text-white text-[10px] font-black uppercase rounded-xl shadow-lg hover:scale-105 transition-transform">Approve</button>
                             <button onClick={() => handleUpdateStatus(req.id, RequestStatus.REJECTED)} className="px-5 py-2.5 bg-red-500 text-white text-[10px] font-black uppercase rounded-xl shadow-lg hover:scale-105 transition-transform">Reject</button>
                           </>
                         )}
                         {req.status === RequestStatus.APPROVED && (
                            <button onClick={() => handleUpdateStatus(req.id, RequestStatus.ASSIGNED)} className="px-5 py-2.5 bg-indigo-500 text-white text-[10px] font-black uppercase rounded-xl shadow-lg">Dispatch Fleet</button>
                         )}
                         {req.status === RequestStatus.ASSIGNED && (
                            <button onClick={() => handleUpdateStatus(req.id, RequestStatus.COMPLETED)} className="px-5 py-2.5 bg-slate-900 dark:bg-slate-700 text-white text-[10px] font-black uppercase rounded-xl shadow-lg">Finalize</button>
                         )}
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'Fleet' && (
        <div className="space-y-8 animate-fade-in">
           <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* Unit List */}
              <div className="lg:col-span-1 space-y-6">
                 <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 border border-slate-200 dark:border-slate-800 shadow-xl">
                    <h3 className="font-black text-xs uppercase tracking-widest text-slate-400 mb-6">Asset Inventory</h3>
                    <div className="space-y-4">
                       {fleetUnits.map(unit => (
                          <div key={unit.id} className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800">
                             <div className="flex justify-between items-center mb-2">
                                <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase">{unit.name}</p>
                                <span className={`w-2 h-2 rounded-full ${unit.status === 'ACTIVE' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
                             </div>
                             <div className="flex items-center gap-3">
                                <div className="flex-grow h-1 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                                   <div className={`h-full ${unit.fuel < 20 ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${unit.fuel}%` }}></div>
                                </div>
                                <span className="text-[9px] font-black text-slate-500 uppercase">{unit.fuel}%</span>
                             </div>
                          </div>
                       ))}
                    </div>
                 </div>

                 <div className="bg-emerald-500 rounded-[2rem] p-8 text-white shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-2xl rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform"></div>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-2">Auto-Optimization</p>
                    <h4 className="text-xl font-black uppercase tracking-tight mb-4">Neural Routing</h4>
                    <p className="text-[10px] font-bold uppercase tracking-widest leading-relaxed opacity-90">
                       GEMINI SUGGESTS: Reroute EcoTruck-Alpha to Sector B. High accumulation of bulk waste detected at coordinates [54, 22].
                    </p>
                 </div>
              </div>

              {/* Main Map View */}
              <div className="lg:col-span-3">
                 <div className="bg-[#0a1120] rounded-[3.5rem] border-[12px] border-[#0a0f1c] shadow-2xl min-h-[700px] relative overflow-hidden group">
                    {/* SVG Grid Overlay */}
                    <div className="absolute inset-0 pointer-events-none opacity-20">
                       <svg width="100%" height="100%">
                          <defs>
                             <pattern id="grid_telemetry" width="60" height="60" patternUnits="userSpaceOnUse">
                                <path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="0.5" />
                                <circle cx="0" cy="0" r="1.5" fill="rgba(255,255,255,0.3)" />
                             </pattern>
                          </defs>
                          <rect width="100%" height="100%" fill="url(#grid_telemetry)" />
                       </svg>
                    </div>

                    {/* Sector Heatmap Layer (Simulated) */}
                    <div className="absolute top-[20%] left-[30%] w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px]"></div>
                    <div className="absolute bottom-[10%] right-[10%] w-96 h-96 bg-red-500/5 rounded-full blur-[100px]"></div>

                    {/* Active Fleet Markers */}
                    {fleetUnits.map(unit => (
                       <div 
                         key={unit.id}
                         className="absolute transition-all duration-2000 ease-in-out cursor-pointer hover:scale-125 z-10"
                         style={{ top: `${unit.lat}%`, left: `${unit.lng}%` }}
                       >
                          <div className="relative">
                             {unit.status === 'ACTIVE' && (
                                <div className="absolute -inset-4 bg-emerald-500/20 rounded-full animate-ping opacity-50"></div>
                             )}
                             <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-2xl border ${
                               unit.id.startsWith('D') ? 'bg-indigo-600 border-indigo-400' : 'bg-[#0a0f1c] border-emerald-500/50'
                             }`}>
                                {unit.id.startsWith('D') ? '🛸' : '🚛'}
                             </div>
                             <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-[#0a0f1c]/80 backdrop-blur-md px-2 py-1 rounded-md border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
                                <p className="text-[8px] font-black text-white whitespace-nowrap uppercase tracking-widest">{unit.name}</p>
                             </div>
                          </div>
                       </div>
                    ))}

                    {/* Request Hotspots */}
                    {requests.filter(r => r.status === RequestStatus.PENDING).slice(0, 5).map((req, i) => (
                       <div 
                         key={req.id} 
                         className="absolute w-4 h-4 bg-amber-500/40 border border-amber-500 rounded-full animate-pulse"
                         style={{ top: `${(i + 1) * 15}%`, left: `${(i + 1) * 12 + 5}%` }}
                       >
                          <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[8px] font-black text-amber-500 uppercase whitespace-nowrap bg-black/40 px-2 py-0.5 rounded">
                             S{i+1}-Pending
                          </div>
                       </div>
                    ))}

                    {/* Overlay Controls */}
                    <div className="absolute inset-x-0 top-0 p-10 flex justify-between items-start pointer-events-none">
                       <div>
                          <h4 className="text-4xl font-black text-white tracking-tighter uppercase mb-2">GPS OPERATIONS LIVE</h4>
                          <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.5em] flex items-center gap-3">
                             <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                             Sector-9 Satellite Feed Active
                          </p>
                       </div>
                       <div className="pointer-events-auto flex flex-col items-end gap-4">
                          <button 
                            onClick={handleForceSync}
                            disabled={isSyncing}
                            className={`px-10 py-5 bg-emerald-500 text-white text-[11px] font-black rounded-full uppercase tracking-[0.3em] shadow-[0_0_40px_rgba(16,185,129,0.3)] hover:scale-105 active:scale-95 transition-all flex items-center gap-3 ${isSyncing ? 'animate-pulse' : ''}`}
                          >
                             {isSyncing ? (
                                <>
                                  <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                  Recalculating...
                                </>
                             ) : 'FORCE DATA SYNC'}
                          </button>
                          <div className="flex gap-2">
                             {['TERRAIN', 'HEATMAP', 'TRAFFIC'].map(m => (
                                <button key={m} className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-[8px] font-black text-white/40 uppercase hover:text-white transition-colors">{m}</button>
                             ))}
                          </div>
                       </div>
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-10 pointer-events-none">
                       <div className="flex justify-between items-end">
                          <div className="bg-black/50 backdrop-blur-xl border border-white/10 p-6 rounded-[2rem] w-64">
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Node Metrics</p>
                             <div className="space-y-4">
                                <div className="flex justify-between">
                                   <span className="text-[9px] font-bold text-white/60 uppercase">Load Balance</span>
                                   <span className="text-[9px] font-black text-emerald-500">92%</span>
                                </div>
                                <div className="flex justify-between">
                                   <span className="text-[9px] font-bold text-white/60 uppercase">Network Latency</span>
                                   <span className="text-[9px] font-black text-blue-400">14ms</span>
                                </div>
                             </div>
                          </div>
                          <div className="text-right">
                             <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.5em]">Terminal-427-X</p>
                          </div>
                       </div>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}

      {activeTab === 'Messages' && (
        <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-200 dark:border-slate-800 shadow-2xl min-h-[700px] flex overflow-hidden animate-fade-in">
          {/* Contacts List */}
          <div className="w-80 border-r border-slate-100 dark:border-slate-800 flex flex-col">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800">
               <h3 className="font-black text-xs uppercase tracking-widest text-slate-400">Inbound Queries</h3>
            </div>
            <div className="flex-grow overflow-y-auto divide-y divide-slate-50 dark:divide-slate-800">
               {chatUsers.map(chatUser => (
                  <button 
                    key={chatUser.id}
                    onClick={() => setActiveChatUser(chatUser.id)}
                    className={`w-full p-8 text-left transition-all relative ${
                      activeChatUser === chatUser.id ? 'bg-emerald-50 dark:bg-emerald-900/10' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    {chatUser.isEscalated && (
                       <span className="absolute top-8 right-8 w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
                    )}
                    <p className="font-black text-sm text-slate-900 dark:text-white uppercase tracking-tight mb-1">{chatUser.name}</p>
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Resident ID: {chatUser.id.slice(0, 8)}</p>
                  </button>
               ))}
               {chatUsers.length === 0 && (
                  <div className="p-20 text-center opacity-30">
                     <p className="text-xs font-black uppercase tracking-widest">No Active Channels</p>
                  </div>
               )}
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-grow flex flex-col bg-slate-50/50 dark:bg-slate-950/50">
             {activeChatUser ? (
               <>
                 <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900">
                    <div>
                       <h4 className="font-black text-sm text-slate-900 dark:text-white uppercase tracking-tight">Channel with {users.find(u => u.id === activeChatUser)?.name}</h4>
                       <p className="text-[9px] text-emerald-500 font-black uppercase tracking-widest mt-1 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                          Secure Terminal Link Active
                       </p>
                    </div>
                 </div>
                 <div className="flex-grow overflow-y-auto p-10 space-y-8">
                    {chats.filter(c => c.userId === activeChatUser).map(msg => (
                       <div key={msg.id} className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-md p-6 rounded-[2rem] shadow-sm ${
                            msg.sender === 'admin' 
                              ? 'bg-emerald-500 text-white rounded-tr-none' 
                              : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-100 dark:border-slate-700 rounded-tl-none'
                          }`}>
                             <p className="text-sm font-medium leading-relaxed">{msg.text}</p>
                             <p className={`text-[8px] font-black uppercase tracking-widest mt-4 opacity-50 ${msg.sender === 'admin' ? 'text-white' : 'text-slate-400'}`}>
                                {new Date(msg.timestamp).toLocaleTimeString()} • {msg.sender.toUpperCase()}
                             </p>
                          </div>
                       </div>
                    ))}
                 </div>
                 <form onSubmit={handleSendAdminReply} className="p-8 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex gap-4">
                       <input 
                         type="text" 
                         placeholder="Type authoritative response..."
                         className="flex-grow px-8 py-5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm font-medium outline-none focus:ring-4 focus:ring-emerald-500/10 dark:text-white transition-all"
                         value={replyText}
                         onChange={(e) => setReplyText(e.target.value)}
                       />
                       <button type="submit" className="px-10 py-5 bg-slate-900 dark:bg-emerald-600 text-white font-black uppercase text-[10px] tracking-widest rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-xl">Transmit</button>
                    </div>
                 </form>
               </>
             ) : (
               <div className="flex-grow flex items-center justify-center text-center p-20 opacity-20">
                  <div>
                    <span className="text-7xl mb-8 block">💬</span>
                    <h4 className="text-xl font-black uppercase tracking-widest">Select Communications Node</h4>
                  </div>
               </div>
             )}
          </div>
        </div>
      )}

      {previewImage && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 bg-slate-950/95 backdrop-blur-2xl animate-fade-in" onClick={() => setPreviewImage(null)}>
           <div className="max-w-5xl w-full bg-white dark:bg-slate-900 rounded-[4rem] overflow-hidden shadow-2xl relative border-8 border-slate-100 dark:border-slate-800" onClick={e => e.stopPropagation()}>
              <button className="absolute top-8 right-8 p-4 bg-black/50 text-white rounded-3xl hover:bg-black/80 transition-all z-10" onClick={() => setPreviewImage(null)}>
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
              <img src={previewImage} className="w-full h-auto max-h-[80vh] object-contain" alt="Evidence Preview" />
              <div className="p-10 text-center border-t border-slate-100 dark:border-slate-800">
                 <p className="text-[12px] font-black text-slate-400 uppercase tracking-[0.5em]">Forensic Disposal Evidence Manifest</p>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
