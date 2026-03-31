import { useAuth } from '../context/AuthContext';
import AdminDashboard from '../components/AdminDashboard';
import HodDashboard from '../components/HodDashboard';
import StaffDashboard from '../components/StaffDashboard';
import StudentDashboard from '../components/StudentDashboard';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <h2 className="page-title">Welcome back, {user?.name}</h2>
        <span className="badge" style={{ padding: '0.5rem 1rem', background: 'var(--color-primary-brand)', color: 'white', borderRadius: '1rem', textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 'bold' }}>
          {user?.role}
        </span>
      </div>

      {user?.role === 'admin' && <AdminDashboard />}
      {user?.role === 'hod' && <HodDashboard />}
      {user?.role === 'staff' && <StaffDashboard />}
      {user?.role === 'student' && <StudentDashboard />}
    </div>
  );
}