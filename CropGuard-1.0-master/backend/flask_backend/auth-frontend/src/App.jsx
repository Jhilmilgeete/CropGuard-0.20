import React, { useState } from 'react';
import './App.css';

function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    otp: '',
  });
  const [message, setMessage] = useState('');
  const [showOTPField, setShowOTPField] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
    setFormErrors({ ...formErrors, [e.target.id]: '' }); // Clear error on change
  };

  const validateForm = () => {
    let errors = {};
    if (!formData.username) errors.username = 'Username is required';
    if (!isLogin) {
      if (!formData.email) errors.email = 'Email is required';
      else if (!/\S+@\S+\.\S+/.test(formData.email)) errors.email = 'Invalid email format';
      if (!formData.password) errors.password = 'Password is required';
      else if (formData.password.length < 6) errors.password = 'Password must be at least 6 characters';
      if (formData.password !== formData.confirmPassword) errors.confirmPassword = 'Passwords do not match';
        if (otpSent && !formData.otp) errors.otp = 'OTP is required';
        else if (otpSent && !/^\d{6}$/.test(formData.otp)) errors.otp = 'OTP must be a 6-digit number';

    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0; // Return true if no errors
  };


  const sendOTP = async () => {
    if (!formData.username && !isLogin) {
        setFormErrors({...formErrors, username: "Username is required"});
        return;
    }
      setLoading(true);
    // Simulate sending OTP (replace with actual API call)
    try {
      const response = await fetch('http://localhost:5000/send_otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: formData.username, email: formData.email }), // Send username/email
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message);
        setOtpSent(true);
        setShowOTPField(true); // Show OTP field after successful OTP send
      } else {
        setMessage(`Error sending OTP: ${data.message}`);
      }
    } catch (error) {
      setMessage(`Network error sending OTP: ${error.message}`);
    } finally {
        setLoading(false);
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = isLogin ? '/login' : '/register';
    try {
      const response = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password, // Make sure this is correct
          otp: formData.otp,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message);
        if (!isLogin) {
          setIsLogin(true); // Switch to login after successful registration
          setFormData({ username: '', email: '', password: '', confirmPassword: '', otp: '' }); // Clear form
          setShowOTPField(false);
          setOtpSent(false);
        }
      } else {
        setMessage(`Error: ${data.message}`);
      }
    } catch (error) {
      setMessage(`Network error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const registerButtonEnabled = !isLogin && !loading && otpSent &&
        formData.username && formData.email && formData.password &&
        formData.password === formData.confirmPassword && formData.otp;

  return (
    <div className="app-container">
      <div className="auth-card">
        <h2>{isLogin ? 'Login' : 'Register'}</h2>
        {message && <p className="message">{message}</p>}
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="username">Username:</label>
            <input
              type="text"
              id="username"
              value={formData.username}
              onChange={handleChange}
            />
            {formErrors.username && <p className="error">{formErrors.username}</p>}
          </div>
          {!isLogin && (
            <div className="input-group">
              <label htmlFor="email">Email:</label>
              <input
                type="email"
                id="email"
                value={formData.email}
                onChange={handleChange}
              />
              {formErrors.email && <p className="error">{formErrors.email}</p>}
            </div>
          )}
           <div className="input-group">
              <label htmlFor="password">Password:</label>
              <input
                type="password"
                id="password"
                value={formData.password}
                onChange={handleChange}
              />
              {formErrors.password && <p className="error">{formErrors.password}</p>}
            </div>
          {!isLogin && (
            <div className="input-group">
              <label htmlFor="confirmPassword">Confirm Password:</label>
              <input
                type="password"
                id="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
              {formErrors.confirmPassword && <p className="error">{formErrors.confirmPassword}</p>}
            </div>
          )}

          {!isLogin && !otpSent && (
            <button type="button" onClick={sendOTP} disabled={loading}>
              {loading ? 'Sending...' : 'Send OTP'}
            </button>
          )}

          {showOTPField && !isLogin && (
            <div className="input-group">
              <label htmlFor="otp">OTP:</label>
              <input
                type="text"
                id="otp"
                value={formData.otp}
                onChange={handleChange}
              />
              {formErrors.otp && <p className="error">{formErrors.otp}</p>}
            </div>
          )}
          <button type="submit" disabled={loading || (!isLogin && !registerButtonEnabled)}>
            {loading ? 'Loading...' : isLogin ? 'Login' : 'Register'}
          </button>
        </form>
        {isLogin ? (
          <button className="switch-button" onClick={() => setIsLogin(false)}>
            New user? Register
          </button>
        ) : (
          <button className="switch-button" onClick={() => setIsLogin(true)}>
            Already have an account? Login
          </button>
        )}
      </div>
    </div>
  );
}

export default App;