import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Leaf, Mail, Lock, User, Phone, Building2, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

const Register = () => {
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    role: 'user', phone: '', organization: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      return toast.error('Passwords do not match');
    }
    if (form.password.length < 6) {
      return toast.error('Password must be at least 6 characters');
    }
    setLoading(true);
    try {
      const user = await register({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        phone: form.phone,
        organization: form.organization,
      });
      toast.success(`Welcome, ${user.name}! 🎉`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-secondary/5 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px]" />

      <div className="relative z-10 w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 no-underline mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center">
              <Leaf className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">EcoTrack</span>
          </Link>
          <h2 className="text-2xl font-bold text-white">Create Account</h2>
          <p className="text-dark-400 text-sm mt-1">Join the waste management revolution</p>
        </div>

        <div className="glass-card p-8">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
                <input type="text" className="form-input pl-10" placeholder="John Doe"
                  value={form.name} onChange={e => update('name', e.target.value)} required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
                <input type="email" className="form-input pl-10" placeholder="you@example.com"
                  value={form.email} onChange={e => update('email', e.target.value)} required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">I am a...</label>
              <select className="form-input" value={form.role} onChange={e => update('role', e.target.value)}>
                <option value="user">🏠 Community Member</option>
                <option value="ngo">🤝 NGO / Recycling Partner</option>
              </select>
            </div>

            {form.role === 'ngo' && (
              <div className="form-group">
                <label className="form-label">Organization Name</label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
                  <input type="text" className="form-input pl-10" placeholder="Green Earth Foundation"
                    value={form.organization} onChange={e => update('organization', e.target.value)} />
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Phone (optional)</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
                <input type="tel" className="form-input pl-10" placeholder="+91 9876543210"
                  value={form.phone} onChange={e => update('phone', e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="form-group">
                <label className="form-label">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
                  <input type={showPw ? 'text' : 'password'} className="form-input pl-10" placeholder="••••••"
                    value={form.password} onChange={e => update('password', e.target.value)} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Confirm</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
                  <input type={showPw ? 'text' : 'password'} className="form-input pl-10" placeholder="••••••"
                    value={form.confirmPassword} onChange={e => update('confirmPassword', e.target.value)} required />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-4">
              <input type="checkbox" id="showpw" checked={showPw} onChange={() => setShowPw(!showPw)}
                className="w-4 h-4 accent-primary" />
              <label htmlFor="showpw" className="text-xs text-dark-400 cursor-pointer">Show passwords</label>
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary w-full">
              {loading ? 'Creating...' : 'Create Account'}
            </button>
          </form>
        </div>

        <p className="text-center text-dark-400 text-sm mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-primary font-medium hover:text-primary-light">Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
