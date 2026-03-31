import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, User, UserPlus } from 'lucide-react';
import { useGoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { register, googleLogin } = useAuth();

  const handleRegister = async (e) => {
    e.preventDefault();
    
    // Basic Validation
    if (!name || !email || !password || !confirmPassword) {
      return toast.error('Please fill in all fields');
    }
    if (password !== confirmPassword) {
      return toast.error('Passwords do not match');
    }
    if (password.length < 6) {
      return toast.error('Password must be at least 6 characters');
    }
    
    setLoading(true);
    try {
      // The register function in AuthContext should now handle 
      // the direct registration without expecting an OTP flow
      await register(name, email, password);
      
      toast.success('Registration successful!');
      
      // Redirect directly to dashboard as the user is now registered and verified
      navigate('/dashboard');
      
    } catch (error) {
      toast.error(error.toString() || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      try {
        await googleLogin(tokenResponse.access_token);
        toast.success('Google registration successful!');
        navigate('/dashboard');
      } catch (error) {
        toast.error('Google Auth Failed');
      } finally {
        setLoading(false);
      }
    },
    onError: () => toast.error('Google Auth Failed'),
  });

  return (
    <div className="auth-layout-container">
      <div className="auth-form-side">
        <div className="auth-form-container">
          <div className="auth-header">
            <h2>Create Account</h2>
            <p>Join the smart grievance platform</p>
          </div>

          <form onSubmit={handleRegister}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div className="form-input-container">
                <User className="form-input-icon" size={20} />
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="form-input-container">
                <Mail className="form-input-icon" size={20} />
                <input 
                  type="email" 
                  className="form-input" 
                  placeholder="name@college.edu.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="form-input-container">
                <Lock className="form-input-icon" size={20} />
                <input 
                  type={showPassword ? "text" : "password"} 
                  className="form-input password" 
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
              <label className="form-label">Confirm Password</label>
              <div className="form-input-container">
                <Lock className="form-input-icon" size={20} />
                <input 
                  type={showPassword ? "text" : "password"} 
                  className="form-input password" 
                  placeholder="Confirm password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <div className="spinner"></div> : (
                <>
                  <UserPlus size={20} /> Register Account
                </>
              )}
            </button>
          </form>

          <div className="divider">OR</div>

          <button className="btn-social" onClick={() => loginWithGoogle()} disabled={loading}>
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg" 
              alt="Google logo" 
              width="20" 
              height="20" 
            />
            Sign up with Google
          </button>

          <div className="auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>
      
      <div className="auth-image-side">
        <div className="auth-image-content">
          <h1>Track Your Issues</h1>
          <p>Get fast resolutions and view live status updates all in one place.</p>
        </div>
      </div>
    </div>
  );
};

export default Register;