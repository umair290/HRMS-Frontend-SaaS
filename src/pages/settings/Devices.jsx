import { useState, useEffect } from 'react';
import { Badge, DataTable, Modal, PageHeader, Toast } from '../../components/ui';
import api from '../../utils/api';
export default function Devices() {
  const [devs, setDevs] = useState([]);
  const [show, setShow] = useState(false);
  const [toast, setToast] = useState(null);
  const [f, setF] = useState({device_name:'',device_type:'biometric',serial_number:'',ip_address:'',location:''});
  const load = () => api.get('/devices').then(r=>setDevs(r.data)).catch(()=>{});
  useEffect(load,[]);
  const add = async () => { if(!f.device_name)return; const{data}=await api.post('/devices',f); setShow(false); setF({device_name:'',device_type:'biometric',serial_number:'',ip_address:'',location:''}); load(); setToast({message:`Device registered. Webhook: ${data.webhook_url}`,type:'success'}); };
  const processLogs = async () => { await api.post('/devices/process-logs',{}); setToast({message:'Logs processed',type:'success'}); };
  return (<div className="animate-up"><PageHeader title="Attendance Devices" subtitle="Biometric & RFID integration" actions={<div className="flex gap-2"><button className="btn-secondary" onClick={processLogs}>Process Logs</button><button className="btn-primary" onClick={()=>setShow(true)}>+ Add Device</button></div>}/>
    <div className="grid md:grid-cols-2 gap-4 mb-6">{devs.map(d=>(
      <div key={d.id} className="card p-5"><div className="flex justify-between mb-2"><div><h3 className="font-bold">{d.device_name}</h3><p className="text-[11px] text-gray-400">{d.location||'No location'}</p></div><Badge status={d.is_active?'active':'inactive'}/></div>
        <div className="text-[12px] text-gray-500 space-y-1"><div className="flex justify-between"><span>Type:</span><span className="capitalize font-medium">{d.device_type}</span></div>{d.ip_address&&<div className="flex justify-between"><span>IP:</span><span className="font-mono">{d.ip_address}</span></div>}<div className="flex justify-between"><span>Last Sync:</span><span>{d.last_sync_at?new Date(d.last_sync_at).toLocaleString():'Never'}</span></div></div>
        <div className="mt-3 pt-3 border-t border-gray-100"><button onClick={()=>{navigator.clipboard.writeText(window.location.origin+'/api/devices/webhook/'+d.id+'?key='+d.api_key);setToast({message:'Webhook URL copied',type:'info'});}} className="btn-ghost btn-sm">Copy Webhook URL</button></div>
      </div>))}{devs.length===0&&<p className="col-span-2 text-center py-12 text-gray-400 text-sm">No devices. Click "+ Add Device".</p>}</div>
    <div className="card p-5"><h3 className="font-bold text-sm mb-2">Integration Guide</h3><pre className="bg-gray-900 text-green-400 p-4 rounded-lg text-xs overflow-x-auto">{`POST /api/devices/webhook/{device_id}?key={api_key}
{"punches":[{"badge_number":"001","punch_time":"2025-04-07T09:00:00Z","direction":"in"}]}`}</pre><p className="text-[11px] text-gray-400 mt-2">ZKTeco, Hikvision, Suprema formats auto-detected.</p></div>
    <Modal open={show} onClose={()=>setShow(false)} title="Register Device"><div className="space-y-4">
      <div><label className="label">Name</label><input className="input-field" value={f.device_name} onChange={e=>setF({...f,device_name:e.target.value})} placeholder="Main Entrance"/></div>
      <div className="grid grid-cols-2 gap-3"><div><label className="label">Type</label><select className="input-field" value={f.device_type} onChange={e=>setF({...f,device_type:e.target.value})}><option value="biometric">Biometric</option><option value="rfid">RFID</option><option value="face">Face</option></select></div><div><label className="label">IP</label><input className="input-field" value={f.ip_address} onChange={e=>setF({...f,ip_address:e.target.value})} placeholder="192.168.1.100"/></div></div>
      <div><label className="label">Location</label><input className="input-field" value={f.location} onChange={e=>setF({...f,location:e.target.value})} placeholder="Main entrance, Floor 1"/></div>
      <button className="btn-primary w-full" onClick={add}>Register</button>
    </div></Modal>
    <Toast message={toast?.message} type={toast?.type} onClose={()=>setToast(null)}/>
  </div>);
}
