import { useState, useEffect, useCallback } from 'react';
import { useToast } from '../context/ToastContext';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { PageLoader } from '../components/Loader';
import {
  Lightbulb, Send, ThumbsUp, ThumbsDown, MessageSquare,
  Award, Star, TrendingUp, Plus, Zap,
} from 'lucide-react';

export default function Dashboard() {
  const { user, refreshUser } = useAuth();
  const location = useLocation();
  const [stats, setStats] = useState(null);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  const { toast } = useToast();
  const fetchData = useCallback(async () => {
    console.log('Dashboard: Fetching data for user', user?._id);
    try {
      const [statsRes, badgesRes] = await Promise.all([
        api.get(`/users/${user._id}/stats`),
        api.get('/gamification/my-badges'),
      ]);
      console.log('Dashboard stats:', statsRes.data.data);
      console.log('Dashboard badges:', badgesRes.data.data);
      setStats(statsRes.data.data);
      setBadges(badgesRes.data.data.badges || []);
      await refreshUser();
    } catch (err) {
      console.error('Dashboard fetch error:', err.response?.status, err.response?.data || err.message);
      toast.error('Failed to load dashboard data. Showing cached/offline stats.');
      // Fallback empty stats
      setStats({ stats: {
        problemsPosted: 0,
        solutionsSubmitted: 0,
        upvotesReceived: 0,
        commentsPosted: 0
      }, points: 0 });
      setBadges([]);
    } finally {
      setLoading(false);
    }
  }, [user._id, refreshUser, toast]);

  useEffect(() => {
    if (!user?._id) {
      setLoading(false);
      return;
    }
    fetchData();
  }, [user, fetchData, location]);

  if (loading) return <PageLoader />;

  const userStats = stats?.stats || {};
  const s = {
    problemsPosted: userStats.problemsPosted || 0,
    solutionsSubmitted: userStats.solutionsSubmitted || 0,
    upvotesReceived: userStats.upvotesReceived || 0,
    commentsPosted: userStats.commentsPosted || 0,
  }; 

  const statCards = [
    { label: 'Problems Posted', value: s.problemsPosted || 0, icon: <Lightbulb className="w-6 h-6" />, color: 'from-blue-500 to-cyan-500', bg: 'bg-blue-500/10 dark:bg-blue-500/20' },
    { label: 'Solutions Given', value: s.solutionsSubmitted || 0, icon: <Send className="w-6 h-6" />, color: 'from-emerald-500 to-teal-500', bg: 'bg-emerald-500/10 dark:bg-emerald-500/20' },
    { label: 'Upvotes Received', value: s.upvotesReceived || 0, icon: <ThumbsUp className="w-6 h-6" />, color: 'from-amber-500 to-orange-500', bg: 'bg-amber-500/10 dark:bg-amber-500/20' },
    { label: 'Comments Made', value: s.commentsPosted || 0, icon: <MessageSquare className="w-6 h-6" />, color: 'from-brand-500 to-cyan-500', bg: 'bg-brand-500/10 dark:bg-brand-500/20' },
  ];

  const BADGE_ICONS = {
    'First Solution': '🏅',
    'Prolific Solver': '🎯',
    'Problem Spotter': '🔍',
    'Community Favorite': '❤️',
    'Commentator': '💬',
    'Rising Star': '⭐',
    'Elite Contributor': '👑',
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Header */}
      <div className="glass-card p-6 md:p-8 mb-8 animate-fade-in relative overflow-hidden">
        {/* Background decor */}
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-brand-500/5 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-brand-500/5 blur-3xl" />

        <div className="relative flex flex-col md:flex-row md:items-center gap-6">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-2xl gradient-bg flex items-center justify-center text-white text-3xl font-bold shadow-xl shadow-brand-500/20">
            {user?.name?.[0]?.toUpperCase() || '?'}
          </div>

          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-1">
              Welcome back, {user?.name?.split(' ')[0]} 👋
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mb-3">
              {user?.role === 'creator' ? 'Problem Creator' : 'Solution Solver'} • Member since {new Date(user?.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-200/50 dark:border-amber-700/30">
                <Zap className="w-5 h-5 text-amber-500" />
                <span className="text-lg font-bold text-amber-600 dark:text-amber-400">{stats?.points || 0}</span>
                <span className="text-sm text-amber-600/70 dark:text-amber-400/70">points</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-brand-500/10 to-cyan-500/10 border border-brand-200/50 dark:border-brand-700/30">
                <Award className="w-5 h-5 text-brand-500" />
                <span className="text-lg font-bold text-brand-600 dark:text-brand-400">{badges.length}</span>
                <span className="text-sm text-brand-600/70 dark:text-brand-400/70">badges</span>
              </div>
            </div>
          </div>

          <Link to="/problems/new" className="btn-primary self-start md:self-center">
            <Plus className="w-4 h-4" /> New Problem
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card, i) => (
          <div
            key={card.label}
            className="glass-card p-5 animate-slide-up"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className={`w-12 h-12 rounded-xl ${card.bg} flex items-center justify-center mb-3`}>
              <div className={`bg-gradient-to-r ${card.color} bg-clip-text text-transparent`}>
                {card.icon}
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{card.value}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Two-column: Badges + Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Badges */}
        <div className="glass-card p-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-500" /> Your Badges
          </h2>
          {badges.length === 0 ? (
            <div className="text-center py-8">
              <Award className="w-12 h-12 text-gray-300 dark:text-gray-700 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400 text-sm">No badges yet. Keep contributing!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {badges.map((b, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50"
                >
                  <span className="text-2xl">{BADGE_ICONS[b.name] || '🏅'}</span>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{b.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{b.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Links / Activity */}
        <div className="glass-card p-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-500" /> Quick Actions
          </h2>
          <div className="space-y-3">
            <Link
              to="/"
              className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50 hover:border-brand-300 dark:hover:border-brand-700 transition-all group"
            >
              <div className="flex items-center gap-3">
                <Lightbulb className="w-5 h-5 text-brand-500" />
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">Browse Problems</p>
                  <p className="text-xs text-gray-500">Find challenges to solve</p>
                </div>
              </div>
              <span className="text-brand-500 group-hover:translate-x-1 transition-transform">→</span>
            </Link>
            <Link
              to="/leaderboard"
              className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50 hover:border-brand-300 dark:hover:border-brand-700 transition-all group"
            >
              <div className="flex items-center gap-3">
                <Award className="w-5 h-5 text-amber-500" />
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">Leaderboard</p>
                  <p className="text-xs text-gray-500">See how you rank</p>
                </div>
              </div>
              <span className="text-brand-500 group-hover:translate-x-1 transition-transform">→</span>
            </Link>
            <Link
              to="/problems/new"
              className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50 hover:border-brand-300 dark:hover:border-brand-700 transition-all group"
            >
              <div className="flex items-center gap-3">
                <Plus className="w-5 h-5 text-emerald-500" />
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">Post a Problem</p>
                  <p className="text-xs text-gray-500">Share a challenge with the community</p>
                </div>
              </div>
              <span className="text-brand-500 group-hover:translate-x-1 transition-transform">→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
