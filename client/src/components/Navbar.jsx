import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  Menu, X, Sun, Moon, LogOut, User, LayoutDashboard,
  Trophy, Lightbulb, Zap,
} from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/login');
  };

  const navItems = [
    { to: '/', icon: Lightbulb, label: 'Problems' },
    { to: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
  ];

  if (isAuthenticated) {
    navItems.push({ to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' });
  }


  return (
    <nav className="sticky top-0 z-50 glass-card rounded-none border-x-0 border-t-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl gradient-bg flex items-center justify-center shadow-lg shadow-brand-500/20 group-hover:shadow-brand-500/40 transition-shadow">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-brand-600 to-purple-500 dark:from-brand-400 dark:to-purple-400 bg-clip-text text-transparent">
              CrowdSolvex
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map(({ to, icon: Icon, label }) => (
              <Link
                key={to}
                to={to}
                className="btn-ghost group relative overflow-hidden"
              >
                <Icon className="w-4 h-4 group-hover:animate-sparkle transition-all" />
                <span className="ml-2">{label}</span>
                <span className="absolute inset-0 bg-gradient-to-r from-brand-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 -skew-x-12 -translate-x-full group-hover:translate-x-full animate-slide-up" />
              </Link>
            ))}
          </div>


          {/* Right side */}
          <div className="hidden md:flex items-center gap-2">
            {/* Theme toggle */}
            <button onClick={toggle} className="btn-ghost !px-2.5" aria-label="Toggle theme">
              {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                to="/dashboard"
                className="glass-card-hover p-3 rounded-2xl flex items-center gap-3 shadow-lg hover:shadow-brand-500/30 transition-all group"
              >
                <div className="w-10 h-10 rounded-2xl gradient-bg flex items-center justify-center text-white font-bold text-lg shadow-lg group-hover:animate-bounce-gentle group-hover:shadow-brand-600/40">
                  {user?.name?.[0]?.toUpperCase() || '?'}
                </div>
                <div className="min-w-0">
                  <span className="text-sm font-bold text-gray-900 dark:text-white truncate block">{user?.name}</span>
                  <span className="text-xs text-brand-600 font-medium">Dashboard</span>
                </div>
              </Link>
              <button 
                onClick={handleLogout} 
                className="btn-danger hover:animate-pulse-glow text-white shadow-lg hover:shadow-red-500/40 transition-all"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>

            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn-ghost">Log in</Link>
                <Link to="/signup" className="btn-primary !py-2">Sign up</Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
        <div className="md:hidden flex items-center gap-2">
          <button 
            onClick={toggle} 
            className="glass-card-hover p-2.5 rounded-xl shadow-md hover:shadow-brand-500/30 hover:rotate-12 transition-all" 
            aria-label="Toggle theme"
          >
            {dark ? <Sun className="w-5 h-5 animate-spin-slow" /> : <Moon className="w-5 h-5 animate-pulse-glow" />}
          </button>
          <button 
            onClick={() => setOpen(!open)} 
            className="glass-card-hover p-3 rounded-2xl shadow-lg hover:shadow-brand-500/20 hover:scale-110 transition-all" 
            aria-label="Toggle menu"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden slide-down origin-top backdrop-blur-xl bg-white/95 dark:bg-gray-900/95 border-t border-gray-200/50 dark:border-gray-800/50 px-6 py-6 space-y-2 shadow-2xl">
          {navItems.map(({ to, icon: Icon, label }, index) => (
            <Link 
              key={to} 
              to={to} 
              onClick={() => setOpen(false)} 
              className="glass-card-hover p-4 w-full justify-start shadow-lg hover:shadow-brand-500/30 group flex items-center gap-4 transition-all duration-300 hover:ml-4"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center shadow-xl group-hover:shadow-brand-600/50 group-hover:scale-110 transition-all">
                <Icon className="w-6 h-6 text-white drop-shadow-md" />
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-200 bg-clip-text text-transparent">
                {label}
              </span>
            </Link>
          ))}
          <div className="h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent my-4" />
          {isAuthenticated ? (
            <div className="space-y-3">
              <div className="glass-card p-5 rounded-2xl shadow-xl flex items-center gap-4 hover:shadow-brand-500/30 transition-all">
                <div className="w-16 h-16 rounded-3xl gradient-bg flex items-center justify-center text-white font-bold text-xl shadow-2xl animate-float-slow">
                  {user?.name?.[0]?.toUpperCase() || '?'}
                </div>
                <div>
                  <p className="font-bold text-lg bg-gradient-to-r from-brand-600 to-purple-500 bg-clip-text text-transparent">
                    {user?.name}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Welcome back!</p>
                </div>
              </div>
              <button 
                onClick={handleLogout} 
                className="btn-danger w-full shadow-2xl hover:shadow-red-500/50 hover:scale-[1.02] transition-all font-bold tracking-wide"
              >
                <LogOut className="w-5 h-5" /> Sign Out
              </button>
            </div>
          ) : (
            <div className="space-y-3 pt-2">
              <Link to="/login" onClick={() => setOpen(false)} className="btn-ghost glass-card-hover w-full p-4 shadow-lg justify-start">
                <User className="w-5 h-5 text-brand-600" /> Log in
              </Link>
              <Link to="/signup" onClick={() => setOpen(false)} className="btn-primary w-full shadow-2xl hover:shadow-brand-600/50 hover:scale-[1.02]">
                Get Started Free
              </Link>
            </div>
          )}
        </div>
      )}

    </nav>
  );
}
