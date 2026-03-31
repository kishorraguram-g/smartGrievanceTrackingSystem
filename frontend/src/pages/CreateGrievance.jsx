import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function CreateGrievance() {
  const { apiClient } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    category: 'Academics',
    description: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiClient.post('/student/grievance', form);
      toast.success('Grievance Submitted Successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || err.response?.data?.message || 'Failed to submit grievance');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container glass-panel" style={{ maxWidth: '600px', margin: '4rem auto', padding: '2.5rem', borderRadius: '1.5rem', background: 'var(--color-surface-bg)' }}>
      <h2 style={{ fontSize: '1.875rem', fontWeight: '700', marginBottom: '1.5rem', textAlign: 'center' }}>Raise Grievance</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Issue Title</label>
          <input 
            type="text" 
            className="form-input" 
            placeholder="E.g., Missing Grades" 
            value={form.title}
            onChange={(e) => setForm({...form, title: e.target.value})}
            required
          />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Category</label>
          <select 
            className="form-input"
            value={form.category}
            onChange={(e) => setForm({...form, category: e.target.value})}
          >
            <option value="Academics">Academics</option>
            <option value="Infrastructure">Infrastructure</option>
            <option value="Hostel">Hostel</option>
            <option value="Transportation">Transportation</option>
            <option value="Finance">Finance / Fees</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Description</label>
          <textarea 
            className="form-input" 
            rows="5" 
            placeholder="Detailed description of your issue..."
            value={form.description}
            onChange={(e) => setForm({...form, description: e.target.value})}
            required
            style={{ resize: 'vertical' }}
          ></textarea>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
           <button type="button" className="btn-primary outline" onClick={() => navigate('/dashboard')} style={{ background: 'transparent', color: 'var(--color-text-primary)' }}>
             Cancel
           </button>
           <button type="submit" className="btn-primary" disabled={submitting}>
             {submitting ? 'Submitting...' : 'Submit Grievance'}
           </button>
        </div>
      </form>
    </div>
  );
}