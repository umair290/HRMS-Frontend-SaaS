import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const I = {
  home: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0h4',
  building: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4',
  grid: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z',
  users: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
  upload: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12',
  people: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
  folder: 'M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z',
  clock: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
  refresh: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15',
  calendar: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
  bolt: 'M13 10V3L4 14h7v7l9-11h-7z',
  wallet: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z',
  chart: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  doc: 'M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  chip: 'M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z',
  paint: 'M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01',
  lock: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',
  logout: 'M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1',
  gift: 'M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7',
};

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: 'home' },
  // Super Admin
  { section: 'PLATFORM', superOnly: true },
  { to: '/platform/companies', label: 'Companies', icon: 'building', superOnly: true },
  { to: '/platform/modules', label: 'Modules', icon: 'grid', superOnly: true },
  { to: '/platform/users', label: 'User Accounts', icon: 'users', superOnly: true },
  { to: '/platform/import', label: 'Data Import', icon: 'upload', superOnly: true },
  { to: '/platform/audit', label: 'Audit Log', icon: 'doc', superOnly: true },
  // Company Admin
  { section: 'COMPANY', notSuper: true, minRole: 'company_admin' },
  { to: '/company/branding', label: 'Branding', icon: 'paint', minRole: 'company_admin', notSuper: true },
  { to: '/company/users', label: 'User Accounts', icon: 'users', minRole: 'company_admin', notSuper: true },
  { to: '/company/settings', label: 'Settings', icon: 'grid', minRole: 'company_admin', notSuper: true },
  { to: '/company/audit', label: 'Audit Log', icon: 'doc', minRole: 'company_admin', notSuper: true },
  // Self Service (all roles)
  { section: 'SELF SERVICE', notSuper: true },
  { to: '/ess/profile', label: 'My Profile', icon: 'people', notSuper: true },
  { to: '/ess/attendance', label: 'My Attendance', icon: 'clock', notSuper: true },
  { to: '/ess/payslips', label: 'My Payslips', icon: 'wallet', notSuper: true },
  // HR
  { section: 'HR MANAGEMENT', minRole: 'hr' },
  { to: '/hr/employees', label: 'Employees', icon: 'people', module: 'employees', minRole: 'hr' },
  { to: '/hr/departments', label: 'Departments', icon: 'folder', module: 'employees', minRole: 'hr' },
  { to: '/hr/attendance', label: 'Attendance', icon: 'clock', module: 'attendance', minRole: 'hr' },
  { to: '/hr/shifts', label: 'Shifts', icon: 'refresh', module: 'shifts', minRole: 'hr' },
  { to: '/hr/leave', label: 'Leave', icon: 'calendar', module: 'leave' },
  { to: '/hr/overtime', label: 'Overtime', icon: 'bolt', module: 'overtime', minRole: 'hr' },
  // Payroll
  { section: 'PAYROLL & FINANCE', minRole: 'hr' },
  { to: '/payroll/run', label: 'Payroll', icon: 'wallet', module: 'payroll', minRole: 'hr' },
  { to: '/payroll/increments', label: 'Increments', icon: 'chart', module: 'payroll', minRole: 'hr' },
  { to: '/payroll/penalties', label: 'Penalties', icon: 'bolt', module: 'payroll', minRole: 'hr' },
  { to: '/payroll/commission-slabs', label: 'Commission Slabs', icon: 'chart', module: 'payroll', minRole: 'hr' },
  { to: '/payroll/allowances', label: 'Allowances', icon: 'gift', module: 'payroll', minRole: 'hr' },
  // Analytics
  { section: 'ANALYTICS', minRole: 'hr' },
  { to: '/hr/analytics', label: 'Analytics', icon: 'chart', minRole: 'hr' },
  { to: '/reports', label: 'Reports', icon: 'doc', module: 'reports', minRole: 'hr' },
  // Integration
  { section: 'INTEGRATION', notSuper: true, minRole: 'company_admin' },
  { to: '/settings/devices', label: 'Devices', icon: 'chip', minRole: 'company_admin', notSuper: true },
];

function Icon({ name, className = 'w-[18px] h-[18px]' }) {
  return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}><path strokeLinecap="round" strokeLinejoin="round" d={I[name]} /></svg>;
}

export default function AppLayout() {
  const { user, branding, logout, hasModule, isMinRole } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const isSuper = user?.role === 'super_admin';
  const brandColor = branding?.primary_color || '#111827';
  const name = branding?.company_display_name || (isSuper ? 'HRMS Platform' : 'HRMS');

  const show = (item) => {
    if (item.superOnly && !isSuper) return false;
    if (item.notSuper && isSuper) return false;
    if (item.module && !isSuper && !hasModule(item.module)) return false;
    if (item.minRole && !isSuper && !isMinRole(item.minRole)) return false;
    return true;
  };

  return (
    <div className="min-h-screen flex bg-[#f7f8fa]">
      <aside className={`${collapsed ? 'w-[60px]' : 'w-[230px]'} flex-shrink-0 bg-white border-r border-gray-100 flex flex-col transition-all duration-200 ease-out`}>
        {/* Logo */}
        <div className={`h-[56px] flex items-center ${collapsed ? 'justify-center' : 'px-4'} border-b border-gray-100 flex-shrink-0`}>
          {branding?.logo_url && !collapsed ? (
            <img src={branding.logo_url} alt={name} className="h-8 max-w-[160px] object-contain" onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
          ) : null}
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-extrabold text-[13px] flex-shrink-0 ${branding?.logo_url && !collapsed ? 'hidden' : ''}`} style={{ background: brandColor }}>{name[0]}</div>
          {!collapsed && !branding?.logo_url && <span className="ml-2.5 font-extrabold text-[13px] text-gray-900 truncate">{name}</span>}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-0.5">
          {NAV.filter(show).map((item, idx) => {
            if (item.section) return !collapsed ? <div key={idx} className="pt-5 pb-1.5 px-2.5 text-[10px] font-bold text-gray-300 uppercase tracking-widest">{item.section}</div> : <div key={idx} className="pt-3 pb-1 mx-auto w-4 border-t border-gray-100" />;
            return (
              <NavLink key={item.to} to={item.to}
                className={({ isActive }) => `group flex items-center ${collapsed ? 'justify-center' : ''} gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-all ${isActive ? 'bg-gray-900 text-white shadow-sm' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'}`}>
                <Icon name={item.icon} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="p-2.5 border-t border-gray-100 space-y-0.5 flex-shrink-0">
          <NavLink to="/settings/password" className={({ isActive }) => `flex items-center ${collapsed ? 'justify-center' : ''} gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-all ${isActive ? 'bg-gray-100 text-gray-900' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}>
            <Icon name="lock" />{!collapsed && <span>Password</span>}
          </NavLink>
          <button onClick={() => { logout(); navigate('/login'); }} className={`w-full flex items-center ${collapsed ? 'justify-center' : ''} gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-red-400 hover:text-red-600 hover:bg-red-50 transition-all`}>
            <Icon name="logout" />{!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-[56px] bg-white border-b border-gray-100 flex items-center px-5 gap-4 flex-shrink-0">
          <button onClick={() => setCollapsed(!collapsed)} className="text-gray-400 hover:text-gray-600 transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d={collapsed ? 'M4 6h16M4 12h16M4 18h16' : 'M4 6h16M4 12h10M4 18h16'} /></svg>
          </button>
          <div className="flex-1" />
          {isSuper && <span className="text-[10px] font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded ring-1 ring-rose-200">PLATFORM ADMIN</span>}
          <div className="flex items-center gap-3">
            <div className="text-right leading-tight">
              <p className="text-[13px] font-semibold text-gray-800">{user?.name}</p>
              <p className="text-[11px] text-gray-400 capitalize">{user?.role?.replace(/_/g, ' ')}</p>
            </div>
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-[11px]" style={{ background: brandColor }}>
              {(user?.name || 'U').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6 lg:p-7"><Outlet /></main>
      </div>
    </div>
  );
}
