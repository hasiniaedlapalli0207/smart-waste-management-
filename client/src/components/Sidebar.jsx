import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, FileText, PlusCircle, Users, BarChart3,
  Truck, Package, MapPin, Settings, X, Leaf, Shield, Building2, Heart,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

const Sidebar = ({ isOpen, onToggle }) => {
  const { user } = useAuth();
  const location = useLocation();
  const { t } = useTranslation();

  const getNavItems = () => {
    const role = user?.role || 'user';
    const items = {
      user: [
        { path: '/dashboard', icon: LayoutDashboard, label: t('nav.dashboard') },
        { path: '/report-waste', icon: PlusCircle, label: t('nav.reportWaste') },
        { path: '/my-reports', icon: FileText, label: t('nav.myReports') },
        { path: '/map', icon: MapPin, label: t('nav.wasteMap') },
        { path: '/profile', icon: Settings, label: t('nav.profile') },
      ],
      admin: [
        { path: '/dashboard', icon: LayoutDashboard, label: t('nav.dashboard') },
        { path: '/admin/reports', icon: FileText, label: t('nav.manageReports') },
        { path: '/admin/users', icon: Users, label: t('nav.manageUsers') },
        { path: '/map', icon: MapPin, label: t('nav.wasteMap') },
        { path: '/profile', icon: Settings, label: t('nav.profile') },
      ],
      municipal: [
        { path: '/dashboard', icon: LayoutDashboard, label: t('nav.dashboard') },
        { path: '/municipal/reports', icon: FileText, label: t('nav.reports') },
        { path: '/municipal/analytics', icon: BarChart3, label: t('nav.analytics') },
        { path: '/municipal/teams', icon: Truck, label: t('nav.teams') },
        { path: '/map', icon: MapPin, label: t('nav.wasteMap') },
        { path: '/profile', icon: Settings, label: t('nav.profile') },
      ],
      ngo: [
        { path: '/dashboard', icon: LayoutDashboard, label: t('nav.dashboard') },
        { path: '/ngo/available', icon: Package, label: t('nav.availableWaste') },
        { path: '/ngo/pickups', icon: Truck, label: t('nav.myPickups') },
        { path: '/map', icon: MapPin, label: t('nav.wasteMap') },
        { path: '/profile', icon: Settings, label: t('nav.profile') },
      ],
    };
    return items[role] || items.user;
  };

  const roleIcons = {
    user: Leaf,
    admin: Shield,
    municipal: Building2,
    ngo: Heart,
  };

  const roleLabels = {
    user: 'Community Member',
    admin: 'System Admin',
    municipal: 'Municipal',
    ngo: 'NGO Partner',
  };

  const RoleIcon = roleIcons[user?.role] || Leaf;

  return (
    <aside className={`
      fixed top-0 left-0 h-full bg-dark-800 border-r border-dark-700/60 z-50
      transition-all duration-300 ease-in-out font-sans shadow-2xl flex flex-col
      ${isOpen ? 'w-64' : 'w-20'}
    `}>
      {/* Logo Area */}
      <div className={`flex items-center h-20 border-b border-dark-700/50 ${isOpen ? 'px-6 justify-between' : 'justify-center'}`}>
        <Link to="/dashboard" className="flex items-center gap-3 no-underline group hover:opacity-90 transition-opacity">
          <div className="w-10 h-10 shrink-0 rounded-xl bg-primary flex items-center justify-center shadow-[0_0_10px_rgba(16,185,129,0.4)]">
            <Leaf className="w-5 h-5 text-white" />
          </div>
          {isOpen && (
            <h1 className="text-xl font-black text-white tracking-tight animate-fade-in truncate">
              EcoTrack
            </h1>
          )}
        </Link>
      </div>

      {/* Role indicator */}
      {isOpen && (
        <div className="px-6 mt-6 mb-3 animate-fade-in">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2 truncate">
            <RoleIcon className="w-4 h-4 text-primary shrink-0" />
            {roleLabels[user?.role]}
          </p>
        </div>
      )}

      {/* Navigation */}
      <nav className={`flex-1 overflow-y-auto overflow-x-hidden ${isOpen ? 'px-4 mt-2' : 'px-3 mt-6'}`}>
        <ul className="space-y-2 list-none p-0">
          {getNavItems().map(item => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  title={!isOpen ? item.label : ''}
                  className={`
                    flex items-center rounded-xl text-sm font-semibold no-underline transition-all duration-200 group
                    ${isOpen ? 'gap-4 px-4 py-3' : 'justify-center py-3 px-0'}
                    ${isActive
                      ? 'bg-primary border border-primary/20 text-white shadow-lg shadow-primary/25 relative overflow-hidden'
                      : 'text-gray-300 hover:text-white hover:bg-dark-800 border border-transparent'
                    }
                  `}
                >
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-primary'} transition-colors duration-200`} />
                  {isOpen && <span className="truncate">{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User info at bottom */}
      <div className={`p-5 border-t border-dark-700/50 bg-dark-900 ${isOpen ? 'flex items-center gap-4' : 'flex justify-center'}`}>
        <div className="w-10 h-10 shrink-0 rounded-full bg-dark-700 flex items-center justify-center text-white font-bold text-sm border-2 border-primary/30" title={!isOpen ? user?.name : ''}>
          {user?.name?.charAt(0)?.toUpperCase() || '?'}
        </div>
        {isOpen && (
          <div className="flex-1 min-w-0 animate-fade-in">
            <p className="text-sm font-bold text-white truncate">{user?.name}</p>
            <p className="text-xs text-gray-400 truncate">{user?.email}</p>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
