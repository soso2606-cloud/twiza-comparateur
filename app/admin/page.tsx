'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Home, Menu, X } from 'lucide-react';
import { OverviewTab } from './components/OverviewTab';
import { AdminBookingsTab } from './components/AdminBookingsTab';
import { AgencyVerificationTab } from './components/AgencyVerificationTab';
import { BlacklistValidationTab } from './components/BlacklistValidationTab';
import { SupportTab } from './components/SupportTab';
import { AssistantTab } from './components/AssistantTab';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const tabs = [
    { id: 'overview', label: "Vue d'ensemble" },
    { id: 'reservations', label: 'R\u00e9servations' },
    { id: 'verification', label: 'V\u00e9rification Agences' },
    { id: 'blacklist', label: 'Validation Blacklist' },
    { id: 'support', label: 'Support' },
    { id: 'assistant', label: 'Assistant IA' },
  ];

  return (
    <div className="flex h-screen bg-black text-white">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-black border-r border-amber-900/30 transition-all duration-300 flex flex-col`}
      >
        <div className="p-6 border-b border-amber-900/30">
          <h1 className="text-2xl font-light text-amber-500">
            {sidebarOpen ? 'Twiza' : 'T'}
          </h1>
        </div>

        <nav className="flex-1 p-4">
          <button className="w-full flex items-center space-x-3 px-4 py-3 rounded bg-amber-900/20 border border-amber-500/50 text-amber-500">
            <Home size={20} />
            {sidebarOpen && <span>Dashboard</span>}
          </button>
        </nav>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-4 border-t border-amber-900/30 hover:bg-amber-900/10 transition"
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto bg-gradient-to-br from-black to-gray-950">
        <div className="p-8">
          <h1 className="text-4xl font-light text-amber-500 mb-8">
            Dashboard Administrateur
          </h1>

          {/* Tabs */}
          <div className="flex space-x-1 mb-8 border-b border-amber-900/30 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-3 font-light border-b-2 transition whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-amber-500 text-amber-500'
                    : 'border-transparent text-gray-400 hover:text-amber-500'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Contenu reel, connecte a Supabase, dans un panneau clair */}
          <div className="rounded-lg bg-white/5 p-6 text-white">
            {activeTab === 'overview' && <OverviewTab />}
            {activeTab === 'reservations' && <AdminBookingsTab />}
            {activeTab === 'verification' && <AgencyVerificationTab />}
            {activeTab === 'blacklist' && <BlacklistValidationTab />}
            {activeTab === 'support' && <SupportTab />}
            {activeTab === 'assistant' && <AssistantTab />}
          </div>
        </div>

        <footer className="border-t border-amber-500/10 px-8 py-6 text-center text-xs text-gray-500">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/conditions-generales" className="hover:text-amber-300">CGV</Link>
            <span>&middot;</span>
            <Link href="/politique-confidentialite" className="hover:text-amber-300">Politique de confidentialit&eacute;</Link>
            <span>&middot;</span>
            <Link href="/agence/support" className="hover:text-amber-300">Support</Link>
          </div>
          <p className="mt-2">&copy; {new Date().getFullYear()} Twiza Mobility</p>
        </footer>
      </div>
    </div>
  );
}
