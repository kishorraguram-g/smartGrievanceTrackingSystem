import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const OtpVerification = () => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const navigate = useNavigate();
  const { verifyOtp, apiUrl } = useAuth();
  
  const pendingUser = JSON.parse(localStorage.getItem('pendingRegistration') || '{}');

  useEffect(() => {
    if (!pendingUser.email) {
      toast.error('Session expired. Please register again.');
      navigate('/register');
    }
  }, [pendingUser.email, navigate]);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) return toast.error('OTP must be 6 digits');
    
    setLoading(true);
    try {
      await verifyOtp(pendingUser.name, pendingUser.email, pendingUser.password, otp);
      localStorage.removeItem('pendingRegistration');
      toast.success('Registration completed successfully!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.toString());
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResendLoading(true);
    try {
      // Re-trigger the register endpoint to resend OTP
      await axios.post(`${apiUrl}/auth/register`, {
        name: pendingUser.name,
        email: pendingUser.email,
        password: pendingUser.password
      });
      toast.success('A new OTP has been sent to your email.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setResendLoading(false);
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
            <h2>Verify Your Email</h2>
            <p>We've sent a 6-digit code to <br/><strong>{pendingUser.email}</strong></p>
          </div>

          <form onSubmit={handleVerify}>
            <div className="form-group">
              <label className="form-label">One Time Password</label>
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

            <button type="submit" className="btn-primary" disabled={loading || otp.length < 6}>
              {loading ? <div className="spinner"></div> : "Verify & Continue"}
            </button>
          </form>

          <div className="auth-footer" style={{ marginTop: '2rem' }}>
            Didn't receive the code?{' '}
            <button 
              onClick={handleResend} 
              disabled={resendLoading}
              style={{ background: 'none', border: 'none', color: 'var(--color-primary-brand)', cursor: 'pointer', fontWeight: 600, fontSize: '1rem' }}
            >
              {resendLoading ? 'Sending...' : 'Resend OTP'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OtpVerification;
