import { useState, useEffect } from 'react';
import { PageHeader, Toast } from '../../components/ui';
import api from '../../utils/api';

const EMPTY = { min_sales: 0, max_sales: '', commission_amount: 0, is_final_stage: false };

export default function CommissionSlabs() {
  const [groups, setGroups] = useState([]);
  const [depts, setDepts] = useState([]);
  const [active, setActive] = useState(null);
  const [slabs, setSlabs] = useState([]);
  const [gName, setGName] = useState('');
  const [deptId, setDeptId] = useState('');
  const [errors, setErrors] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [calcSales, setCalcSales] = useState('');
  const [calcResult, setCalcResult] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => { api.get('/commission-slabs').then(r => setGroups(r.data.groups || [])); api.get('/departments').then(r => setDepts(r.data)).catch(() => {}); }, []);

  const loadGroup = g => { setActive(g.slab_group); setGName(g.slab_group); setDeptId(g.department_id || ''); setSlabs(g.slabs.map(s => ({ min_sales: +s.min_sales, max_sales: s.max_sales != null ? +s.max_sales : '', commission_amount: +s.commission_amount, is_final_stage: s.is_final_stage }))); setErrors([]); setSaved(false); setCalcResult(null); };
  const newGroup = () => { setActive('__new__'); setGName(''); setDeptId(''); setSlabs([{ ...EMPTY }]); setErrors([]); setSaved(false); };
  const addRow = () => { const l = slabs[slabs.length - 1]; setSlabs([...slabs, { min_sales: l?.max_sales !== '' ? +l.max_sales : (+l?.min_sales || 0) + 1000, max_sales: '', commission_amount: 0, is_final_stage: false }]); };
  const removeRow = i => { if (slabs.length <= 1) return; setSlabs(slabs.filter((_, j) => j !== i)); };
  const update = (i, k, v) => { const u = [...slabs]; u[i][k] = k === 'is_final_stage' ? v : (v === '' ? '' : +v || 0); setSlabs(u); setSaved(false); };

  const save = async () => {
    if (!gName.trim()) return setErrors([{ index: -1, error: 'Group name required' }]);
    setSaving(true);
    try {
      const { data } = await api.post('/commission-slabs/validate', { slabs: slabs.map(s => ({ ...s, max_sales: s.max_sales === '' ? null : s.max_sales })) });
      if (!data.valid) { setErrors(data.errors); setSaving(false); return; }
      await api.post('/commission-slabs/bulk', { slab_group: gName.trim(), department_id: deptId || null, slabs: slabs.map(s => ({ ...s, max_sales: s.max_sales === '' ? null : s.max_sales })) });
      setSaved(true); setErrors([]); const { data: d } = await api.get('/commission-slabs'); setGroups(d.groups || []);
    } catch (e) { setErrors([{ index: -1, error: e.response?.data?.error || 'Failed' }]); }
    setSaving(false);
  };

  const calc = async () => {
    if (!calcSales || !gName) return;
    try { const { data } = await api.post('/commission-slabs/calculate', { sales_amount: +calcSales, slab_group: gName }); setCalcResult(data); } catch { setCalcResult({ error: 'Failed' }); }
  };

  return (
    <div className="animate-up">
      <PageHeader title="Commission Slabs" subtitle="Milestone-based fixed commission rules" actions={<button className="btn-primary" onClick={newGroup}>+ New Group</button>} />

      <div className="flex gap-2 mb-6 flex-wrap">
        {groups.map(g => <button key={g.slab_group} onClick={() => loadGroup(g)} className={`px-4 py-2 text-[13px] font-semibold rounded-lg border transition-all ${active === g.slab_group ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}>{g.slab_group}{g.department_name && <span className="ml-1 opacity-60 text-[10px]">({g.department_name})</span>}</button>)}
        {groups.length === 0 && !active && <p className="text-sm text-gray-400">No slab groups. Click "+ New Group".</p>}
      </div>

      {active && (
        <div className="card p-5">
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div><label className="label">Group Name</label><input className="input-field" value={gName} onChange={e => setGName(e.target.value)} placeholder="Sales Team A" /></div>
            <div><label className="label">Department</label><select className="input-field" value={deptId} onChange={e => setDeptId(e.target.value)}><option value="">All</option>{depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
          </div>

          {errors.filter(e => e.index === -1).map((e, i) => <div key={i} className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-red-700 text-sm">{e.error}</div>)}

          <div className="card overflow-hidden mb-4">
            <table className="w-full text-sm">
              <thead><tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-4 py-2.5 text-[11px] font-bold text-gray-400 uppercase w-10">#</th>
                <th className="text-left px-4 py-2.5 text-[11px] font-bold text-gray-400 uppercase">{"Min Sales (≥)"}</th>
                <th className="text-left px-4 py-2.5 text-[11px] font-bold text-gray-400 uppercase">{"Max Sales (<)"}</th>
                <th className="text-left px-4 py-2.5 text-[11px] font-bold text-gray-400 uppercase">Commission (Fixed ₨)</th>
                <th className="text-center px-4 py-2.5 text-[11px] font-bold text-gray-400 uppercase">Final</th>
                <th className="px-2 w-8"></th>
              </tr></thead>
              <tbody>{slabs.map((s, i) => (
                <tr key={i} className={`border-b border-gray-50 ${errors.some(e => e.index === i) ? 'bg-red-50/50' : ''}`}>
                  <td className="px-4 py-2 text-gray-400 font-mono text-xs">{i + 1}</td>
                  <td className="px-4 py-2"><input type="number" className="input-field font-mono" value={s.min_sales} onChange={e => update(i, 'min_sales', e.target.value)} /></td>
                  <td className="px-4 py-2"><input type="number" className="input-field font-mono" value={s.max_sales} onChange={e => update(i, 'max_sales', e.target.value)} placeholder="∞" /></td>
                  <td className="px-4 py-2"><input type="number" className="input-field font-mono font-semibold" value={s.commission_amount} onChange={e => update(i, 'commission_amount', e.target.value)} /></td>
                  <td className="px-4 py-2 text-center"><input type="checkbox" checked={s.is_final_stage} onChange={e => update(i, 'is_final_stage', e.target.checked)} className="w-4 h-4 accent-amber-500" /></td>
                  <td className="px-2 py-2"><button onClick={() => removeRow(i)} className="text-red-400 hover:text-red-600 text-lg">×</button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>

          {errors.filter(e => e.index >= 0).map((e, i) => <div key={i} className="text-[12px] text-red-600 mb-1">Row {e.index + 1}: {e.error}</div>)}

          <div className="flex items-center gap-3 mt-4">
            <button className="btn-secondary" onClick={addRow}>+ Add Row</button>
            <div className="flex-1" />
            <button className={`${saved ? 'bg-emerald-600 text-white' : ''} btn-primary`} onClick={save} disabled={saving}>{saving ? 'Saving...' : saved ? 'Saved' : 'Save Slabs'}</button>
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-wide mb-3">Test Calculator</h3>
            <div className="flex gap-3 items-end">
              <div className="flex-1"><label className="label">Sales Amount</label><input type="number" className="input-field font-mono" value={calcSales} onChange={e => setCalcSales(e.target.value)} placeholder="Enter sales..." /></div>
              <button className="btn-primary" onClick={calc}>Calculate</button>
            </div>
            {calcResult && !calcResult.error && (
              <div className="mt-3 p-3 bg-white rounded-lg border border-gray-200">
                <p className="text-[12px] text-gray-400">Commission for ₨{Number(calcResult.sales_amount).toLocaleString()}</p>
                <p className="text-[28px] font-extrabold text-emerald-600 mt-1">₨{Number(calcResult.commission).toLocaleString()}</p>
                {calcResult.isCapped && <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded mt-1 inline-block">CAPPED — Final Stage</span>}
              </div>
            )}
          </div>
        </div>
      )}
      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  );
}
