import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import type { ActiveTab } from '@/pages/DashboardPage';

interface Props {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
}

const Navbar: React.FC<Props> = ({ activeTab, onTabChange }) => {
  const { profile, signOut } = useAuth();
  const isServiser = profile?.role === 'serviser' || profile?.role === 'super_admin';

  return (
    <nav className="bg-gray-800 border-b border-gray-700 p-4 sticky top-0 z-50 shadow-lg">
      <div className="container mx-auto flex justify-between items-center gap-4">
        <h1 className="text-xl font-bold text-indigo-400 flex items-center gap-2 shrink-0">
          🎮 PC Control 2.0
        </h1>
        <div className="flex items-center gap-3">
          <div className="flex gap-2">
            <button
              onClick={() => onTabChange('popravke')}
              className={`px-4 py-2 rounded-lg font-semibold transition shadow text-sm ${
                activeTab === 'popravke'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              🛠️ Popravke
            </button>
            <button
              onClick={() => onTabChange('reklamacije')}
              className={`px-4 py-2 rounded-lg font-semibold transition shadow text-sm ${
                activeTab === 'reklamacije'
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              📋 Reklamacije
            </button>
            {isServiser && (
              <button
                onClick={() => onTabChange('delovi')}
                className={`px-4 py-2 rounded-lg font-semibold transition text-sm ${
                  activeTab === 'delovi'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                📦 Evidencija Dijelova
              </button>
            )}
            {profile?.role === 'super_admin' && (
              <button
                onClick={() => onTabChange('registracija')}
                className={`px-4 py-2 rounded-lg font-semibold transition text-sm ${
                  activeTab === 'registracija'
                    ? 'bg-yellow-600 text-white shadow'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                👤 Registracija
              </button>
            )}
            {profile?.role === 'super_admin' && (
              <button
                onClick={() => onTabChange('osoblje')}
                className={`px-4 py-2 rounded-lg font-semibold transition text-sm ${
                  activeTab === 'osoblje'
                    ? 'bg-purple-600 text-white shadow'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                👥 Osoblje
              </button>
            )}
            {profile?.role === 'super_admin' && (
              <button
                onClick={() => onTabChange('zarada')}
                className={`px-4 py-2 rounded-lg font-semibold transition text-sm ${
                  activeTab === 'zarada'
                    ? 'bg-green-700 text-white shadow'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                💰 Zarada
              </button>
            )}
          </div>
          {profile && (
            <div className="hidden md:flex items-center gap-2 text-xs text-gray-400 border-l border-gray-700 pl-3">
              <span className="text-gray-200">{profile.full_name}</span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                profile.role === 'super_admin'
                  ? 'bg-yellow-900 text-yellow-300'
                  : profile.role === 'serviser'
                  ? 'bg-indigo-900 text-indigo-300'
                  : 'bg-emerald-900 text-emerald-300'
              }`}>
                {profile.role === 'super_admin' ? '⭐ Super Admin' : profile.role}
              </span>
            </div>
          )}
          <button
            onClick={signOut}
            className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded text-xs text-gray-300 transition"
          >
            Odjava
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
