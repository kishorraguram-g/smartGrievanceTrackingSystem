import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function StaffDashboard() {
  const { apiClient } = useAuth();
  const [grievances, setGrievances] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await apiClient.get('/staff/grievances');
      setGrievances(res.data);
    } catch (err) {
      toast.error('Failed to load assigned grievances');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await apiClient.put(`/staff/grievance/${id}/status`, { status });
      toast.success('Status updated');
      fetchData();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="staff-dashboard card glass-panel" style={{ padding: '2rem', borderRadius: '1rem', background: 'var(--color-surface-bg)' }}>
      <h3>Assigned Grievances</h3>
      <div style={{ marginTop: '1rem', overflowX: 'auto' }}>
       <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
         <thead>
           <tr style={{ borderBottom: '2px solid var(--color-surface-border)' }}>
             <th style={{ padding: '1rem' }}>Title</th>
             <th style={{ padding: '1rem' }}>Student</th>
             <th style={{ padding: '1rem' }}>Status</th>
             <th style={{ padding: '1rem' }}>Date</th>
             <th style={{ padding: '1rem' }}>Update Status</th>
           </tr>
         </thead>
         <tbody>
           {grievances.map(g => (
             <tr key={g._id} style={{ borderBottom: '1px solid var(--color-surface-border)' }}>
               <td style={{ padding: '1rem' }}>{g.title}</td>
               <td style={{ padding: '1rem' }}>{g.student_id?.name || 'Unknown'}</td>
               <td style={{ padding: '1rem' }}>
                   <span style={{ fontWeight: '500', color: 'var(--color-primary-brand)' }}>{g.status}</span>
               </td>
               <td style={{ padding: '1rem' }}>{new Date(g.createdAt).toLocaleDateString()}</td>
               <td style={{ padding: '1rem' }}>
                  <select 
                    className="form-input" 
                    value={g.status} 
                    onChange={(e) => updateStatus(g._id, e.target.value)}
                    style={{ padding: '0.4rem', fontSize: '0.875rem' }}
                  >
                    <option value="Submitted">Submitted</option>
                    <option value="Received">Received</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
               </td>
             </tr>
           ))}
           {grievances.length === 0 && <tr><td colSpan="5" style={{ padding: '1rem', textAlign: 'center' }}>No assigned grievances</td></tr>}
         </tbody>
       </table>
     </div>
    </div>
  );
}
