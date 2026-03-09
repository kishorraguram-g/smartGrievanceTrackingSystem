import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { apiUrl } = useAuth();

  const handleRequestReset = async (e) => {
    e.preventDefault();
    if (!email) return toast.error('Please enter your email address');

    setLoading(true);
    try {
      await axios.post(`${apiUrl}/auth/forgot-password`, { email });
      // Store email to use on the reset page
      localStorage.setItem('resetEmail', email);
      toast.success('OTP sent to your email!');
      navigate('/reset-password');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send reset link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout-container">
      <div className="auth-form-side" style={{ display: 'flex', width: '100vw', justifyContent: 'center' }}>
        <div className="auth-form-container">
          <div className="auth-header">
            <h2>Forgot Password?</h2>
            <p>Enter your email and we'll send you an OTP to reset your password.</p>
          </div>

          <form onSubmit={handleRequestReset}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="form-input-container">
                <Mail className="form-input-icon" size={20} />
                <input 
                  type="email" 
                  className="form-input" 
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <div className="spinner"></div> : (
                <>
                  <RefreshCw size={20} /> Request Password Reset
                </>
              )}
            </button>
          </form>

          <div className="auth-footer" style={{ marginTop: '2rem' }}>
            <Link to="/login" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <ArrowLeft size={16} /> Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
