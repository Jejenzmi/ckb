import { Menu, Bell, LogOut, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
}

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Administrator',
  MANAGER: 'Manager',
  STAFF: 'Staff Operasional',
};

const ROLE_BADGE: Record<string, string> = {
  ADMIN:   'bg-red-100 text-red-700 border border-red-200',
  MANAGER: 'bg-blue-100 text-blue-700 border border-blue-200',
  STAFF:   'bg-green-100 text-green-700 border border-green-200',
};

export default function Header({ onToggleSidebar }: HeaderProps) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <header className="bg-white border-b border-gray-100 flex items-center justify-between shadow-sm z-20 h-[60px] px-5 relative">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-lg hover:bg-ckb-teal-pale transition-colors text-gray-500 hover:text-ckb-teal"
        >
          <Menu size={19} />
        </button>

        {/* Logo in header */}
        <div className="flex items-center gap-3">
          <img src="/ckb-logo.png" alt="CKB" className="h-8 w-auto" />
          <div className="hidden sm:flex items-center gap-3">
            <div className="w-px h-5 bg-gray-200" />
            <div>
              <p className="text-ckb-dark font-bold text-sm leading-none">Container Management System</p>
              <p className="text-gray-400 text-[11px] mt-0.5">PT Cipta Krida Bahari — Integrated Logistics Services</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* Bell */}
        <button className="relative p-2 rounded-lg hover:bg-ckb-teal-pale transition-colors text-gray-400 hover:text-ckb-teal">
          <Bell size={17} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-ckb-teal rounded-full" />
        </button>

        <div className="w-px h-5 bg-gray-200 mx-1" />

        {/* User dropdown */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2.5 pl-1 pr-3 py-1.5 rounded-xl hover:bg-ckb-teal-pale transition-colors border border-transparent hover:border-ckb-teal/20"
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #006766, #007F7E)' }}
            >
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="text-left hidden md:block">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-semibold text-gray-800 leading-none">{user?.name}</p>
                <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider ${ROLE_BADGE[user?.role || ''] || 'bg-gray-100 text-gray-500'}`}>
                  {user?.role}
                </span>
              </div>
              <p className="text-[11px] text-gray-400 mt-0.5">{ROLE_LABELS[user?.role || ''] || user?.role}</p>
            </div>
            <ChevronDown size={13} className="text-gray-400 hidden md:block" />
          </button>

          {dropdownOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setDropdownOpen(false)} />
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 z-40 overflow-hidden">
                <div className="px-4 py-3.5" style={{ background: 'linear-gradient(135deg, #061922, #006766)' }}>
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-white font-bold text-sm">
                      {user?.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-white font-bold text-sm leading-none">{user?.name}</p>
                      <p className="text-ckb-teal-mid text-xs mt-0.5">{user?.email}</p>
                    </div>
                  </div>
                </div>
                <div className="p-2">
                  <div className="px-2 py-1.5 mb-1">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-ckb-teal-pale text-ckb-teal text-xs font-bold">
                      {ROLE_LABELS[user?.role || ''] || user?.role}
                    </span>
                  </div>
                  <button
                    onClick={() => { logout(); navigate('/login'); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
                  >
                    <LogOut size={15} />
                    Keluar dari Sistem
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
