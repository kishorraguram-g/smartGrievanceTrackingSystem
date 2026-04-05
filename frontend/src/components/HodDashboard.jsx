import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function HodDashboard() {
  const { apiClient, user } = useAuth();
  
  const [classes, setClasses] = useState([]);
  const [grievances, setGrievances] = useState([]);
  const [students, setStudents] = useState([]);
  
  const [activeTab, setActiveTab] = useState('grievances'); // grievances | classes | map

  const [newClass, setNewClass] = useState('');
  
  // Mapping Staff
  const [assignForm, setAssignForm] = useState({ class_id: '', staff_email: '' });

  // Mapping Students (Bulk)
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [targetClassBulk, setTargetClassBulk] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [classRes, grievRes, studRes] = await Promise.all([
        apiClient.get('/hod/classes'),
        apiClient.get('/hod/grievances'),
        apiClient.get('/hod/students')
      ]);
      setClasses(classRes.data);
      // Fetch details for each HOD grievance to show recent pings
      const detailedGrievances = await Promise.all(grievRes.data.map(async (g) => {
        const detail = await apiClient.get(`/grievances/${g._id}`);
        return { ...g, comments: detail.data.comments };
      }));
      setGrievances(detailedGrievances);
      setStudents(studRes.data);
    } catch (err) {
      toast.error('Failed to fetch data');
    }
  };

  const handleCreateClass = async (e) => {
    e.preventDefault();
    try {
      await apiClient.post('/hod/class', { name: newClass });
      toast.success('Class created');
      setNewClass('');
      fetchData();
    } catch (err) {
      toast.error('Failed to create class');
    }
  };

  const handleAssignStaff = async (e) => {
    e.preventDefault();
    try {
      await apiClient.put(`/hod/class/assign-staff`, { class_id: assignForm.class_id, staff_email: assignForm.staff_email });
      toast.success('Staff assigned to class');
      setAssignForm({ class_id: '', staff_email: '' });
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to assign staff');
    }
  };

  const handleBulkAssign = async () => {
    if(selectedStudents.length === 0) return toast.error('Select at least one student');
    if(!targetClassBulk) return toast.error('Select a class');
    try {
      await apiClient.put('/hod/student/assign-class-bulk', { class_id: targetClassBulk, student_ids: selectedStudents });
      toast.success('Students allocated/switched successfully');
      setSelectedStudents([]);
      fetchData();
    } catch(err) {
      toast.error('Failed to allocate students');
    }
  };

  const toggleStudent = (id) => {
    if(selectedStudents.includes(id)) {
      setSelectedStudents(selectedStudents.filter(sid => sid !== id));
    } else {
      setSelectedStudents([...selectedStudents, id]);
    }
  };

  const handleReassign = async (grievance_id, staff_email) => {
    if(!staff_email) return toast.error('Enter valid Staff Email');
    try {
      await apiClient.put(`/hod/grievance/reassign`, { grievance_id, staff_email });
      toast.success('Grievance reassigned');
      fetchData();
    } catch (err) {
      toast.error('Failed to reassign');
    }
  };

  const notifyStaffOnGrievance = async (grievance_id) => {
    const message = prompt("Enter specific notification message/ping for the assigned Staff:");
    if (!message) return;
    try {
      await apiClient.post(`/grievances/${grievance_id}/comments`, { message });
      toast.success(`Notification successfully sent to staff on grievance timeline!`);
    } catch (err) {
      toast.error('Failed to send notification');
    }
  };

  return (
    <div className="hod-dashboard">
      <div className="flex gap-4 mb-4" style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <button className={`btn-primary ${activeTab === 'grievances' ? '' : 'outline'}`} onClick={() => setActiveTab('grievances')}>Escalated Grievances</button>
        <button className={`btn-primary ${activeTab === 'classes' ? '' : 'outline'}`} onClick={() => setActiveTab('classes')}>Manage Classes</button>
        <button className={`btn-primary ${activeTab === 'students' ? '' : 'outline'}`} onClick={() => setActiveTab('students')}>Student Allocation</button>
      </div>

      {activeTab === 'grievances' && (
        <div className="card glass-panel" style={{ padding: '2rem', borderRadius: '1rem', background: 'var(--color-surface-bg)' }}>
          <h3>Department Grievances</h3>
          <div style={{ marginTop: '1rem', overflowX: 'auto' }}>
           <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
             <thead>
               <tr style={{ borderBottom: '2px solid var(--color-surface-border)' }}>
                 <th style={{ padding: '1rem' }}>Title</th>
                 <th style={{ padding: '1rem' }}>Student</th>
                 <th style={{ padding: '1rem' }}>Reason</th>
                 <th style={{ padding: '1rem' }}>Last Ping Sent</th>
                 <th style={{ padding: '1rem' }}>Status</th>
                 <th style={{ padding: '1rem' }}>Actions</th>
               </tr>
             </thead>
             <tbody>
               {grievances.map(g => (
                 <tr key={g._id} style={{ borderBottom: '1px solid var(--color-surface-border)' }}>
                   <td style={{ padding: '1rem' }}>{g.title}</td>
                   <td style={{ padding: '1rem' }}>
                       <span style={{ fontWeight: '500' }}>{g.student_id?.user_id?.name || 'Unknown'}</span>
                       <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{g.student_id?.user_id?.rollno || ''}</div>
                   </td>
                   <td style={{ padding: '1rem' }}>
                       <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', fontStyle: 'italic' }}>
                           {g.escalation_reason || 'N/A'}
                       </span>
                   </td>
                   <td style={{ padding: '1rem' }}>
                       {g.comments && g.comments.length > 0 ? (
                           <div style={{ fontSize: '0.8rem', color: 'var(--color-primary-brand)', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={g.comments[g.comments.length-1].message}>
                             {g.comments[g.comments.length-1].message}
                           </div>
                       ) : (
                           <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>No pings yet</span>
                       )}
                   </td>
                   <td style={{ padding: '1rem' }}>
                     <span className={`badge badge-${g.status.replace(/\s+/g, '-').toLowerCase()}`} style={{ padding: '0.2rem 0.5rem', borderRadius: '1rem', border: '1px solid currentColor' }}>
                       {g.status}
                     </span>
                   </td>
                   <td style={{ padding: '1rem' }}>{g.assigned_staff_id?.name || 'Unassigned'}</td>
                   <td style={{ padding: '1rem' }}>
                     <div style={{ display: 'flex', gap: '0.5rem' }}>
                       <button 
                            className="btn-primary outline" 
                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.875rem' }}
                            onClick={() => notifyStaffOnGrievance(g._id)}>
                           Ping Staff
                       </button>
                       <button 
                            className="btn-primary" 
                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.875rem' }}
                            onClick={() => {
                              const newStaff = prompt("Enter new Staff Email to reassign:");
                              if(newStaff) handleReassign(g._id, newStaff);
                            }}>
                           Reassign
                       </button>
                     </div>
                   </td>
                 </tr>
               ))}
               {grievances.length === 0 && <tr><td colSpan="5" style={{ padding: '1rem', textAlign: 'center' }}>No grievances found</td></tr>}
             </tbody>
           </table>
         </div>
        </div>
      )}

      {activeTab === 'classes' && (
        <div className="grid-2-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          <div className="card glass-panel" style={{ padding: '2rem', borderRadius: '1rem', background: 'var(--color-surface-bg)' }}>
            <h3>Create Class</h3>
            <form onSubmit={handleCreateClass} style={{ marginTop: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Class Name</label>
                <input type="text" className="form-input" value={newClass} onChange={e => setNewClass(e.target.value)} required />
              </div>
              <button type="submit" className="btn-primary">Create</button>
            </form>

            <h4 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Classes List</h4>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {classes.map(c => (
                <li key={c._id} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--color-surface-border)', display: 'flex', justifyContent: 'space-between' }}>
                  <span>{c.name}</span>
                  <span style={{color: 'var(--color-text-secondary)', fontSize: '0.875rem'}}>Staff: {c.assigned_staff_id?.name || 'None'}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card glass-panel" style={{ padding: '2rem', borderRadius: '1rem', background: 'var(--color-surface-bg)' }}>
            <h3>Map Staff to Class</h3>
            <form onSubmit={handleAssignStaff} style={{ marginTop: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Target Class</label>
                <select className="form-input" value={assignForm.class_id} onChange={e => setAssignForm({...assignForm, class_id: e.target.value})} required>
                  <option value="">Select a class...</option>
                  {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Staff Email</label>
                <input type="email" className="form-input" value={assignForm.staff_email} onChange={e => setAssignForm({...assignForm, staff_email: e.target.value})} required placeholder="Enter Staff Email..."/>
              </div>
              <button type="submit" className="btn-primary">Assign Staff</button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'students' && (
        <div className="card glass-panel" style={{ padding: '2rem', borderRadius: '1rem', background: 'var(--color-surface-bg)' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <h3>Student Allocation (Roll No Multi-Select)</h3>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Select multiple roll numbers from the dropdown by holding Ctrl (Windows) or Cmd (Mac).</p>
          </div>
          
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            <div className="form-group" style={{ flex: '1', minWidth: '250px' }}>
               <label className="form-label">Select Students (by Roll No)</label>
               <select 
                 className="form-input" 
                 multiple 
                 style={{ height: '200px' }}
                 onChange={(e) => {
                   const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
                   setSelectedStudents(selectedOptions);
                 }}
               >
                 {students.map(s => (
                   <option key={s._id} value={s._id}>
                     {s.rollno ? `${s.rollno} - ${s.name}` : `No Roll - ${s.name}`} (Currently: {s.class_name})
                   </option>
                 ))}
               </select>
               <small style={{ color: 'var(--color-text-secondary)', display: 'block', marginTop: '0.5rem' }}>
                 Hold Ctrl/Cmd to select multiple students. {selectedStudents.length} selected.
               </small>
            </div>

            <div className="form-group" style={{ flex: '1', minWidth: '250px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
               <label className="form-label">Target Class</label>
               <select className="form-input" value={targetClassBulk} onChange={e => setTargetClassBulk(e.target.value)}>
                 <option value="">Select Target Class...</option>
                 {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
               </select>
               
               <button className="btn-primary" onClick={handleBulkAssign} style={{ padding: '0.75rem 1.5rem', width: '100%' }}>
                 Allocate/Re-Allocate Selected to Class
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
