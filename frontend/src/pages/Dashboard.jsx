import { useAuth } from '../context/AuthContext';
import { Clock, CheckCircle, AlertTriangle, FileText, UserCircle, Plus } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();

  // Different stats depending on role
  const stats = [
    {
      label: 'Total Grievances',
      value: '24',
      icon: <FileText size={24} color="var(--color-primary-brand)" />,
      bg: 'rgba(99, 102, 241, 0.1)',
      role: ['student', 'advisor', 'hod', 'admin']
    },
    {
      label: 'Pending Resolution',
      value: '5',
      icon: <Clock size={24} color="var(--color-warning)" />,
      bg: 'rgba(245, 158, 11, 0.1)',
      role: ['student', 'advisor', 'hod', 'admin']
    },
    {
      label: 'Successfully Resolved',
      value: '18',
      icon: <CheckCircle size={24} color="var(--color-success)" />,
      bg: 'rgba(16, 185, 129, 0.1)',
      role: ['student', 'advisor', 'hod', 'admin']
    },
    {
      label: 'Escalated to HoD',
      value: '1',
      icon: <AlertTriangle size={24} color="var(--color-error)" />,
      bg: 'rgba(239, 68, 68, 0.1)',
      role: ['advisor', 'hod', 'admin']
    }
  ].filter(stat => stat.role.includes(user?.role));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.5rem' }}>
            Welcome back, {user?.name.split(' ')[0]} 
          </p>
        </div>
        
        {user?.role === 'student' && (
          <button className="btn-primary" style={{ width: 'auto', padding: '0.75rem 1.5rem' }}>
            <Plus size={20} /> New Grievance
          </button>
        )}
      </div>

      <div className="dashboard-cards">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="stat-icon" style={{ background: stat.bg }}>
              {stat.icon}
            </div>
            <div className="stat-info">
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: '2rem', background: 'var(--color-surface-bg)', border: '1px solid var(--color-surface-border)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={20} color="var(--color-primary-brand)" /> Recent Activity
        </h2>
        
        {/* Placeholder for table data that would come from the backend's automatic escalation engine */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-surface-border)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
                <th style={{ padding: '1rem 0', fontWeight: 500 }}>ID</th>
                <th style={{ padding: '1rem 0', fontWeight: 500 }}>Category</th>
                <th style={{ padding: '1rem 0', fontWeight: 500 }}>Date Submitted</th>
                <th style={{ padding: '1rem 0', fontWeight: 500 }}>Current Level</th>
                <th style={{ padding: '1rem 0', fontWeight: 500 }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {['Academic', 'Infrastructure'].map((cat, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--color-surface-border)', fontSize: '0.95rem' }}>
                  <td style={{ padding: '1rem 0', fontWeight: 600, color: 'var(--color-primary-brand)' }}>#GRV-00{i+1}</td>
                  <td style={{ padding: '1rem 0' }}>{cat}</td>
                  <td style={{ padding: '1rem 0', color: 'var(--color-text-secondary)' }}>Today, 10:30 AM</td>
                  <td style={{ padding: '1rem 0' }}>
                    <span style={{ background: 'var(--color-base)', padding: '0.25rem 0.75rem', borderRadius: '1rem', border: '1px solid var(--color-surface-border)', fontSize: '0.875rem' }}>
                      {i === 0 ? 'Advisor (L1)' : 'HoD (L2)'}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 0' }}>
                    <span style={{ 
                      color: i === 0 ? 'var(--color-warning)' : 'var(--color-error)',
                      display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 500
                    }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'currentColor' }}></div>
                      {i === 0 ? 'In Review' : 'Escalated'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
