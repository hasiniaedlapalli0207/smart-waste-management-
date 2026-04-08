import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { User, Shield, ShieldOff, Search } from 'lucide-react';
import toast from 'react-hot-toast';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = roleFilter ? `?role=${roleFilter}` : '';
      const { data } = await API.get(`/admin/users${params}`);
      setUsers(data.users || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [roleFilter]);

  const toggleActive = async (userId, isActive) => {
    try {
      await API.put(`/admin/users/${userId}`, { isActive: !isActive });
      toast.success(`User ${isActive ? 'deactivated' : 'activated'}`);
      fetchUsers();
    } catch (err) {
      toast.error('Failed to update user');
    }
  };

  const changeRole = async (userId, newRole) => {
    try {
      await API.put(`/admin/users/${userId}`, { role: newRole });
      toast.success('Role updated');
      fetchUsers();
    } catch (err) {
      toast.error('Failed to update role');
    }
  };

  const roleColors = {
    user: 'bg-primary/15 text-primary',
    admin: 'bg-danger/15 text-danger',
    municipal: 'bg-secondary/15 text-secondary',
    ngo: 'bg-accent/15 text-accent',
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">👥 Manage Users</h1>
          <p className="text-dark-400 mt-1">{users.length} users found</p>
        </div>

        <select className="form-input w-auto" value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          <option value="user">Users</option>
          <option value="admin">Admins</option>
          <option value="municipal">Municipal</option>
          <option value="ngo">NGO</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-10 text-dark-400">Loading...</div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-700/50">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-dark-400 uppercase tracking-wider">User</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-dark-400 uppercase tracking-wider">Role</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-dark-400 uppercase tracking-wider">Points</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-dark-400 uppercase tracking-wider">Status</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-dark-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} className="border-b border-dark-700/30 hover:bg-dark-700/20 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/50 to-secondary/50 flex items-center justify-center text-white text-sm font-bold">
                          {u.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-dark-200">{u.name}</p>
                          <p className="text-xs text-dark-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={u.role}
                        onChange={e => changeRole(u._id, e.target.value)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold border-0 cursor-pointer ${roleColors[u.role]}`}
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                        <option value="municipal">Municipal</option>
                        <option value="ngo">NGO</option>
                      </select>
                    </td>
                    <td className="px-5 py-4 text-sm text-dark-300">{u.points || 0}</td>
                    <td className="px-5 py-4">
                      <span className={`badge ${u.isActive ? 'badge-collected' : 'badge-rejected'}`}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => toggleActive(u._id, u.isActive)}
                        className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-primary'}`}
                      >
                        {u.isActive ? <ShieldOff className="w-3 h-3" /> : <Shield className="w-3 h-3" />}
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;
