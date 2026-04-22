import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Badge, Stat, DataTable } from '../../components/ui';
import api from '../../utils/api';

export default function Dashboard() {
  const { user, branding } = useAuth();
  const role = user?.role;
  if (role === 'super_admin') return <SuperDashboard />;
  if (role === 'company_admin') return <AdminDashboard branding={branding} user={user} />;
  if (role === 'hr') return <HRDashboard branding={branding} user={user} />;
  if (role === 'supervisor') return <SupervisorDashboard user={user} />;
  return <EmployeeDashboard user={user} />;
}

function SuperDashboard() {
  const [d, setD] = useState({ tenants: [], users: [] });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([api.get('/tenants').catch(() => ({ data: [] })), api.get('/users').catch(() => ({ data: [] }))])
      .then(([t, u]) => setD({ tenants: t.data, users: u.data })).finally(() => setLoading(false));
  }, []);
  const active = d.tenants.filter(t => t.is_active).length;
  const recent = d.users.filter(u => u.last_login_at).sort((a, b) => new Date(b.last_login_at) - new Date(a.last_login_at)).slice(0, 8);
  return (
    <div className="animate-up">
      <div className="mb-7"><h1 className="text-[24px] font-extrabold text-gray-900 tracking-tight">Platform Overview</h1><p className="text-[13px] text-gray-400 mt-0.5">System-wide metrics and activity</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        <Stat label="Companies" value={d.tenants.length} icon="building" color="blue" />
        <Stat label="Active" value={active} icon="check" color="green" sub={`${d.tenants.length - active} inactive`} />
        <Stat label="User Accounts" value={d.users.length} icon="key" color="violet" />
        <Stat label="Recent Logins" value={recent.length} icon="chart" color="amber" />
      </div>
      <div className="grid lg:grid-cols-2 gap-5">
        <div><h3 className="text-[14px] font-bold text-gray-800 mb-3">Companies</h3>
          <DataTable loading={loading} columns={[
            { key: 'name', label: 'Company', render: r => <span className="font-semibold">{r.name}</span> },
            { key: 'subscription_plan', label: 'Plan', render: r => <Badge status={r.subscription_plan} /> },
            { key: 'is_active', label: 'Status', render: r => <Badge status={r.is_active ? 'active' : 'inactive'} /> },
          ]} data={d.tenants} /></div>
        <div><h3 className="text-[14px] font-bold text-gray-800 mb-3">Recent Activity</h3>
          <DataTable loading={loading} empty="No activity" columns={[
            { key: 'name', label: 'User', render: r => <div><p className="font-semibold text-[13px]">{r.name}</p><p className="text-[11px] text-gray-400">{r.email}</p></div> },
            { key: 'role', label: 'Role', render: r => <Badge status={r.role} /> },
            { key: 'last_login_at', label: 'Last Login', render: r => <span className="text-[12px] text-gray-400">{r.last_login_at ? new Date(r.last_login_at).toLocaleDateString() : '—'}</span> },
          ]} data={recent} /></div>
      </div>
    </div>
  );
}

function AdminDashboard({ branding, user }) {
  const [s, setS] = useState({ emp: 0, users: 0, depts: 0, leaves: [] });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([
      api.get('/employees?limit=1').catch(() => ({ data: { pagination: { total: 0 } } })),
      api.get('/users').catch(() => ({ data: [] })),
      api.get('/departments').catch(() => ({ data: [] })),
      api.get('/leave/requests?status=pending').catch(() => ({ data: [] })),
    ]).then(([e, u, d, l]) => setS({
      emp: e.data.pagination?.total || e.data.data?.length || 0,
      users: Array.isArray(u.data) ? u.data.length : 0,
      depts: Array.isArray(d.data) ? d.data.length : 0,
      leaves: Array.isArray(l.data) ? l.data : [],
    })).finally(() => setLoading(false));
  }, []);
  return (
    <div className="animate-up">
      <div className="mb-7"><h1 className="text-[24px] font-extrabold text-gray-900 tracking-tight">{branding?.company_display_name || 'Company Dashboard'}</h1><p className="text-[13px] text-gray-400 mt-0.5">Welcome, {user?.name} — Company Administrator</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        <Stat label="Employees" value={s.emp} icon="users" color="blue" />
        <Stat label="Departments" value={s.depts} icon="building" color="violet" />
        <Stat label="User Accounts" value={s.users} icon="key" color="green" />
        <Stat label="Pending Leaves" value={s.leaves.length} icon="calendar" color="amber" />
      </div>
      {s.leaves.length > 0 && <div><h3 className="text-[14px] font-bold text-gray-800 mb-3">Pending Leave Requests</h3>
        <DataTable loading={loading} columns={[
          { key: 'employee_name', label: 'Employee', render: r => <span className="font-medium">{r.employee_name}</span> },
          { key: 'leave_type', label: 'Type', render: r => <span className="capitalize">{r.leave_type}</span> },
          { key: 'start_date', label: 'From' }, { key: 'end_date', label: 'To' },
          { key: 'status', label: 'Status', render: r => <Badge status={r.status} /> },
        ]} data={s.leaves} /></div>}
    </div>
  );
}

function HRDashboard({ branding, user }) {
  const [s, setS] = useState({ emp: 0, att: [], leaves: [], recent: [] });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    Promise.all([
      api.get('/employees?limit=1').catch(() => ({ data: { pagination: { total: 0 } } })),
      api.get('/attendance/daily?date=' + today).catch(() => ({ data: { data: [] } })),
      api.get('/leave/requests?status=pending').catch(() => ({ data: [] })),
    ]).then(([e, a, l]) => setS({
      emp: e.data.pagination?.total || e.data.data?.length || 0,
      att: a.data.data || a.data || [],
      leaves: Array.isArray(l.data) ? l.data : [],
    })).finally(() => setLoading(false));
  }, []);
  const present = s.att.filter(a => a.status === 'present' || a.status === 'late').length;
  return (
    <div className="animate-up">
      <div className="mb-7"><h1 className="text-[24px] font-extrabold text-gray-900 tracking-tight">HR Dashboard</h1><p className="text-[13px] text-gray-400 mt-0.5">Welcome, {user?.name}</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        <Stat label="Total Employees" value={s.emp} icon="users" color="blue" />
        <Stat label="Present Today" value={present} icon="check" color="green" />
        <Stat label="Absent Today" value={s.att.filter(a => a.status === 'absent').length} icon="x" color="red" />
        <Stat label="Pending Leaves" value={s.leaves.length} icon="calendar" color="amber" />
      </div>
      <div className="grid lg:grid-cols-2 gap-5">
        <div><h3 className="text-[14px] font-bold text-gray-800 mb-3">Today's Attendance</h3>
          <DataTable loading={loading} empty="No attendance data today" columns={[
            { key: 'employee_name', label: 'Employee', render: r => <span className="font-medium">{r.employee_name}</span> },
            { key: 'first_in', label: 'In', render: r => r.first_in ? new Date(r.first_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—' },
            { key: 'total_hours', label: 'Hours', render: r => <span className="font-mono text-[12px]">{r.total_hours || 0}h</span> },
            { key: 'status', label: 'Status', render: r => <Badge status={r.status} /> },
          ]} data={s.att.slice(0, 8)} /></div>
        <div><h3 className="text-[14px] font-bold text-gray-800 mb-3">Pending Leave Requests</h3>
          <DataTable loading={loading} empty="All caught up" columns={[
            { key: 'employee_name', label: 'Employee', render: r => <span className="font-medium">{r.employee_name}</span> },
            { key: 'leave_type', label: 'Type', render: r => <span className="capitalize">{r.leave_type}</span> },
            { key: 'start_date', label: 'From' },
            { key: 'status', label: 'Status', render: r => <Badge status={r.status} /> },
          ]} data={s.leaves.slice(0, 6)} /></div>
      </div>
    </div>
  );
}

function SupervisorDashboard({ user }) {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get('/leave/requests?status=pending').then(r => setLeaves(Array.isArray(r.data) ? r.data : []))
      .catch(() => {}).finally(() => setLoading(false));
  }, []);
  return (
    <div className="animate-up">
      <div className="mb-7"><h1 className="text-[24px] font-extrabold text-gray-900 tracking-tight">Supervisor Dashboard</h1><p className="text-[13px] text-gray-400 mt-0.5">Welcome, {user?.name}</p></div>
      <div className="grid grid-cols-2 gap-4 mb-7">
        <Stat label="Pending Approvals" value={leaves.length} icon="calendar" color="amber" />
        <Stat label="Your Role" value="Supervisor" icon="users" color="blue" />
      </div>
      <h3 className="text-[14px] font-bold text-gray-800 mb-3">Leave Requests Pending Your Approval</h3>
      <DataTable loading={loading} empty="No pending requests" columns={[
        { key: 'employee_name', label: 'Employee', render: r => <span className="font-medium">{r.employee_name}</span> },
        { key: 'leave_type', label: 'Type', render: r => <span className="capitalize">{r.leave_type}</span> },
        { key: 'start_date', label: 'From' }, { key: 'end_date', label: 'To' },
        { key: 'reason', label: 'Reason', render: r => <span className="text-[12px] text-gray-500">{r.reason || '—'}</span> },
      ]} data={leaves} />
    </div>
  );
}

function EmployeeDashboard({ user }) {
  const [profile, setProfile] = useState(null);
  const [att, setAtt] = useState([]);
  const [leave, setLeave] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const m = new Date().getMonth() + 1, y = new Date().getFullYear();
    Promise.all([
      api.get('/ess/profile').catch(() => ({ data: {} })),
      api.get(`/ess/attendance?month=${m}&year=${y}`).catch(() => ({ data: [] })),
      api.get('/ess/leave-balance').catch(() => ({ data: {} })),
    ]).then(([p, a, l]) => { setProfile(p.data); setAtt(Array.isArray(a.data) ? a.data : []); setLeave(l.data); })
      .finally(() => setLoading(false));
  }, []);
  const emp = profile?.employee;
  const present = att.filter(a => a.status === 'present' || a.status === 'late').length;
  const absent = att.filter(a => a.status === 'absent').length;
  return (
    <div className="animate-up">
      <div className="mb-7">
        <h1 className="text-[24px] font-extrabold text-gray-900 tracking-tight">Welcome, {user?.name}</h1>
        <p className="text-[13px] text-gray-400 mt-0.5">{emp ? `${emp.designation} — ${emp.department_name || ''}` : 'Employee Dashboard'}</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        <Stat label="Present This Month" value={present} icon="check" color="green" />
        <Stat label="Absent" value={absent} icon="x" color="red" />
        <Stat label="Leave Used" value={leave?.total_days_used || 0} icon="calendar" color="amber" sub={`${new Date().getFullYear()}`} />
        <Stat label="Basic Salary" value={emp ? `Rs ${Number(emp.basic_salary).toLocaleString()}` : '—'} icon="cash" color="blue" />
      </div>
      <h3 className="text-[14px] font-bold text-gray-800 mb-3">Recent Attendance</h3>
      <DataTable loading={loading} empty="No attendance records" columns={[
        { key: 'date', label: 'Date' },
        { key: 'first_in', label: 'In', render: r => r.first_in ? new Date(r.first_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—' },
        { key: 'last_out', label: 'Out', render: r => r.last_out ? new Date(r.last_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—' },
        { key: 'total_hours', label: 'Hours', render: r => <span className="font-mono text-[12px]">{r.total_hours || 0}h</span> },
        { key: 'status', label: 'Status', render: r => <Badge status={r.status} /> },
      ]} data={att.slice(0, 10)} />
    </div>
  );
}
