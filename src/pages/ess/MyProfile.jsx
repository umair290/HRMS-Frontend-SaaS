import { useState, useEffect } from 'react';
import { Badge, Stat, PageHeader } from '../../components/ui';
import api from '../../utils/api';

export default function MyProfile() {
  const [data, setData] = useState(null);
  const [leave, setLeave] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/ess/profile').catch(() => ({ data: {} })),
      api.get('/ess/leave-balance').catch(() => ({ data: {} })),
    ]).then(([p, l]) => { setData(p.data); setLeave(l.data); }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="animate-pulse space-y-4"><div className="skeleton h-8 w-48" /><div className="skeleton h-40 w-full" /></div>;
  const emp = data?.employee;
  const als = data?.allowances || [];

  return (
    <div className="animate-up">
      <PageHeader title="My Profile" subtitle={emp ? `${emp.emp_code} — ${emp.designation}` : 'Employee profile'} />

      {!emp ? (
        <div className="card p-12 text-center text-gray-400">Your account is not linked to an employee record. Contact your admin.</div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-5">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-5">
            <div className="card p-5">
              <h3 className="text-[13px] font-bold text-gray-800 mb-4">Personal Information</h3>
              <div className="grid grid-cols-2 gap-y-3 gap-x-6 text-[13px]">
                {[
                  ['Full Name', `${emp.first_name} ${emp.last_name}`],
                  ['Employee Code', emp.emp_code],
                  ['Email', emp.email || '—'],
                  ['Phone', emp.phone || '—'],
                  ['Department', emp.department_name || '—'],
                  ['Designation', emp.designation || '—'],
                  ['Level', (emp.employee_level || '').replace(/_/g, ' ')],
                  ['Date of Joining', emp.date_of_joining || '—'],
                  ['National ID', emp.national_id || '—'],
                  ['Gender', emp.gender || '—'],
                  ['Status', null],
                ].map(([label, val]) => (
                  <div key={label} className="flex justify-between border-b border-gray-50 pb-2">
                    <span className="text-gray-400 font-medium">{label}</span>
                    {label === 'Status' ? <Badge status={emp.status} /> : <span className="text-gray-800 font-semibold text-right capitalize">{val}</span>}
                  </div>
                ))}
              </div>
            </div>

            {/* Bank Info */}
            <div className="card p-5">
              <h3 className="text-[13px] font-bold text-gray-800 mb-4">Bank Details</h3>
              <div className="grid grid-cols-2 gap-y-3 gap-x-6 text-[13px]">
                {[['Bank', emp.bank_name], ['Account', emp.bank_account], ['IBAN', emp.bank_iban]].map(([l, v]) => (
                  <div key={l} className="flex justify-between border-b border-gray-50 pb-2">
                    <span className="text-gray-400 font-medium">{l}</span><span className="text-gray-800 font-mono">{v || '—'}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Emergency */}
            <div className="card p-5">
              <h3 className="text-[13px] font-bold text-gray-800 mb-4">Emergency Contact</h3>
              <div className="grid grid-cols-2 gap-y-3 gap-x-6 text-[13px]">
                {[['Name', emp.emergency_contact_name], ['Phone', emp.emergency_contact_phone], ['Relation', emp.emergency_contact_relation]].map(([l, v]) => (
                  <div key={l} className="flex justify-between border-b border-gray-50 pb-2">
                    <span className="text-gray-400 font-medium">{l}</span><span className="text-gray-800">{v || '—'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            <div className="card p-5">
              <h3 className="text-[13px] font-bold text-gray-800 mb-3">Compensation</h3>
              <div className="text-[28px] font-extrabold text-gray-900">Rs {Number(emp.basic_salary).toLocaleString()}</div>
              <p className="text-[12px] text-gray-400 mt-1">Basic Salary / month</p>
              <div className="flex items-center gap-2 mt-2"><Badge status={emp.pay_type || 'salaried'} /></div>
            </div>

            {als.length > 0 && (
              <div className="card p-5">
                <h3 className="text-[13px] font-bold text-gray-800 mb-3">Allowances</h3>
                <div className="space-y-2">
                  {als.map((a, i) => (
                    <div key={i} className="flex justify-between text-[13px] border-b border-gray-50 pb-2">
                      <span className="text-gray-500">{a.name}</span>
                      <span className="font-mono font-semibold">Rs {Number(a.amount).toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-[13px] font-bold pt-1">
                    <span>Total</span>
                    <span className="font-mono">Rs {als.reduce((s, a) => s + parseFloat(a.amount), 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}

            {leave && (
              <div className="card p-5">
                <h3 className="text-[13px] font-bold text-gray-800 mb-3">Leave Used ({leave.year})</h3>
                {Object.keys(leave.used || {}).length === 0 ? (
                  <p className="text-[12px] text-gray-400">No leave taken this year</p>
                ) : (
                  <div className="space-y-2">
                    {Object.entries(leave.used).map(([type, days]) => (
                      <div key={type} className="flex justify-between text-[13px] border-b border-gray-50 pb-2">
                        <span className="text-gray-500 capitalize">{type}</span>
                        <span className="font-semibold">{days} day{days !== 1 ? 's' : ''}</span>
                      </div>
                    ))}
                    <div className="flex justify-between text-[13px] font-bold pt-1">
                      <span>Total</span><span>{leave.total_days_used} days</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
