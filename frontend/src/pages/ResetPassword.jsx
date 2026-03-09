import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const ResetPassword = () => {
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { apiUrl } = useAuth();
  
  const savedEmail = localStorage.getItem('resetEmail');

  useEffect(() => {
    if (!savedEmail) {
      toast.error('Session expired. Please request reset again.');
      navigate('/forgot-password');
    }
  }, [savedEmail, navigate]);

  const handleReset = async (e) => {
    e.preventDefault();
    if (!otp || !newPassword || !confirmPassword) return toast.error('Fill in all fields');
    if (newPassword !== confirmPassword) return toast.error('Passwords do not match');
    if (newPassword.length < 6) return toast.error('Password must be at least 6 characters long');
    
    setLoading(true);
    try {
      await axios.post(`${apiUrl}/auth/reset-password`, { 
        email: savedEmail, 
        otp, 
        newPassword 
      });
      localStorage.removeItem('resetEmail');
      toast.success('Password successfully reset! You can now log in.');
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout-container">
      <div className="auth-form-side" style={{ display: 'flex', width: '100vw', justifyContent: 'center' }}>
        <div className="auth-form-container">
          <div className="auth-header">
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
              <ShieldCheck size={48} color="var(--color-primary-brand)" />
            </div>
            <h2>Create New Password</h2>
            <p>Enter the 6-digit OTP sent to <strong>{savedEmail}</strong> and your new password.</p>
          </div>

          <form onSubmit={handleReset}>
            <div className="form-group">
              <label className="form-label">Reset OTP</label>
              <div className="form-input-container">
                <KeyRound className="form-input-icon" size={20} />
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">New Password</label>
              <div className="form-input-container">
                <Lock className="form-input-icon" size={20} />
                <input 
                  type={showPassword ? "text" : "password"} 
                  className="form-input password" 
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={loading}
                />
                <button 
                  type="button" 
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <div className="form-input-container">
                <Lock className="form-input-icon" size={20} />
                <input 
                  type={showPassword ? "text" : "password"} 
                  className="form-input password" 
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>

            <button type="submit" className="btn-primary" disabled={loading || otp.length < 6}>
              {loading ? <div className="spinner"></div> : "Set New Password"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
