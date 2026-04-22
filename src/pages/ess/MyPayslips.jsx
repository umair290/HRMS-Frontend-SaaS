import { useState, useEffect } from 'react';
import { Badge, DataTable, Modal, PageHeader } from '../../components/ui';
import api from '../../utils/api';

export default function MyPayslips() {
  const [slips, setSlips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);

  useEffect(() => { api.get('/ess/payslips').then(r => setSlips(r.data || [])).catch(() => {}).finally(() => setLoading(false)); }, []);

  const months = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div className="animate-up">
      <PageHeader title="My Payslips" subtitle="View your salary history" />
      <DataTable loading={loading} empty="No payslips available" onRowClick={r => setDetail(r)} columns={[
        { key: 'period', label: 'Period', render: r => <span className="font-semibold">{months[r.month]} {r.year}</span> },
        { key: 'basic_salary', label: 'Basic', render: r => <span className="font-mono text-[12px]">Rs {Number(r.basic_salary).toLocaleString()}</span> },
        { key: 'allowance_total', label: 'Allowances', render: r => <span className="font-mono text-[12px] text-blue-600">{r.allowance_total > 0 ? '+Rs ' + Number(r.allowance_total).toLocaleString() : '—'}</span> },
        { key: 'overtime_pay', label: 'OT', render: r => <span className="font-mono text-[12px]">{r.overtime_pay > 0 ? '+Rs ' + Number(r.overtime_pay).toLocaleString() : '—'}</span> },
        { key: 'deductions', label: 'Deductions', render: r => <span className="font-mono text-[12px] text-red-500">{r.deductions > 0 ? '-Rs ' + Number(r.deductions).toLocaleString() : '—'}</span> },
        { key: 'net_salary', label: 'Net Pay', render: r => <span className="font-mono text-[13px] font-bold">Rs {Number(r.net_salary).toLocaleString()}</span> },
        { key: 'status', label: 'Status', render: r => <Badge status={r.status} /> },
      ]} data={slips} />

      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail ? `Payslip — ${months[detail.month]} ${detail.year}` : ''} wide>
        {detail && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="card p-4">
                <p className="text-[11px] font-bold text-gray-400 uppercase mb-2">Earnings</p>
                <div className="space-y-2 text-[13px]">
                  <div className="flex justify-between"><span className="text-gray-500">Basic Salary</span><span className="font-mono">Rs {Number(detail.basic_salary).toLocaleString()}</span></div>
                  {(detail.allowance_breakdown || []).map((a, i) => (
                    <div key={i} className="flex justify-between"><span className="text-gray-500">{a.name}</span><span className="font-mono text-blue-600">+Rs {Number(a.amount).toLocaleString()}</span></div>
                  ))}
                  {detail.overtime_pay > 0 && <div className="flex justify-between"><span className="text-gray-500">Overtime</span><span className="font-mono">+Rs {Number(detail.overtime_pay).toLocaleString()}</span></div>}
                  {detail.commission_pay > 0 && <div className="flex justify-between"><span className="text-gray-500">Commission</span><span className="font-mono">+Rs {Number(detail.commission_pay).toLocaleString()}</span></div>}
                  <div className="flex justify-between font-bold border-t border-gray-100 pt-2"><span>Gross</span><span className="font-mono">Rs {Number(parseFloat(detail.basic_salary) + parseFloat(detail.allowance_total || 0) + parseFloat(detail.overtime_pay || 0) + parseFloat(detail.commission_pay || 0)).toLocaleString()}</span></div>
                </div>
              </div>
              <div className="card p-4">
                <p className="text-[11px] font-bold text-gray-400 uppercase mb-2">Deductions</p>
                <div className="space-y-2 text-[13px]">
                  {(detail.deduction_breakdown || []).map((d, i) => (
                    <div key={i} className="flex justify-between"><span className="text-gray-500">{d.name}</span><span className="font-mono text-red-500">-Rs {Number(d.amount).toLocaleString()}</span></div>
                  ))}
                  {(detail.deduction_breakdown || []).length === 0 && detail.deductions > 0 && (
                    <div className="flex justify-between"><span className="text-gray-500">Total Deductions</span><span className="font-mono text-red-500">-Rs {Number(detail.deductions).toLocaleString()}</span></div>
                  )}
                  <div className="flex justify-between font-bold border-t border-gray-100 pt-2"><span>Total Deducted</span><span className="font-mono text-red-500">-Rs {Number(detail.deductions).toLocaleString()}</span></div>
                </div>
              </div>
            </div>
            <div className="card p-5 text-center">
              <p className="text-[11px] font-bold text-gray-400 uppercase mb-1">Net Pay</p>
              <p className="text-[32px] font-extrabold text-gray-900">Rs {Number(detail.net_salary).toLocaleString()}</p>
              <Badge status={detail.status} />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
