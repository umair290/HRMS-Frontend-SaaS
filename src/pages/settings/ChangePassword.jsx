import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { PageHeader, Toast } from '../../components/ui';
export default function ChangePassword({ forced }) {
  const { changePassword, user } = useAuth();
  const nav = useNavigate();
  const isForced = forced || user?.mustChangePassword;
  const [cur,setCur]=useState('');const [pw,setPw]=useState('');const [pw2,setPw2]=useState('');
  const [err,setErr]=useState('');const [toast,setToast]=useState(null);const [busy,setBusy]=useState(false);
  const go = async e => { e.preventDefault(); if(pw.length<8)return setErr('Min 8 chars'); if(pw!==pw2)return setErr('No match'); setBusy(true);setErr('');
    try{await changePassword(isForced?'':cur,pw);setToast({message:'Updated',type:'success'});setTimeout(()=>nav('/dashboard'),1200);}catch(e){setErr(e.response?.data?.error||'Failed');}finally{setBusy(false);} };
  return (<div className={isForced?'max-w-md mx-auto mt-16':''}>
    {isForced&&<div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6"><p className="text-amber-800 text-sm font-semibold">Password change required</p><p className="text-amber-700 text-[12px] mt-1">Set a new password to continue.</p></div>}
    {!isForced&&<PageHeader title="Change Password" subtitle="Update your password"/>}
    <div className="card p-6 max-w-md"><form onSubmit={go} className="space-y-4">
      {!isForced&&<div><label className="label">Current Password</label><input type="password" value={cur} onChange={e=>setCur(e.target.value)} className="input-field" required/></div>}
      <div><label className="label">New Password</label><input type="password" value={pw} onChange={e=>setPw(e.target.value)} className="input-field" placeholder="Min 8 characters" required minLength={8}/></div>
      <div><label className="label">Confirm</label><input type="password" value={pw2} onChange={e=>setPw2(e.target.value)} className="input-field" required/></div>
      {err&&<p className="text-red-500 text-[12px]">{err}</p>}
      <button type="submit" disabled={busy} className="btn-primary w-full">{busy?'Updating...':'Update Password'}</button>
    </form></div>
    <Toast message={toast?.message} type={toast?.type} onClose={()=>setToast(null)}/>
  </div>);
}
