import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../api/axios';
import { User, Mail, Phone, Building2, Trophy, Calendar, Save } from 'lucide-react';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    organization: user?.organization || '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.put('/auth/profile', form);
      updateUser(data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const roleLabel = {
    user: '🏠 Community Member',
    admin: '🧑‍💼 System Admin',
    municipal: '🏛️ Municipal Authority',
    ngo: '🤝 NGO Partner',
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-white">⚙️ Profile Settings</h1>

      {/* User card */}
      <div className="glass-card p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
          {user?.name?.charAt(0)?.toUpperCase()}
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">{user?.name}</h2>
          <p className="text-dark-400 text-sm">{user?.email}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="badge badge-approved">{roleLabel[user?.role]}</span>
            {user?.role === 'user' && (
              <span className="flex items-center gap-1 text-accent text-sm font-semibold">
                <Trophy className="w-4 h-4" /> {user?.points || 0} points
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Edit form */}
      <form onSubmit={handleSubmit} className="glass-card p-6 space-y-4">
        <h3 className="text-lg font-semibold text-white">Edit Profile</h3>

        <div className="form-group mb-0">
          <label className="form-label">Full Name</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
            <input type="text" className="form-input pl-10"
              value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>
        </div>

        <div className="form-group mb-0">
          <label className="form-label">Phone</label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
            <input type="tel" className="form-input pl-10"
              value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          </div>
        </div>

        {(user?.role === 'ngo' || user?.role === 'municipal') && (
          <div className="form-group mb-0">
            <label className="form-label">Organization</label>
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
              <input type="text" className="form-input pl-10"
                value={form.organization} onChange={e => setForm({ ...form, organization: e.target.value })} />
            </div>
          </div>
        )}

        <div className="flex items-center gap-4 text-sm text-dark-500">
          <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> Joined {new Date(user?.createdAt).toLocaleDateString()}</span>
        </div>

        <button type="submit" disabled={loading} className="btn btn-primary">
          <Save className="w-4 h-4" /> {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
};

export default Profile;
