import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const { apiClient } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [users, setUsers] = useState([]);
  
  const [newDept, setNewDept] = useState('');
  
  const [newUser, setNewUser] = useState({ name: '', email: '', rollno: '', password: '', role: 'student', department_id: '' });
  const [file, setFile] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [deptRes, usersRes] = await Promise.all([
        apiClient.get('/admin/department'),
        apiClient.get('/admin/users')
      ]);
      setDepartments(deptRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      toast.error('Failed to load admin data');
    }
  };

  const handleCreateDept = async (e) => {
    e.preventDefault();
    try {
      await apiClient.post('/admin/department', { name: newDept });
      toast.success('Department created');
      setNewDept('');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create department');
    }
  };

  const handleDeleteDept = async (id) => {
    if(!window.confirm('Delete this department?')) return;
    try {
      await apiClient.delete(`/admin/department/${id}`);
      toast.success('Department deleted');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete department');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await apiClient.post('/admin/user', newUser);
      toast.success('User created');
      setNewUser({ name: '', email: '', rollno: '', password: '', role: 'student', department_id: '' });
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create user');
    }
  };

  const handleBulkImport = async (e) => {
    e.preventDefault();
    if(!file) return toast.error('Please select a file');
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await apiClient.post('/admin/users/bulk', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success(res.data.message || 'Bulk import complete');
      setFile(null);
      fetchData();
    } catch(err) {
      toast.error(err.response?.data?.error || 'Failed to bulk import users');
    }
  }

  const handleDeleteUser = async (rollno) => {
    if(!rollno) return toast.error('User does not have a Roll No');
    if(!window.confirm(`Delete user with roll number ${rollno}?`)) return;
    try {
      await apiClient.delete(`/admin/user/${rollno}`);
      toast.success('User deleted');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete user');
    }
  };

  return (
    <div className="admin-dashboard">
      <div className="dashboard-cards glass-panel">
        <div className="stat-card">
          <div className="stat-info">
            <div className="stat-value">{departments.length}</div>
            <div className="stat-label">Departments</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-info">
            <div className="stat-value">{users.length}</div>
            <div className="stat-label">Total Users</div>
          </div>
        </div>
      </div>

      <div className="grid-2-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2rem' }}>
        <div className="card glass-panel" style={{ padding: '2rem', borderRadius: '1rem', background: 'var(--color-surface-bg)' }}>
          <h3>Create Department</h3>
          <form onSubmit={handleCreateDept} style={{ marginTop: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Department Name</label>
              <input type="text" className="form-input" value={newDept} onChange={e => setNewDept(e.target.value)} required />
            </div>
            <button type="submit" className="btn-primary">Create Department</button>
          </form>
          
          <h4 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Existing Departments</h4>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {departments.map(d => (
              <li key={d._id} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--color-surface-border)', display: 'flex', justifyContent: 'space-between' }}>
                <span>{d.name}</span>
                <button onClick={() => handleDeleteDept(d._id)} style={{ color: 'var(--color-error)', background: 'transparent', border: 'none', cursor: 'pointer' }}>Delete</button>
              </li>
            ))}
          </ul>
        </div>

        <div className="card glass-panel" style={{ padding: '2rem', borderRadius: '1rem', background: 'var(--color-surface-bg)' }}>
          <h3>Create User (Single)</h3>
          <form onSubmit={handleCreateUser} style={{ marginTop: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Name</label>
              <input type="text" className="form-input" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" className="form-input" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Roll No</label>
              <input type="text" className="form-input" value={newUser.rollno} onChange={e => setNewUser({...newUser, rollno: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input type="password" className="form-input" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-input" value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}>
                <option value="student">Student</option>
                <option value="staff">Staff</option>
                <option value="hod">HOD</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Department</label>
              <select className="form-input" value={newUser.department_id} onChange={e => setNewUser({...newUser, department_id: e.target.value})}>
                <option value="">Select Department (if applicable)</option>
                {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
            <button type="submit" className="btn-primary">Create User</button>
          </form>

          <hr style={{ margin: '2rem 0', borderColor: 'var(--color-surface-border)' }} />

          <h3>Bulk Create Users (Excel/CSV)</h3>
          <form onSubmit={handleBulkImport} style={{ marginTop: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Upload File (.xlsx, .csv)</label>
              <input type="file" className="form-input" accept=".xlsx, .csv, .xls" onChange={e => setFile(e.target.files[0])} required style={{ padding: '0.5rem' }} />
              <small style={{ color: 'var(--color-text-secondary)', display: 'block', marginTop: '0.5rem' }}>Rows should have: name, email, rollno, password, role</small>
            </div>
            <button type="submit" className="btn-primary">Import Users</button>
          </form>
        </div>
      </div>
      
      <div className="card glass-panel margin-top" style={{ padding: '2rem', borderRadius: '1rem', background: 'var(--color-surface-bg)', marginTop: '2rem' }}>
         <h3>All Users</h3>
         <div style={{ marginTop: '1rem', overflowX: 'auto' }}>
           <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
             <thead>
               <tr style={{ borderBottom: '2px solid var(--color-surface-border)' }}>
                 <th style={{ padding: '1rem' }}>Name</th>
                 <th style={{ padding: '1rem' }}>Roll No</th>
                 <th style={{ padding: '1rem' }}>Email</th>
                 <th style={{ padding: '1rem' }}>Role</th>
                 <th style={{ padding: '1rem' }}>Department</th>
                 <th style={{ padding: '1rem' }}>Actions</th>
               </tr>
             </thead>
             <tbody>
               {users.map(u => (
                 <tr key={u._id} style={{ borderBottom: '1px solid var(--color-surface-border)' }}>
                   <td style={{ padding: '1rem' }}>{u.name}</td>
                   <td style={{ padding: '1rem', fontWeight: 'bold' }}>{u.rollno || '-'}</td>
                   <td style={{ padding: '1rem' }}>{u.email}</td>
                   <td style={{ padding: '1rem', textTransform: 'capitalize' }}>{u.role}</td>
                   <td style={{ padding: '1rem' }}>{u.department_id?.name || 'N/A'}</td>
                   <td style={{ padding: '1rem' }}>
                      {u.rollno && u.role !== 'admin' && (
                        <button onClick={() => handleDeleteUser(u.rollno)} style={{ color: 'var(--color-error)', background: 'transparent', border: '1px solid var(--color-error)', borderRadius: '4px', padding: '0.2rem 0.5rem', cursor: 'pointer' }}>Delete</button>
                      )}
                   </td>
                 </tr>
               ))}
             </tbody>
           </table>
         </div>
      </div>
    </div>
  );
}
