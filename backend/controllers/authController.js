const User = require('../models/User');
const Otp = require('../models/Otp');
const sendEmail = require('../utils/email');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const axios = require('axios');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// Generate 6 digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// @desc    Initiate Registration (Send OTP)
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Generate and save OTP
    const otpCode = generateOTP();
    await Otp.deleteMany({ email }); // Delete existing OTP for email
    await Otp.create({ email, otp: otpCode });

    // Send email
    const message = `Your OTP for Registration is \n\n${otpCode}\n\nIt is valid for 5 minutes.`;
    await sendEmail({
      email,
      subject: 'Registration OTP - Smart Grievance Tracking System',
      message,
    });

    res.status(200).json({ message: 'OTP sent to email. Please verify to complete registration.' });

  } catch (error) {
    console.error('Register error:', error.message, error);
    res.status(500).json({ message: error.message || 'Failed to send OTP' });
  }
};

// @desc    Verify OTP & Complete Registration
// @route   POST /api/auth/verify-register
// @access  Public
exports.verifyRegisterOtp = async (req, res) => {
  try {
    const { name, email, password, otp } = req.body;

    const otpRecord = await Otp.findOne({ email, otp });
    if (!otpRecord) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    // Create User
    const user = await User.create({
      name,
      email,
      password,
      isVerified: true
    });

    // Delete used OTP
    await Otp.deleteOne({ _id: otpRecord._id });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
      message: 'Registration successful'
    });

  } catch (error) {
    console.error('Verify OTP error:', error.message, error);
    res.status(500).json({ message: error.message || 'Failed to complete registration' });
  }
};

// @desc    Auth user & get token (Login)
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Login error:', error.message, error);
    res.status(500).json({ message: error.message || 'Login failed' });
  }
};

// @desc    Google Auth (Login/Register)
// @route   POST /api/auth/google
// @access  Public
exports.googleAuth = async (req, res) => {
  try {
    const { token } = req.body;

    // Fetch user info from Google using the access token
    const response = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    const { name, email, sub: googleId } = response.data;

    let user = await User.findOne({ email });

    if (!user) {
      // Register new user via Google
      user = await User.create({
        name,
        email,
        googleId,
        isVerified: true,
      });
    } else {
      // If user exists but no google ID, update the google ID
      if (!user.googleId) {
        user.googleId = googleId;
        await user.save();
      }
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });

  } catch (error) {
    console.error('Google Auth Error:', error.response?.data || error.message);
    res.status(500).json({ message: 'Google Authentication Failed', error: error.message });
  }
};

// @desc    Forgot Password Request
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'User not found with this email' });
    }

    const otpCode = generateOTP();
    await Otp.deleteMany({ email });
    await Otp.create({ email, otp: otpCode });

    const message = `Your OTP to reset your password is \n\n${otpCode}\n\nIt is valid for 5 minutes.`;
    await sendEmail({
      email,
      subject: 'Password Reset OTP - Smart Grievance Tracking System',
      message,
    });

    res.status(200).json({ message: 'OTP sent to your email' });
  } catch (error) {
    console.error('Forgot password error:', error.message, error);
    res.status(500).json({ message: error.message || 'Failed to send OTP' });
  }
};

// @desc    Reset Password with OTP
// @route   POST /api/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const otpRecord = await Otp.findOne({ email, otp });
    if (!otpRecord) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.password = newPassword;
    await user.save();

    await Otp.deleteOne({ _id: otpRecord._id });

    res.status(200).json({ message: 'Password has been reset successfully' });
  } catch (error) {
    console.error('Reset password error:', error.message, error);
    res.status(500).json({ message: error.message || 'Failed to reset password' });
  }
};
