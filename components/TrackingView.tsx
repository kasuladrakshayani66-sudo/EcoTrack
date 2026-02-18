
import React, { useState, useEffect } from 'react';
import { WasteRequest, RequestStatus } from '../types';

interface TrackingViewProps {
  request: WasteRequest;
  onClose: () => void;
}

const TrackingView: React.FC<TrackingViewProps> = ({ request, onClose }) => {
  const [progress, setProgress] = useState(0);

  const steps = [
    { label: 'Requested', status: RequestStatus.PENDING },
    { label: 'Approved', status: RequestStatus.APPROVED },
    { label: 'Assigned', status: RequestStatus.ASSIGNED },
    { label: 'In Transit', status: RequestStatus.IN_TRANSIT },
    { label: 'Completed', status: RequestStatus.COMPLETED },
  ];

  const currentStepIndex = steps.findIndex(s => s.status === request.status);

  useEffect(() => {
    if (request.status === RequestStatus.IN_TRANSIT) {
      const interval = setInterval(() => {
        setProgress(prev => (prev < 100 ? prev + 1 : 100));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [request.status]);

  if (request.status === RequestStatus.REJECTED) {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
        <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-3xl shadow-2xl p-8 text-center">
          <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">🚫</div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Request Rejected</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-8">This pickup request was not approved by the municipal authority. Please contact support for more details.</p>
          <button 
            onClick={onClose}
            className="w-full py-3 bg-slate-900 dark:bg-slate-700 text-white font-bold rounded-xl transition-all"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-800 w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
        {/* Map Visualization Side */}
        <div className="flex-grow bg-slate-100 dark:bg-slate-900 relative min-h-[300px] overflow-hidden">
          <div className="absolute inset-0 opacity-20 dark:opacity-10 pointer-events-none">
            {/* Mock Map Background grid */}
            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>

          {/* Simulated Route */}
          <div className="absolute inset-0 p-12">
             <div className="w-full h-full relative">
                {/* Home Point */}
                <div className="absolute right-10 bottom-10 text-center">
                   <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-emerald-500/30">
                     🏠
                   </div>
                   <span className="text-[10px] font-bold text-slate-500 mt-1 block">Your Home</span>
                </div>

                {/* Truck Point */}
                <div 
                  className="absolute transition-all duration-1000 ease-linear"
                  style={{
                    left: `${request.status === RequestStatus.IN_TRANSIT ? progress : (currentStepIndex >= 2 ? 0 : -20)}%`,
                    top: `${request.status === RequestStatus.IN_TRANSIT ? (100 - progress) * 0.8 : (currentStepIndex >= 2 ? 20 : -20)}%`,
                    opacity: currentStepIndex >= 2 ? 1 : 0
                  }}
                >
                  <div className="text-center">
                    <div className="w-14 h-14 bg-slate-800 dark:bg-emerald-600 rounded-2xl flex items-center justify-center text-2xl shadow-xl animate-pulse">
                      🚛
                    </div>
                    <span className="text-[10px] font-bold text-emerald-500 mt-1 block">EcoTruck-02</span>
                  </div>
                </div>
                
                {request.status === RequestStatus.IN_TRANSIT && (
                  <div className="absolute top-4 right-4 bg-white/90 dark:bg-slate-800/90 px-3 py-2 rounded-lg text-xs font-bold text-emerald-600 shadow-sm border border-emerald-100 dark:border-emerald-800">
                    Arriving in {Math.ceil((100 - progress) / 10)} mins
                  </div>
                )}
             </div>
          </div>
          
          <button 
            onClick={onClose}
            className="absolute top-4 left-4 p-2 bg-white/90 dark:bg-slate-800/90 rounded-full text-slate-600 dark:text-slate-300 shadow-md hover:scale-110 transition-transform"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        {/* Details Side */}
        <div className="w-full md:w-80 p-8 border-l border-slate-100 dark:border-slate-700 overflow-y-auto">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Pickup Status</h2>
          
          <div className="space-y-8 relative">
            {/* Connector Line */}
            <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-slate-200 dark:bg-slate-700 -z-10"></div>
            
            {steps.map((step, idx) => {
              const isPast = idx < currentStepIndex;
              const isCurrent = idx === currentStepIndex;
              
              return (
                <div key={idx} className="flex items-start gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-4 ${
                    isPast ? 'bg-emerald-500 border-emerald-100 dark:border-emerald-900/30 text-white' : 
                    isCurrent ? 'bg-white dark:bg-slate-800 border-emerald-500 text-emerald-500 animate-pulse' : 
                    'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
                  }`}>
                    {isPast ? (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    ) : idx + 1}
                  </div>
                  <div>
                    <p className={`font-bold text-sm ${isCurrent ? 'text-emerald-500' : 'text-slate-700 dark:text-slate-300'}`}>
                      {step.label}
                    </p>
                    {isCurrent && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {request.status === RequestStatus.PENDING && "Waiting for municipal approval."}
                        {request.status === RequestStatus.APPROVED && "Request approved. Dispatching vehicle."}
                        {request.status === RequestStatus.ASSIGNED && "EcoTruck-02 is preparing for departure."}
                        {request.status === RequestStatus.IN_TRANSIT && "Collection in progress. ETA 8 mins."}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {request.driverInfo && (
            <div className="mt-10 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Your Eco-Warrior</p>
               <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-lg">👷</div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{request.driverInfo.name}</p>
                    <p className="text-xs text-slate-500">{request.driverInfo.vehicleNo}</p>
                  </div>
               </div>
               <button className="w-full mt-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 transition-colors">
                  Contact Driver
               </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrackingView;
