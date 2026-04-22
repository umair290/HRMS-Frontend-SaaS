import { useState, useEffect } from 'react';

// ━━━ SVG ICON LIBRARY ━━━
const ICONS = {
  users: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
  building: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4',
  check: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
  key: 'M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z',
  chart: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  clipboard: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
  calendar: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
  bolt: 'M13 10V3L4 14h7v7l9-11h-7z',
  cash: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z',
  down: 'M13 17h8m0 0V9m0 8l-8-8-4 4-6-6',
  clock: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
  x: 'M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z',
  calc: 'M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z',
  eye: 'M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z',
  eyeOff: 'M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L6.59 6.59m7.532 7.532l3.29 3.29M3 3l18 18',
  doc: 'M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
};

function SvgIcon({ name, className = 'w-5 h-5' }) {
  const d = ICONS[name];
  if (!d) return null;
  return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}><path strokeLinecap="round" strokeLinejoin="round" d={d} /></svg>;
}

// ━━━ BADGE ━━━
const BADGE_STYLES = {
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-200', inactive: 'bg-gray-50 text-gray-500 ring-gray-200',
  terminated: 'bg-red-50 text-red-600 ring-red-200', present: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  absent: 'bg-red-50 text-red-600 ring-red-200', late: 'bg-amber-50 text-amber-700 ring-amber-200',
  half_day: 'bg-sky-50 text-sky-700 ring-sky-200', weekly_off: 'bg-violet-50 text-violet-600 ring-violet-200',
  leave: 'bg-indigo-50 text-indigo-600 ring-indigo-200', pending: 'bg-amber-50 text-amber-700 ring-amber-200',
  approved: 'bg-emerald-50 text-emerald-700 ring-emerald-200', rejected: 'bg-red-50 text-red-600 ring-red-200',
  draft: 'bg-gray-50 text-gray-500 ring-gray-200', processed: 'bg-blue-50 text-blue-600 ring-blue-200',
  paid: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  enterprise: 'bg-violet-50 text-violet-600 ring-violet-200', pro: 'bg-blue-50 text-blue-600 ring-blue-200',
  starter: 'bg-amber-50 text-amber-600 ring-amber-200', free: 'bg-gray-50 text-gray-500 ring-gray-200',
  super_admin: 'bg-rose-50 text-rose-600 ring-rose-200', company_admin: 'bg-violet-50 text-violet-600 ring-violet-200',
  hr: 'bg-blue-50 text-blue-600 ring-blue-200', supervisor: 'bg-amber-50 text-amber-600 ring-amber-200',
  employee: 'bg-gray-50 text-gray-500 ring-gray-200',
  salaried: 'bg-gray-50 text-gray-600 ring-gray-200', commissioned: 'bg-amber-50 text-amber-700 ring-amber-200',
  salaried_plus_commission: 'bg-sky-50 text-sky-700 ring-sky-200',
};

export function Badge({ status, children }) {
  const s = BADGE_STYLES[status] || 'bg-gray-50 text-gray-500 ring-gray-200';
  return <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${s}`}>
    {children || (status || '').replace(/_/g, ' ')}
  </span>;
}

// ━━━ STAT CARD (SVG icons, no emojis) ━━━
const STAT_ICONS = {
  users: 'users', building: 'building', check: 'check', key: 'key',
  chart: 'chart', clipboard: 'clipboard', calendar: 'calendar',
  bolt: 'bolt', cash: 'cash', down: 'down', clock: 'clock', x: 'x', calc: 'calc', doc: 'doc',
};

const STAT_COLORS = {
  blue: { bg: 'bg-blue-50', text: 'text-blue-500' },
  green: { bg: 'bg-emerald-50', text: 'text-emerald-500' },
  amber: { bg: 'bg-amber-50', text: 'text-amber-500' },
  red: { bg: 'bg-red-50', text: 'text-red-500' },
  violet: { bg: 'bg-violet-50', text: 'text-violet-500' },
  gray: { bg: 'bg-gray-100', text: 'text-gray-400' },
};

export function Stat({ label, value, sub, icon, color = 'gray' }) {
  const c = STAT_COLORS[color] || STAT_COLORS.gray;
  const iconName = STAT_ICONS[icon] || icon;
  return (
    <div className="card p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <span className="text-[12px] font-semibold text-gray-400 uppercase tracking-wide">{label}</span>
        {iconName && ICONS[iconName] && (
          <span className={`w-9 h-9 rounded-lg flex items-center justify-center ${c.bg} ${c.text}`}>
            <SvgIcon name={iconName} className="w-[18px] h-[18px]" />
          </span>
        )}
      </div>
      <p className="text-[28px] font-extrabold text-gray-900 leading-none tracking-tight">{value}</p>
      {sub && <p className="text-[12px] text-gray-400 mt-2">{sub}</p>}
    </div>
  );
}

// ━━━ DATA TABLE ━━━
export function DataTable({ columns, data, loading, empty = 'No records found', onRowClick }) {
  const [sort, setSort] = useState({ key: null, dir: 'asc' });

  if (loading) return (
    <div className="card overflow-hidden">
      <div className="px-5 py-3 border-b border-gray-100"><div className="skeleton h-4 w-32" /></div>
      {[1,2,3,4,5].map(i => <div key={i} className="flex gap-6 px-5 py-4 border-b border-gray-50">{[1,2,3,4].map(j => <div key={j} className="skeleton h-4 flex-1" />)}</div>)}
    </div>
  );

  const sorted = sort.key && data?.length ? [...data].sort((a, b) => {
    const av = a[sort.key], bv = b[sort.key];
    const c = typeof av === 'number' ? av - bv : String(av || '').localeCompare(String(bv || ''));
    return sort.dir === 'asc' ? c : -c;
  }) : (data || []);

  const toggleSort = k => setSort(s => ({ key: k, dir: s.key === k && s.dir === 'asc' ? 'desc' : 'asc' }));

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead><tr className="border-b border-gray-100 bg-gray-50/50">
            {columns.map(c => (
              <th key={c.key} onClick={() => !c.render && toggleSort(c.key)}
                className={`text-left px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 whitespace-nowrap ${!c.render ? 'cursor-pointer hover:text-gray-600 select-none' : ''}`}>
                {c.label}{sort.key === c.key && <span className="ml-1 text-blue-500">{sort.dir === 'asc' ? '\u2191' : '\u2193'}</span>}
              </th>
            ))}
          </tr></thead>
          <tbody>
            {sorted.length === 0 ? (
              <tr><td colSpan={columns.length} className="px-5 py-16 text-center">
                <SvgIcon name="clipboard" className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                <p className="text-gray-400 text-sm">{empty}</p>
              </td></tr>
            ) : sorted.map((row, i) => (
              <tr key={row.id || i} onClick={() => onRowClick?.(row)}
                className={`border-b border-gray-50 last:border-0 transition-colors ${onRowClick ? 'cursor-pointer hover:bg-blue-50/30' : 'hover:bg-gray-50/50'}`}>
                {columns.map(c => <td key={c.key} className="px-5 py-3.5 text-[13px] text-gray-700 whitespace-nowrap">{c.render ? c.render(row) : row[c.key]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sorted.length > 0 && <div className="px-5 py-2.5 border-t border-gray-100 text-[11px] text-gray-400">{sorted.length} record{sorted.length !== 1 && 's'}</div>}
    </div>
  );
}

// ━━━ MODAL ━━━
export function Modal({ open, onClose, title, wide, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[8vh] px-4 bg-black/25 backdrop-blur-[2px]" onClick={onClose}>
      <div className={`bg-white rounded-2xl shadow-2xl shadow-black/10 ${wide ? 'max-w-3xl' : 'max-w-lg'} w-full max-h-[82vh] flex flex-col animate-up`} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <h3 className="text-[15px] font-bold text-gray-900">{title}</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}

// ━━━ PAGE HEADER ━━━
export function PageHeader({ title, subtitle, actions, badge }) {
  return (
    <div className="flex items-start justify-between mb-7 animate-up">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-[22px] font-extrabold text-gray-900 tracking-tight">{title}</h1>
          {badge}
        </div>
        {subtitle && <p className="text-[13px] text-gray-400 mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>}
    </div>
  );
}

// ━━━ TOAST ━━━
export function Toast({ message, type = 'success', onClose }) {
  useEffect(() => { if (message) { const t = setTimeout(onClose, 4000); return () => clearTimeout(t); } }, [message]);
  if (!message) return null;
  const styles = { success: 'bg-emerald-600', error: 'bg-red-600', info: 'bg-blue-600', warning: 'bg-amber-500' };
  return (
    <div className={`fixed bottom-6 right-6 z-[60] ${styles[type]} text-white px-5 py-3 rounded-xl shadow-xl text-[13px] font-medium flex items-center gap-3 animate-slide max-w-sm`}>
      {message}
      <button onClick={onClose} className="ml-1 opacity-60 hover:opacity-100 flex-shrink-0">\u00d7</button>
    </div>
  );
}

// ━━━ PASSWORD INPUT with show/hide toggle ━━━
export function PasswordInput({ label, className = '', ...props }) {
  const [show, setShow] = useState(false);
  return (
    <div className={className}>
      {label && <label className="label">{label}</label>}
      <div className="relative">
        <input type={show ? 'text' : 'password'} className="input-field pr-10" {...props} />
        <button type="button" onClick={() => setShow(!show)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
          <SvgIcon name={show ? 'eyeOff' : 'eye'} className="w-[18px] h-[18px]" />
        </button>
      </div>
    </div>
  );
}
