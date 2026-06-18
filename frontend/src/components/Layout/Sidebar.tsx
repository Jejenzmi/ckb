import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Container, MapPin, ArrowLeftRight, Warehouse,
  Route, DollarSign, Building2, Ship, AlertTriangle, Users, ShieldCheck, FileBarChart2,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

interface NavItem {
  path: string;
  label: string;
  icon: React.ElementType;
}

interface NavGroup {
  group?: string;
  items: NavItem[];
  roles: string[];  // tampilkan grup ini hanya untuk role yang ada di array
}

const NAV_GROUPS: NavGroup[] = [
  {
    items: [{ path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
    roles: ['ADMIN', 'MANAGER', 'STAFF'],
  },
  {
    group: 'Operasional',
    items: [
      { path: '/movements', label: 'Container In/Out', icon: ArrowLeftRight },
      { path: '/storage',   label: 'Penyimpanan',      icon: Warehouse },
    ],
    roles: ['ADMIN', 'MANAGER', 'STAFF'],
  },
  {
    group: 'Keuangan',
    items: [
      { path: '/demurrages', label: 'Demurrage',  icon: AlertTriangle },
      { path: '/tariffs',    label: 'Tarif',      icon: DollarSign },
      { path: '/reports',    label: 'Laporan',    icon: FileBarChart2 },
    ],
    roles: ['ADMIN', 'MANAGER'],
  },
  {
    group: 'Master Data',
    items: [
      { path: '/containers',     label: 'Master Container', icon: Container },
      { path: '/locations',      label: 'Master Lokasi',    icon: MapPin },
      { path: '/shipping-lines', label: 'Shipping Line',    icon: Ship },
      { path: '/vendors',        label: 'Vendor',           icon: Building2 },
      { path: '/routes',         label: 'Route',            icon: Route },
    ],
    roles: ['ADMIN'],
  },
  {
    group: 'Administrasi',
    items: [
      { path: '/users', label: 'Manajemen Pengguna', icon: Users },
    ],
    roles: ['ADMIN'],
  },
];

interface SidebarProps { isOpen: boolean; }

export default function Sidebar({ isOpen }: SidebarProps) {
  const { user } = useAuthStore();
  const role = user?.role || '';

  const visibleGroups = NAV_GROUPS.filter((g) => g.roles.includes(role));

  return (
    <aside
      className={`${isOpen ? 'w-64' : 'w-[60px]'} flex flex-col transition-all duration-300 ease-in-out flex-shrink-0 relative`}
      style={{ background: 'linear-gradient(180deg, #061922 0%, #0A2132 70%, #061922 100%)' }}
    >
      {/* Top teal accent bar */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-ckb-teal" />

      {/* ── Logo ── */}
      <div className={`flex items-center border-b border-white/10 h-[60px] flex-shrink-0 ${isOpen ? 'px-4' : 'px-0 justify-center'}`}>
        {isOpen ? (
          <div className="flex items-center gap-3 min-w-0">
            <div className="bg-white rounded-lg p-1.5 flex-shrink-0 shadow">
              <img src="/ckb-logo.png" alt="CKB" className="h-7 w-auto object-contain" />
            </div>
            <div className="min-w-0">
              <p className="text-white font-black text-sm tracking-wider leading-none">CKB</p>
              <p className="text-ckb-teal-mid text-[10px] mt-0.5 whitespace-nowrap leading-none">Container Management</p>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg p-1 shadow">
            <img src="/ckb-logo.png" alt="CKB" className="h-7 w-auto object-contain" />
          </div>
        )}
      </div>

      {/* ── Role badge (expanded only) ── */}
      {isOpen && (
        <div className="px-4 py-2.5 border-b border-white/5">
          <div className="flex items-center gap-2">
            <ShieldCheck size={11} className="text-white/30 flex-shrink-0" />
            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider
              ${role === 'ADMIN' ? 'bg-red-900/60 text-red-300 border border-red-700/40'
              : role === 'MANAGER' ? 'bg-blue-900/60 text-blue-300 border border-blue-700/40'
              : 'bg-green-900/60 text-green-300 border border-green-700/40'}`}>
              {role}
            </span>
            <span className="text-white/30 text-[10px] truncate">{user?.name}</span>
          </div>
        </div>
      )}

      {/* ── Navigation ── */}
      <nav className="flex-1 py-3 overflow-y-auto overflow-x-hidden">
        <ul className="space-y-0.5 px-2">
          {visibleGroups.map((group, gi) => (
            <li key={gi}>
              {/* Group label */}
              {group.group && isOpen && (
                <p className="px-3 pt-3 pb-1 text-[9px] font-black text-white/25 uppercase tracking-[0.2em]">
                  {group.group}
                </p>
              )}
              {group.group && !isOpen && gi > 0 && (
                <div className="my-2 mx-3 border-t border-white/10" />
              )}

              {/* Nav items */}
              <ul className="space-y-0.5">
                {group.items.map(({ path, label, icon: Icon }) => (
                  <li key={path}>
                    <NavLink
                      to={path}
                      title={!isOpen ? label : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-lg text-[13px] font-medium
                         transition-all duration-150 group relative
                         ${isOpen ? 'px-3 py-2.5' : 'px-0 py-2.5 justify-center'}
                         ${isActive
                           ? 'bg-ckb-teal text-white shadow-teal-sm'
                           : 'text-white/50 hover:bg-white/8 hover:text-white/90'
                         }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && isOpen && (
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-white/60 rounded-r" />
                          )}
                          <Icon size={17} className="flex-shrink-0" />
                          {isOpen && <span className="truncate">{label}</span>}

                          {/* Tooltip (collapsed) */}
                          {!isOpen && (
                            <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-ckb-teal text-white text-xs
                                            rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none
                                            whitespace-nowrap z-50 transition-opacity shadow-teal">
                              {label}
                              <div className="absolute right-full top-1/2 -translate-y-1/2 border-[5px]
                                              border-transparent border-r-ckb-teal" />
                            </div>
                          )}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </nav>

      {/* ── Footer ── */}
      <div className="border-t border-white/10 flex-shrink-0 py-3 px-3">
        {isOpen ? (
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-ckb-teal-light animate-pulse flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-white/30 text-[10px] leading-none truncate">PT Cipta Krida Bahari</p>
              <p className="text-white/20 text-[10px] mt-0.5">v1.0.0</p>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-ckb-teal-light animate-pulse" />
          </div>
        )}
      </div>
    </aside>
  );
}
