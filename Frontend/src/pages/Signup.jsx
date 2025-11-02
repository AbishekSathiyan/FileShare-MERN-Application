import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Swal from 'sweetalert2';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isMobile, setIsMobile] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const checkScreenSize = () => setIsMobile(window.innerWidth < 768);
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Modern color palette
  const colors = {
    light: {
      primary: '#6366f1',
      secondary: '#8b5cf6',
      accent: '#06b6d4',
      background: '#fafafa',
      surface: '#ffffff',
      text: '#1f2937',
      textSecondary: '#6b7280',
      border: '#e5e7eb',
      error: '#ef4444',
      success: '#10b981',
      warning: '#f59e0b',
      gradient: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #06b6d4 100%)'
    }
  };

  const theme = colors.light;

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    else if (formData.name.length < 2) newErrors.name = 'Name must be at least 2 characters';

    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Please enter a valid email address';

    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password))
      newErrors.password = 'Include uppercase, lowercase, and numbers';

    if (!formData.confirmPassword) newErrors.confirmPassword = 'Please confirm your password';
    else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };

  // API call to signup endpoint - FIXED URL SYNTAX
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password
        })
      });

      const result = await response.json();

      if (response.ok) {
        Swal.fire({
          title: 'Welcome! 🎉',
          text: 'Your account has been created successfully!',
          icon: 'success',
          confirmButtonColor: theme.success,
          background: theme.surface,
          color: theme.text,
          customClass: {
            popup: 'rounded-2xl shadow-2xl'
          }
        }).then(() => {
          navigate('/login');
        });
      } else {
        Swal.fire({
          title: 'Registration Failed',
          text: result.message || 'Something went wrong. Please try again.',
          icon: 'error',
          confirmButtonColor: theme.error,
          background: theme.surface,
          color: theme.text,
          customClass: {
            popup: 'rounded-2xl shadow-2xl'
          }
        });
      }
    } catch (error) {
      console.error('Signup error:', error);
      Swal.fire({
        title: 'Network Error',
        text: 'Unable to connect to server. Please try again.',
        icon: 'error',
        confirmButtonColor: theme.error,
        background: theme.surface,
        color: theme.text,
        customClass: {
          popup: 'rounded-2xl shadow-2xl'
        }
      });
    } finally {
      setLoading(false);
    }
  };

  // Alternative: Using the AuthContext signup function
  const handleSubmitWithContext = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);

    const result = await signup(formData.name, formData.email, formData.password);

    if (result.success) {
      Swal.fire({
        title: 'Welcome! 🎉',
        text: 'Your account has been created successfully!',
        icon: 'success',
        confirmButtonColor: theme.success,
        background: theme.surface,
        color: theme.text,
        customClass: {
          popup: 'rounded-2xl shadow-2xl'
        }
      }).then(() => {
        navigate('/login');
      });
    } else {
      Swal.fire({
        title: 'Registration Failed',
        text: result.message || 'Something went wrong. Please try again.',
        icon: 'error',
        confirmButtonColor: theme.error,
        background: theme.surface,
        color: theme.text,
        customClass: {
          popup: 'rounded-2xl shadow-2xl'
        }
      });
    }

    setLoading(false);
  };

  const PasswordStrength = ({ password }) => {
    const getStrength = (pass) => {
      if (!pass) return 0;
      let strength = 0;
      if (pass.length >= 8) strength += 25;
      if (pass.match(/[a-z]+/)) strength += 25;
      if (pass.match(/[A-Z]+/)) strength += 25;
      if (pass.match(/[0-9]+/)) strength += 25;
      if (pass.match(/[^a-zA-Z0-9]/)) strength += 25;
      return Math.min(strength, 100);
    };

    const strength = getStrength(password);
    const getColor = () => (strength < 50 ? theme.error : strength < 75 ? theme.warning : theme.success);
    const getText = () => (strength < 50 ? 'Weak' : strength < 75 ? 'Medium' : 'Strong');
    if (!password) return null;

    return (
      <div className="mt-3">
        <div className="flex justify-between text-sm mb-2">
          <span style={{ color: theme.textSecondary }}>Password strength</span>
          <span className="font-semibold" style={{ color: getColor() }}>{getText()}</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
          <div 
            className="h-2 rounded-full transition-all duration-500 ease-out"
            style={{ 
              width: `${strength}%`, 
              backgroundColor: getColor(),
              boxShadow: `0 0 10px ${getColor()}40`
            }}
          />
        </div>
      </div>
    );
  };

  const Icons = {
    Lock: (props) => (
      <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
    Eye: (props) => (
      <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
      </svg>
    ),
    EyeOff: (props) => (
      <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M3 3l3.59 3.59" />
      </svg>
    ),
    Error: (props) => (
      <svg {...props} fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
    ),
    Loading: (props) => (
      <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
    ),
    User: (props) => (
      <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
    Mail: (props) => (
      <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
    Shield: (props) => (
      <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    )
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4 lg:p-8 relative overflow-hidden"
      style={{ backgroundColor: theme.background }}
    >
      {/* Modern Background with Gradient Orbs */}
      <div className="absolute inset-0 overflow-hidden">
        <div 
          className="absolute -top-40 -right-40 w-80 h-80 rounded-full opacity-10 blur-3xl"
          style={{ background: theme.gradient }}
        />
        <div 
          className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full opacity-10 blur-3xl"
          style={{ background: theme.gradient }}
        />
        <div 
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full opacity-5 blur-3xl"
          style={{ background: theme.gradient }}
        />
      </div>

      {/* Grid Pattern Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `linear-gradient(${theme.primary}20 1px, transparent 1px), linear-gradient(90deg, ${theme.primary}20 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }}
      />

      <div className="w-full max-w-6xl flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-20 relative z-10">
        
        {/* Left Section - Modern Hero */}
        <div className="flex-1 text-center lg:text-left space-y-8">
          <div className="space-y-6">
            {/* Animated Logo/Badge */}
            <div className="relative">
              <div 
                className="rounded-3xl w-24 h-24 flex items-center justify-center mx-auto lg:mx-0 shadow-2xl relative overflow-hidden group"
                style={{ 
                  background: theme.gradient,
                  transform: 'translateZ(0)'
                }}
              >
                <Icons.Lock className="w-12 h-12 text-white transform group-hover:scale-110 transition-transform duration-300" />
                
                {/* Shine Effect */}
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              </div>
              
              {/* Floating Elements */}
              <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 animate-pulse" />
              <div className="absolute -bottom-2 -left-2 w-4 h-4 rounded-full bg-gradient-to-r from-purple-400 to-pink-500 animate-pulse delay-1000" />
            </div>

            <div className="space-y-4">
              <h1 
                className="text-5xl lg:text-6xl font-black leading-tight bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent"
              >
                Secure File Sharing
                <br />
                <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Made Simple
                </span>
              </h1>
              
              <p className="text-xl lg:text-2xl font-light leading-relaxed max-w-2xl mx-auto lg:mx-0" 
                 style={{ color: theme.textSecondary }}>
                Store, share, and collaborate on your files with enterprise-grade security and blazing fast performance.
              </p>
            </div>
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4 max-w-2xl">
            {[
              { text: 'End-to-end encryption', icon: '🔒' },
              { text: 'Real-time collaboration', icon: '⚡' },
              { text: 'Unlimited storage', icon: '💾' },
              { text: 'Global CDN', icon: '🌎' }
            ].map((feature, index) => (
              <div 
                key={index}
                className="flex items-center space-x-3 p-4 rounded-2xl backdrop-blur-sm border transition-all duration-300 hover:scale-105 hover:shadow-lg group"
                style={{ 
                  backgroundColor: `${theme.surface}80`,
                  borderColor: `${theme.border}80`
                }}
              >
                <span className="text-2xl transform group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </span>
                <span className="font-medium" style={{ color: theme.text }}>
                  {feature.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Section - Modern Signup Form */}
        <div className="flex-1 max-w-md w-full">
          <div 
            className="rounded-3xl p-8 backdrop-blur-sm border transition-all duration-500 hover:shadow-2xl relative overflow-hidden"
            style={{ 
              backgroundColor: `${theme.surface}90`,
              borderColor: `${theme.border}50`,
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.1)'
            }}
          >
            {/* Form Background Pattern */}
            <div 
              className="absolute inset-0 opacity-5"
              style={{
                backgroundImage: `radial-gradient(${theme.primary} 1px, transparent 1px)`,
                backgroundSize: '20px 20px'
              }}
            />
            
            <div className="relative z-10">
              {/* Form Header */}
              <div className="text-center mb-8">
                <h2 className="text-3xl font-black mb-3 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Join Now
                </h2>
                <p className="text-lg font-light" style={{ color: theme.textSecondary }}>
                  Start your secure file sharing journey
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Name Field */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold uppercase tracking-wide flex items-center space-x-2" 
                         style={{ color: theme.text }}>
                    <Icons.User className="w-4 h-4" />
                    <span>Full Name</span>
                  </label>
                  <input 
                    type="text" 
                    name="name" 
                    value={formData.name} 
                    onChange={handleChange} 
                    required
                    className="w-full rounded-2xl border-2 px-5 py-4 text-lg transition-all duration-300 focus:ring-4 focus:scale-105 placeholder-gray-400"
                    style={{ 
                      borderColor: errors.name ? theme.error : theme.border,
                      backgroundColor: theme.background,
                      color: theme.text
                    }}
                    placeholder="Enter your full name"
                  />
                  {errors.name && (
                    <p className="text-red-500 text-sm flex items-center space-x-2 animate-pulse">
                      <Icons.Error className="w-4 h-4" />
                      <span>{errors.name}</span>
                    </p>
                  )}
                </div>

                {/* Email Field */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold uppercase tracking-wide flex items-center space-x-2" 
                         style={{ color: theme.text }}>
                    <Icons.Mail className="w-4 h-4" />
                    <span>Email Address</span>
                  </label>
                  <input 
                    type="email" 
                    name="email" 
                    value={formData.email} 
                    onChange={handleChange} 
                    required
                    className="w-full rounded-2xl border-2 px-5 py-4 text-lg transition-all duration-300 focus:ring-4 focus:scale-105 placeholder-gray-400"
                    style={{ 
                      borderColor: errors.email ? theme.error : theme.border,
                      backgroundColor: theme.background,
                      color: theme.text
                    }}
                    placeholder="your@email.com"
                  />
                  {errors.email && (
                    <p className="text-red-500 text-sm flex items-center space-x-2 animate-pulse">
                      <Icons.Error className="w-4 h-4" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                {/* Password Field */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold uppercase tracking-wide flex items-center space-x-2" 
                         style={{ color: theme.text }}>
                    <Icons.Shield className="w-4 h-4" />
                    <span>Password</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      className="w-full rounded-2xl border-2 px-5 py-4 text-lg transition-all duration-300 focus:ring-4 focus:scale-105 placeholder-gray-400 pr-12"
                      style={{ 
                        borderColor: errors.password ? theme.error : theme.border,
                        backgroundColor: theme.background,
                        color: theme.text
                      }}
                      placeholder="Create a secure password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 rounded-xl transition-all duration-300 hover:bg-gray-100"
                      style={{ color: theme.textSecondary }}
                    >
                      {showPassword ? <Icons.EyeOff className="w-5 h-5" /> : <Icons.Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-red-500 text-sm flex items-center space-x-2 animate-pulse">
                      <Icons.Error className="w-4 h-4" />
                      <span>{errors.password}</span>
                    </p>
                  )}
                  <PasswordStrength password={formData.password} />
                </div>

                {/* Confirm Password Field */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold uppercase tracking-wide flex items-center space-x-2" 
                         style={{ color: theme.text }}>
                    <Icons.Lock className="w-4 h-4" />
                    <span>Confirm Password</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      className="w-full rounded-2xl border-2 px-5 py-4 text-lg transition-all duration-300 focus:ring-4 focus:scale-105 placeholder-gray-400 pr-12"
                      style={{ 
                        borderColor: errors.confirmPassword ? theme.error : theme.border,
                        backgroundColor: theme.background,
                        color: theme.text
                      }}
                      placeholder="Confirm your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 rounded-xl transition-all duration-300 hover:bg-gray-100"
                      style={{ color: theme.textSecondary }}
                    >
                      {showConfirmPassword ? <Icons.EyeOff className="w-5 h-5" /> : <Icons.Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-red-500 text-sm flex items-center space-x-2 animate-pulse">
                      <Icons.Error className="w-4 h-4" />
                      <span>{errors.confirmPassword}</span>
                    </p>
                  )}
                </div>

                {/* Create Account Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-5 px-6 rounded-2xl font-bold text-white text-lg
                           transition-all duration-500 hover:shadow-2xl 
                           disabled:opacity-50 disabled:cursor-not-allowed 
                           disabled:transform-none relative overflow-hidden group"
                  style={{
                    background: theme.gradient,
                    transform: 'translateZ(0)'
                  }}
                >
                  {/* Animated Background */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                       style={{
                         background: `linear-gradient(135deg, ${theme.secondary} 0%, ${theme.primary} 50%, ${theme.accent} 100%)`
                       }}
                  />
                  
                  {/* Shine Effect */}
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                  
                  <span className="relative z-10 flex items-center justify-center space-x-3">
                    {loading ? (
                      <>
                        <Icons.Loading className="animate-spin w-6 h-6" />
                        <span>Creating Account...</span>
                      </>
                    ) : (
                      <>
                        <Icons.Lock className="w-5 h-5" />
                        <span>Create Account</span>
                      </>
                    )}
                  </span>
                </button>
              </form>

              {/* Login Link */}
              <div className="text-center mt-8 pt-6 border-t" style={{ borderColor: `${theme.border}50` }}>
                <p className="text-lg" style={{ color: theme.textSecondary }}>
                  Already have an account?{' '}
                  <Link 
                    to="/login" 
                    className="font-bold hover:underline transition-all duration-300 hover:tracking-wide"
                    style={{ color: theme.primary }}
                  >
                    Sign in here
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;