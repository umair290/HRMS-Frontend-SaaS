import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { PageHeader, Toast } from '../../components/ui';
import api from '../../utils/api';

export default function Branding() {
  const { branding } = useAuth();
  const [f, setF] = useState({
    company_display_name: '', primary_color: '#0f4c81', secondary_color: '#e8a838',
    logo_url: '', letterhead_url: '', footer_text: '',
    company_address: '', company_phone: '', company_email: '', company_registration: '',
  });
  const [toast, setToast] = useState(null);
  const [tab, setTab] = useState('identity');

  useEffect(() => {
    if (branding) setF(prev => ({
      ...prev,
      company_display_name: branding.company_display_name || '',
      primary_color: branding.primary_color || '#0f4c81',
      secondary_color: branding.secondary_color || '#e8a838',
      logo_url: branding.logo_url || '',
      letterhead_url: branding.letterhead_url || '',
      footer_text: branding.footer_text || '',
      company_address: branding.company_address || '',
      company_phone: branding.company_phone || '',
      company_email: branding.company_email || '',
      company_registration: branding.company_registration || '',
    }));
  }, [branding]);

  const save = async () => {
    try { await api.put('/branding', f); setToast({ message: 'Saved. Refresh to see changes.', type: 'success' }); }
    catch { setToast({ message: 'Failed to save', type: 'error' }); }
  };

  const tabs = [
    { key: 'identity', label: 'Company Identity' },
    { key: 'theme', label: 'Theme Colors' },
    { key: 'letterhead', label: 'Letterhead & Documents' },
    { key: 'preview', label: 'Preview' },
  ];

  return (
    <div className="animate-up">
      <PageHeader title="Branding & Documents" subtitle="Customize appearance, letterhead, and document templates" actions={<button className="btn-primary" onClick={save}>Save All Changes</button>} />

      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
        {tabs.map(t => <button key={t.key} onClick={() => setTab(t.key)} className={`px-4 py-2 text-[13px] font-semibold rounded-md transition-all ${tab === t.key ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}>{t.label}</button>)}
      </div>

      {/* Identity */}
      {tab === 'identity' && (
        <div className="card p-6 max-w-xl space-y-4">
          <div><label className="label">Company Display Name</label><input className="input-field" value={f.company_display_name} onChange={e => setF({ ...f, company_display_name: e.target.value })} /></div>
          <div><label className="label">Company Logo URL</label><input className="input-field" value={f.logo_url} onChange={e => setF({ ...f, logo_url: e.target.value })} placeholder="https://your-site.com/logo.png" />
            <p className="text-[11px] text-gray-400 mt-1">Upload to Imgur, Cloudinary, or your website. Recommended: 200x60px, PNG/SVG.</p>
          </div>
          <div><label className="label">Company Address</label><input className="input-field" value={f.company_address} onChange={e => setF({ ...f, company_address: e.target.value })} placeholder="123 Business St, City, Country" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Phone</label><input className="input-field" value={f.company_phone} onChange={e => setF({ ...f, company_phone: e.target.value })} /></div>
            <div><label className="label">Email</label><input className="input-field" value={f.company_email} onChange={e => setF({ ...f, company_email: e.target.value })} /></div>
          </div>
          <div><label className="label">Registration / License Number</label><input className="input-field" value={f.company_registration} onChange={e => setF({ ...f, company_registration: e.target.value })} placeholder="Business registration number" /></div>
        </div>
      )}

      {/* Theme */}
      {tab === 'theme' && (
        <div className="card p-6 max-w-xl space-y-5">
          <div>
            <label className="label">Primary Color</label>
            <div className="flex gap-3 items-center">
              <input type="color" value={f.primary_color} onChange={e => setF({ ...f, primary_color: e.target.value })} className="w-12 h-10 rounded-lg border border-gray-200 cursor-pointer p-0.5" />
              <input className="input-field flex-1" value={f.primary_color} onChange={e => setF({ ...f, primary_color: e.target.value })} />
            </div>
            <p className="text-[11px] text-gray-400 mt-1">Used for sidebar, headers, buttons, and payslip accents</p>
          </div>
          <div>
            <label className="label">Secondary / Accent Color</label>
            <div className="flex gap-3 items-center">
              <input type="color" value={f.secondary_color} onChange={e => setF({ ...f, secondary_color: e.target.value })} className="w-12 h-10 rounded-lg border border-gray-200 cursor-pointer p-0.5" />
              <input className="input-field flex-1" value={f.secondary_color} onChange={e => setF({ ...f, secondary_color: e.target.value })} />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <div className="flex-1 h-20 rounded-lg flex items-end p-3" style={{ background: f.primary_color }}>
              <span className="text-white/80 text-[10px] font-mono">{f.primary_color}</span>
            </div>
            <div className="flex-1 h-20 rounded-lg flex items-end p-3" style={{ background: f.secondary_color }}>
              <span className="text-white/80 text-[10px] font-mono">{f.secondary_color}</span>
            </div>
          </div>
        </div>
      )}

      {/* Letterhead */}
      {tab === 'letterhead' && (
        <div className="card p-6 max-w-xl space-y-5">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-[13px] text-blue-800 font-semibold">Company Letterhead for Payslips & Invoices</p>
            <p className="text-[12px] text-blue-600 mt-1">Upload a header image (your company letterhead) that will appear at the top of all generated payslips and invoices. This replaces the default company name header.</p>
          </div>

          <div>
            <label className="label">Letterhead Image URL</label>
            <input className="input-field" value={f.letterhead_url} onChange={e => setF({ ...f, letterhead_url: e.target.value })} placeholder="https://your-site.com/letterhead.png" />
            <p className="text-[11px] text-gray-400 mt-1">Recommended: 800px wide, PNG/JPG. This image will span the full width of the payslip header. Upload your existing company letterhead PDF/image to any hosting service.</p>
          </div>

          {f.letterhead_url && (
            <div className="border border-gray-200 rounded-lg p-2">
              <p className="text-[10px] text-gray-400 uppercase font-bold mb-2">Letterhead Preview</p>
              <img src={f.letterhead_url} alt="Letterhead" className="w-full rounded border border-gray-100" onError={e => { e.target.style.display = 'none'; }} />
            </div>
          )}

          <div>
            <label className="label">Document Footer Text</label>
            <textarea className="input-field" rows={2} value={f.footer_text} onChange={e => setF({ ...f, footer_text: e.target.value })} placeholder="This is a system-generated document and does not require a physical signature." />
          </div>
        </div>
      )}

      {/* Preview */}
      {tab === 'preview' && (
        <div className="space-y-5">
          {/* Sidebar Preview */}
          <div className="card p-5 max-w-sm">
            <p className="text-[10px] text-gray-400 uppercase font-bold mb-3">Sidebar Preview</p>
            <div className="rounded-xl border border-gray-200 overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
                {f.logo_url ? <img src={f.logo_url} alt="Logo" className="h-8 object-contain" onError={e => { e.target.style.display = 'none'; }} /> :
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-[13px]" style={{ background: f.primary_color }}>{(f.company_display_name || 'C')[0]}</div>}
                <span className="font-bold text-[13px]" style={{ color: f.primary_color }}>{f.company_display_name || 'Company'}</span>
              </div>
              {['Dashboard', 'Employees', 'Payroll'].map((item, i) => (
                <div key={item} className={`px-4 py-2.5 text-[13px] font-medium ${i === 0 ? 'text-white' : 'text-gray-500'}`} style={i === 0 ? { background: f.primary_color } : undefined}>{item}</div>
              ))}
            </div>
          </div>

          {/* Payslip Preview */}
          <div className="card p-5">
            <p className="text-[10px] text-gray-400 uppercase font-bold mb-3">Payslip Header Preview</p>
            <div className="border border-gray-200 rounded-lg p-4 max-w-2xl">
              {f.letterhead_url ? (
                <img src={f.letterhead_url} alt="Letterhead" className="w-full rounded mb-4" onError={e => { e.target.style.display = 'none'; }} />
              ) : (
                <div className="flex justify-between items-start pb-3 border-b-[3px] mb-4" style={{ borderColor: f.primary_color }}>
                  <div>
                    {f.logo_url && <img src={f.logo_url} alt="Logo" className="h-10 mb-2" onError={e => { e.target.style.display = 'none'; }} />}
                    <h2 className="text-xl font-bold" style={{ color: f.primary_color }}>{f.company_display_name || 'Company Name'}</h2>
                    {f.company_address && <p className="text-[11px] text-gray-500">{f.company_address}</p>}
                    {f.company_phone && <p className="text-[11px] text-gray-500">Tel: {f.company_phone} {f.company_email && '| ' + f.company_email}</p>}
                  </div>
                  <div className="text-right px-4 py-2 text-white text-sm font-bold" style={{ background: f.primary_color }}>
                    SALARY SLIP<br /><span className="font-normal text-[11px] opacity-80">April 2025</span>
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-2 text-[12px] bg-gray-50 p-3 rounded">
                <div className="flex justify-between"><span className="text-gray-400">Employee</span><span className="font-semibold">Ahmed Ali</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Code</span><span className="font-semibold">EMP-003</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Department</span><span className="font-semibold">Sales</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Designation</span><span className="font-semibold">Sales Director</span></div>
              </div>
            </div>
          </div>
        </div>
      )}

      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  );
}
