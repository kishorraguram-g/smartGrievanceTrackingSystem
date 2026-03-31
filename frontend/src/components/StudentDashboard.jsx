import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function StudentDashboard() {
  const { apiClient, user } = useAuth();
  const [grievances, setGrievances] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await apiClient.get('/student/grievance');
      setGrievances(res.data);
    } catch (err) {
      toast.error('Failed to load your grievances');
    }
  };

  const escalateGrievance = async (id, reason) => {
    try {
      await apiClient.put(`/student/grievance/${id}/escalate`, { reason });
      toast.success('Grievance manually escalated to HOD');
      fetchData();
    } catch (err) {
      toast.error('Failed to escalate');
    }
  };

  return (
    <div className="student-dashboard">
      <div className="flex" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h3>My Grievances</h3>
        <Link to="/create-grievance" className="btn-primary" style={{ width: 'auto', padding: '0.5rem 1rem' }}>
          + Raise Grievance
        </Link>
      </div>

      <div className="card glass-panel" style={{ padding: '2rem', borderRadius: '1rem', background: 'var(--color-surface-bg)' }}>
        <div style={{ overflowX: 'auto' }}>
           <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
             <thead>
               <tr style={{ borderBottom: '2px solid var(--color-surface-border)' }}>
                 <th style={{ padding: '1rem' }}>Title</th>
                 <th style={{ padding: '1rem' }}>Category</th>
                 <th style={{ padding: '1rem' }}>Status</th>
                 <th style={{ padding: '1rem' }}>Assigned Staff</th>
                 <th style={{ padding: '1rem' }}>Actions</th>
               </tr>
             </thead>
             <tbody>
               {grievances.map(g => (
                 <tr key={g._id} style={{ borderBottom: '1px solid var(--color-surface-border)' }}>
                   <td style={{ padding: '1rem' }}>{g.title}</td>
                   <td style={{ padding: '1rem' }}>{g.category}</td>
                   <td style={{ padding: '1rem' }}>
                      <span style={{ fontWeight: '500', color: 'var(--color-primary-brand)' }}>{g.status}</span>
                   </td>
                   <td style={{ padding: '1rem' }}>{g.assigned_staff_id?.name || 'Unassigned'}</td>
                   <td style={{ padding: '1rem' }}>
                      {g.status !== 'Resolved' && g.status !== 'Closed' && g.status !== 'Escalated to HOD' && g.status !== 'Auto Escalated' ? (
                        <button 
                          className="btn-primary" 
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.875rem' }} 
                          onClick={() => {
                            const r = prompt('State your reason for manual escalation (e.g. Staff not acting):');
                            if(r) escalateGrievance(g._id, r);
                          }}
                        >
                          Escalate
                        </button>
                      ) : (
                         g.status === 'Resolved' ? (
                          <button 
                            className="btn-primary" 
                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.875rem', background: 'transparent', color: 'var(--color-primary-brand)', border: '1px solid var(--color-primary-brand)' }} 
                            onClick={() => {
                               const r = prompt('You are unsatisfied with the resolution. Why? (Reason for HOD):');
                               if(r) escalateGrievance(g._id, r);
                            }}
                          >
                            Unsatisfied? Escalate
                          </button>
                         ) : <span>Handled</span>
                      )}
                   </td>
                 </tr>
               ))}
               {grievances.length === 0 && <tr><td colSpan="5" style={{ padding: '1rem', textAlign: 'center' }}>No grievances submitted yet</td></tr>}
             </tbody>
           </table>
         </div>
      </div>
    </div>
  );
}
