import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, Trophy } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { t, i18n } = useTranslation();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const navigate = useNavigate();
  const [showNotifs, setShowNotifs] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifs(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 bg-dark-800/80 backdrop-blur-xl border-b border-dark-700/50">
      <div className="flex items-center justify-between px-4 md:px-6 h-16">
        {/* Toggle Sidebar Button (always visible for collapsible sidebar) */}
        <button onClick={onMenuClick} className="text-gray-400 hover:text-white p-2 rounded-lg transition-colors hover:bg-white/5 mr-4">
          <Menu className="w-5 h-5" />
        </button>

        {/* Center spacer */}
        <div className="flex-1" />

        {/* Right */}
        <div className="flex items-center gap-3">
          {/* Language Switcher */}
          <div className="relative">
            <select
              onChange={(e) => i18n.changeLanguage(e.target.value)}
              value={i18n.language}
              className="appearance-none bg-dark-700/50 text-white text-sm font-semibold py-1.5 pl-3 pr-8 rounded-lg border border-dark-600 focus:outline-none focus:border-primary transition-colors cursor-pointer"
            >
              <option value="en">EN 🇬🇧</option>
              <option value="hi">हिंदी 🇮🇳</option>
              <option value="te">తెలుగు 🇮🇳</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>

          {/* Points badge (for users) */}
          {user?.role === 'user' && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/10 border border-accent/20">
              <Trophy className="w-4 h-4 text-accent" />
              <span className="text-sm font-bold text-accent">{user.points || 0}</span>
            </div>
          )}

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setShowNotifs(!showNotifs)}
              className="relative p-2 text-dark-400 hover:text-white transition-colors"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-danger rounded-full text-[10px] font-bold text-white flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Notification dropdown */}
            {showNotifs && (
              <div className="absolute right-0 top-12 w-80 glass-card-static p-0 overflow-hidden shadow-2xl animate-fade-in">
                <div className="flex items-center justify-between px-4 py-3 border-b border-dark-700/50">
                  <h3 className="text-sm font-semibold text-dark-200">{t('common.notifications')}</h3>
                  {unreadCount > 0 && (
                    <button onClick={markAllAsRead} className="text-xs text-primary hover:text-primary-light">
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="text-dark-500 text-sm text-center py-8">No notifications yet</p>
                  ) : (
                    notifications.slice(0, 10).map(n => (
                      <div
                        key={n._id}
                        onClick={() => { markAsRead(n._id); setShowNotifs(false); }}
                        className={`px-4 py-3 border-b border-dark-700/30 cursor-pointer hover:bg-dark-700/30 transition-colors
                          ${!n.isRead ? 'bg-primary/5' : ''}`}
                      >
                        <p className="text-sm font-medium text-dark-200">{n.title}</p>
                        <p className="text-xs text-dark-500 mt-0.5 line-clamp-2">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Logout */}
          <button onClick={handleLogout} className="btn btn-sm btn-ghost" title={t('common.logout')}>
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">{t('common.logout')}</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
