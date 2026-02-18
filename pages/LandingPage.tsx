
import React from 'react';
import { Link } from 'react-router-dom';
import { TAGLINE } from '../constants';

const LandingPage: React.FC = () => {
  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 flex flex-col items-center text-center px-4">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -z-10 w-full max-w-4xl h-96 bg-emerald-400/10 blur-[100px] rounded-full"></div>
        
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-sm font-medium mb-8 animate-fade-in">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500"></span>
          Revolutionizing Municipal Waste
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-6 max-w-4xl leading-tight">
          Keep Your City Clean with <span className="text-emerald-600">Smart Pickup</span>
        </h1>
        
        <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 mb-10 max-w-2xl">
          {TAGLINE} Report dry, wet, or hazardous waste instantly. Track our fleet and contribute to a greener planet.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <Link 
            to="/register" 
            className="px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl shadow-xl shadow-emerald-500/20 transition-all hover:scale-105"
          >
            Get Started Free
          </Link>
          <a 
            href="#features" 
            className="px-8 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl transition-all hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            Learn More
          </a>
        </div>

        <div className="mt-16 relative w-full max-w-5xl rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden group">
          <img 
            src="https://picsum.photos/seed/waste/1200/600" 
            alt="EcoTrack Platform" 
            className="w-full h-auto object-cover grayscale-[20%] group-hover:grayscale-0 transition-all duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent"></div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-slate-50 dark:bg-slate-900/50 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Why Choose EcoTrack?</h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              We combine AI technology with efficient logistics to ensure waste management is no longer a burden for citizens.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'Smart Classification',
                desc: 'Upload a photo and let Gemini AI identify your waste type and provide disposal tips.',
                icon: '🤖',
                color: 'bg-blue-500/10'
              },
              {
                title: 'Live Tracking',
                desc: 'Monitor the status of your request in real-time. Know exactly when your waste is collected.',
                icon: '📍',
                color: 'bg-emerald-500/10'
              },
              {
                title: 'Admin Dashboard',
                desc: 'Powerful analytics for municipal authorities to optimize routes and manage requests.',
                icon: '📊',
                color: 'bg-amber-500/10'
              }
            ].map((feature, i) => (
              <div key={i} className="p-8 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-xl transition-all">
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-3xl mb-6 ${feature.color}`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{feature.title}</h3>
                <p className="text-slate-600 dark:text-slate-400">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof / Stats */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-4xl font-extrabold text-emerald-500 mb-2">10k+</div>
            <div className="text-slate-600 dark:text-slate-400 font-medium">Daily Pickups</div>
          </div>
          <div>
            <div className="text-4xl font-extrabold text-emerald-500 mb-2">99%</div>
            <div className="text-slate-600 dark:text-slate-400 font-medium">User Satisfaction</div>
          </div>
          <div>
            <div className="text-4xl font-extrabold text-emerald-500 mb-2">50+</div>
            <div className="text-slate-600 dark:text-slate-400 font-medium">Cities Enrolled</div>
          </div>
          <div>
            <div className="text-4xl font-extrabold text-emerald-500 mb-2">250k</div>
            <div className="text-slate-600 dark:text-slate-400 font-medium">Tons Recycled</div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
