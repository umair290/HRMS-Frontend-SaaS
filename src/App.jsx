import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import AppLayout from './components/layout/AppLayout';
import { AuthGuard, RoleGuard, ModuleGuard } from './components/layout/Guards';

import Login from './pages/auth/Login';
import Dashboard from './pages/dashboard/Dashboard';
import ChangePassword from './pages/settings/ChangePassword';
import CompanySettings from './pages/settings/CompanySettings';
import Companies from './pages/platform/Companies';
import ModuleConfig from './pages/platform/ModuleConfig';
import PlatformUsers from './pages/platform/Users';
import DataImport from './pages/platform/DataImport';
import AuditLog from './pages/platform/AuditLog';
import Branding from './pages/company/Branding';
import Employees from './pages/hr/Employees';
import Departments from './pages/hr/Departments';
import Attendance from './pages/hr/Attendance';
import Shifts from './pages/hr/Shifts';
import Leave from './pages/hr/Leave';
import Overtime from './pages/hr/Overtime';
import Analytics from './pages/hr/Analytics';
import Payroll from './pages/payroll/Payroll';
import CommissionSlabs from './pages/payroll/CommissionSlabs';
import Allowances from './pages/payroll/Allowances';
import Increments from './pages/payroll/Increments';
import Penalties from './pages/payroll/Penalties';
import Reports from './pages/hr/Reports';
import Devices from './pages/settings/Devices';
import MyProfile from './pages/ess/MyProfile';
import MyAttendance from './pages/ess/MyAttendance';
import MyPayslips from './pages/ess/MyPayslips';

export default function App() {
  const { user } = useAuth();
  if (user && user.mustChangePassword) {
    return <Routes>
      <Route path="/settings/password" element={<AuthGuard><ChangePassword forced /></AuthGuard>} />
      <Route path="*" element={<Navigate to="/settings/password" />} />
    </Routes>;
  }
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route element={<AuthGuard><AppLayout /></AuthGuard>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/settings/password" element={<ChangePassword />} />

        {/* Platform */}
        <Route path="/platform/companies" element={<RoleGuard minRole="super_admin"><Companies /></RoleGuard>} />
        <Route path="/platform/modules" element={<RoleGuard minRole="super_admin"><ModuleConfig /></RoleGuard>} />
        <Route path="/platform/users" element={<RoleGuard minRole="super_admin"><PlatformUsers /></RoleGuard>} />
        <Route path="/platform/import" element={<RoleGuard minRole="super_admin"><DataImport /></RoleGuard>} />
        <Route path="/platform/audit" element={<RoleGuard minRole="super_admin"><AuditLog /></RoleGuard>} />

        {/* Company */}
        <Route path="/company/branding" element={<RoleGuard minRole="company_admin"><Branding /></RoleGuard>} />
        <Route path="/company/users" element={<RoleGuard minRole="company_admin"><PlatformUsers /></RoleGuard>} />
        <Route path="/company/settings" element={<RoleGuard minRole="company_admin"><CompanySettings /></RoleGuard>} />
        <Route path="/company/audit" element={<RoleGuard minRole="company_admin"><AuditLog /></RoleGuard>} />

        {/* ESS */}
        <Route path="/ess/profile" element={<MyProfile />} />
        <Route path="/ess/attendance" element={<MyAttendance />} />
        <Route path="/ess/payslips" element={<MyPayslips />} />

        {/* HR */}
        <Route path="/hr/employees" element={<ModuleGuard moduleKey="employees"><RoleGuard minRole="hr"><Employees /></RoleGuard></ModuleGuard>} />
        <Route path="/hr/departments" element={<ModuleGuard moduleKey="employees"><RoleGuard minRole="hr"><Departments /></RoleGuard></ModuleGuard>} />
        <Route path="/hr/attendance" element={<ModuleGuard moduleKey="attendance"><RoleGuard minRole="hr"><Attendance /></RoleGuard></ModuleGuard>} />
        <Route path="/hr/shifts" element={<ModuleGuard moduleKey="shifts"><RoleGuard minRole="hr"><Shifts /></RoleGuard></ModuleGuard>} />
        <Route path="/hr/leave" element={<ModuleGuard moduleKey="leave"><Leave /></ModuleGuard>} />
        <Route path="/hr/overtime" element={<ModuleGuard moduleKey="overtime"><RoleGuard minRole="hr"><Overtime /></RoleGuard></ModuleGuard>} />
        <Route path="/hr/analytics" element={<RoleGuard minRole="hr"><Analytics /></RoleGuard>} />

        {/* Payroll */}
        <Route path="/payroll/run" element={<ModuleGuard moduleKey="payroll"><RoleGuard minRole="hr"><Payroll /></RoleGuard></ModuleGuard>} />
        <Route path="/payroll/increments" element={<ModuleGuard moduleKey="payroll"><RoleGuard minRole="hr"><Increments /></RoleGuard></ModuleGuard>} />
        <Route path="/payroll/penalties" element={<ModuleGuard moduleKey="payroll"><RoleGuard minRole="hr"><Penalties /></RoleGuard></ModuleGuard>} />
        <Route path="/payroll/commission-slabs" element={<ModuleGuard moduleKey="payroll"><RoleGuard minRole="hr"><CommissionSlabs /></RoleGuard></ModuleGuard>} />
        <Route path="/payroll/allowances" element={<ModuleGuard moduleKey="payroll"><RoleGuard minRole="hr"><Allowances /></RoleGuard></ModuleGuard>} />

        {/* Reports & Settings */}
        <Route path="/reports" element={<ModuleGuard moduleKey="reports"><RoleGuard minRole="hr"><Reports /></RoleGuard></ModuleGuard>} />
        <Route path="/settings/devices" element={<RoleGuard minRole="company_admin"><Devices /></RoleGuard>} />
      </Route>
      <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} />} />
    </Routes>
  );
}
