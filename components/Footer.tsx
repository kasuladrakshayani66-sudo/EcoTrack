
import React from 'react';
import { APP_NAME, TAGLINE } from '../constants';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-xl font-bold text-emerald-600 mb-4">{APP_NAME}</h3>
            <p className="text-slate-600 dark:text-slate-400 max-w-sm">
              {TAGLINE} We are dedicated to building a cleaner future through technology and citizen empowerment.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-white mb-4">Quick Links</h4>
            <ul className="space-y-2 text-slate-600 dark:text-slate-400 text-sm">
              <li><a href="#" className="hover:text-emerald-500 transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-emerald-500 transition-colors">How it Works</a></li>
              <li><a href="#" className="hover:text-emerald-500 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-emerald-500 transition-colors">Terms of Service</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-white mb-4">Contact</h4>
            <ul className="space-y-2 text-slate-600 dark:text-slate-400 text-sm">
              <li>support@ecotrack.com</li>
              <li>+1 (555) 000-1122</li>
              <li>Eco City, Municipal Corp HQ</li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 text-center text-slate-500 text-sm">
          &copy; {new Date().getFullYear()} {APP_NAME}. All rights reserved. Built for Vibathon.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
