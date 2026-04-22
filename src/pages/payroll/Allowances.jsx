import { useState, useEffect } from 'react';
import { DataTable, Modal, PageHeader, Toast } from '../../components/ui';
import api from '../../utils/api';

export default function Allowances() {
  const [types, setTypes] = useState([]);
  const [dedTypes, setDedTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [showDed, setShowDed] = useState(false);
  const [toast, setToast] = useState(null);
  const [f, setF] = useState({ name: '', description: '', is_taxable: false });
  const [df, setDf] = useState({ name: '', description: '', calc_method: 'fixed', default_amount: 0, default_rate: 0, is_mandatory: false });

  const load = () => { setLoading(true); Promise.all([api.get('/allowances/types').catch(()=>({data:[]})), api.get('/allowances/deduction-types').catch(()=>({data:[]}))])
    .then(([a,d])=>{setTypes(a.data);setDedTypes(d.data);}).finally(()=>setLoading(false)); };
  useEffect(load, []);

  const addType = async () => { if(!f.name) return; await api.post('/allowances/types', f); setShow(false); setF({name:'',description:'',is_taxable:false}); setToast({message:'Type created',type:'success'}); load(); };
  const addDed = async () => { if(!df.name) return; await api.post('/allowances/deduction-types', df); setShowDed(false); setDf({name:'',description:'',calc_method:'fixed',default_amount:0,default_rate:0,is_mandatory:false}); setToast({message:'Deduction type created',type:'success'}); load(); };
  const delType = async id => { await api.delete('/allowances/types/'+id); setToast({message:'Removed',type:'success'}); load(); };

  return (
    <div className="animate-up">
      <PageHeader title="Allowances & Deductions" subtitle="Define company-wide allowance and deduction categories" />

      <div className="grid lg:grid-cols-2 gap-6">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[14px] font-bold text-gray-800">Allowance Types</h3>
            <button className="btn-primary btn-sm" onClick={()=>setShow(true)}>+ Add</button>
          </div>
          <DataTable loading={loading} empty="No allowance types yet" columns={[
            {key:'name',label:'Name',render:r=><span className="font-semibold">{r.name}</span>},
            {key:'description',label:'Description',render:r=><span className="text-[12px] text-gray-500">{r.description||'—'}</span>},
            {key:'is_taxable',label:'Taxable',render:r=>r.is_taxable?<span className="text-amber-600 text-[11px] font-semibold">Yes</span>:<span className="text-gray-400 text-[11px]">No</span>},
            {key:'_',label:'',render:r=><button className="text-red-500 text-[12px] hover:underline" onClick={()=>delType(r.id)}>Remove</button>},
          ]} data={types}/>
          <p className="text-[11px] text-gray-400 mt-2">Examples: House Rent, Transport, Medical, Food, Phone, Fuel</p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[14px] font-bold text-gray-800">Deduction Types</h3>
            <button className="btn-primary btn-sm" onClick={()=>setShowDed(true)}>+ Add</button>
          </div>
          <DataTable loading={loading} empty="No deduction types yet" columns={[
            {key:'name',label:'Name',render:r=><span className="font-semibold">{r.name}</span>},
            {key:'calc_method',label:'Method',render:r=><span className="text-[12px] capitalize">{r.calc_method}</span>},
            {key:'default_amount',label:'Amount/Rate',render:r=>r.calc_method==='percentage'?<span className="font-mono text-[12px]">{r.default_rate}%</span>:<span className="font-mono text-[12px]">₨{Number(r.default_amount).toLocaleString()}</span>},
            {key:'is_mandatory',label:'Mandatory',render:r=>r.is_mandatory?<span className="text-red-600 text-[11px] font-semibold">Yes</span>:<span className="text-gray-400 text-[11px]">No</span>},
          ]} data={dedTypes}/>
          <p className="text-[11px] text-gray-400 mt-2">Examples: Provident Fund, EOBI, Tax, Loan EMI, Insurance</p>
        </div>
      </div>

      <Modal open={show} onClose={()=>setShow(false)} title="Add Allowance Type">
        <div className="space-y-4">
          <div><label className="label">Name</label><input className="input-field" value={f.name} onChange={e=>setF({...f,name:e.target.value})} placeholder="e.g. House Rent"/></div>
          <div><label className="label">Description</label><input className="input-field" value={f.description} onChange={e=>setF({...f,description:e.target.value})}/></div>
          <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={f.is_taxable} onChange={e=>setF({...f,is_taxable:e.target.checked})} className="w-4 h-4 accent-blue-600"/> Taxable allowance</label>
          <button className="btn-primary w-full" onClick={addType}>Create</button>
        </div>
      </Modal>

      <Modal open={showDed} onClose={()=>setShowDed(false)} title="Add Deduction Type">
        <div className="space-y-4">
          <div><label className="label">Name</label><input className="input-field" value={df.name} onChange={e=>setDf({...df,name:e.target.value})} placeholder="e.g. Provident Fund"/></div>
          <div><label className="label">Calculation Method</label><select className="input-field" value={df.calc_method} onChange={e=>setDf({...df,calc_method:e.target.value})}><option value="fixed">Fixed Amount</option><option value="percentage">Percentage of Basic</option></select></div>
          {df.calc_method==='fixed'?<div><label className="label">Default Amount</label><input className="input-field" type="number" value={df.default_amount} onChange={e=>setDf({...df,default_amount:+e.target.value})}/></div>
          :<div><label className="label">Default Rate (%)</label><input className="input-field" type="number" step="0.5" value={df.default_rate} onChange={e=>setDf({...df,default_rate:+e.target.value})}/></div>}
          <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={df.is_mandatory} onChange={e=>setDf({...df,is_mandatory:e.target.checked})} className="w-4 h-4 accent-blue-600"/> Mandatory for all employees</label>
          <button className="btn-primary w-full" onClick={addDed}>Create</button>
        </div>
      </Modal>
      <Toast message={toast?.message} type={toast?.type} onClose={()=>setToast(null)}/>
    </div>
  );
}
