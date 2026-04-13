import { useState, useEffect } from 'react';
import api from '../services/api';
import { PageLoader } from '../components/Loader';
import { formatNumber, getInitials } from '../utils/helpers';
import {
  Trophy, Medal, Crown, Zap, ChevronLeft, ChevronRight,
  TrendingUp, Award,
} from 'lucide-react';

const PODIUM_STYLES = [
  { gradient: 'from-amber-400 to-yellow-500', shadow: 'shadow-amber-500/30', icon: <Crown className="w-6 h-6" />, ring: 'ring-amber-400' },
  { gradient: 'from-gray-300 to-gray-400', shadow: 'shadow-gray-400/30', icon: <Medal className="w-5 h-5" />, ring: 'ring-gray-400' },
  { gradient: 'from-orange-400 to-amber-600', shadow: 'shadow-orange-500/30', icon: <Medal className="w-5 h-5" />, ring: 'ring-orange-400' },
];

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      setIsReady(false);
      try {
        const res = await api.get('/gamification/leaderboard', {
          params: { page, limit: 20 },
        });
        setLeaderboard(res.data.data.leaderboard || []);
        setPagination(res.data.data.pagination || {});
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [page]);

  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => setIsReady(true), 150);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [loading]);

  if (loading) return <PageLoader />;

  const top3 = leaderboard.filter((u) => u.rank <= 3);
  const rest = leaderboard.filter((u) => u.rank > 3);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-10 animate-fade-in">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 text-sm font-semibold mb-4">
          <Trophy className="w-4 h-4" /> Community Leaderboard
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
          Top Contributors
        </h1>
        <p className="text-gray-500 dark:text-gray-400 max-w-lg mx-auto">
          The brightest minds solving real-world problems. Earn points by posting solutions, getting upvotes, and engaging with the community.
        </p>
      </div>

      {/* Top 3 Podium */}
      {top3.length > 0 && page === 1 && (
        <div className={`flex items-end justify-center gap-4 md:gap-6 mb-12 leaderboard-top-card ${isReady ? 'animate-entrance opacity-100' : ''}`}>
          {/* 2nd place */}
          {top3[1] && (
            <div className="flex flex-col items-center" style={{ animationDelay: '0.1s' }}>
              <div className={`relative w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br ${PODIUM_STYLES[1].gradient} flex items-center justify-center text-white text-xl md:text-2xl font-bold shadow-xl ${PODIUM_STYLES[1].shadow} ring-4 ${PODIUM_STYLES[1].ring}`}>
                {getInitials(top3[1].name)}
                <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-white dark:bg-gray-900 flex items-center justify-center shadow-md">
                  <span className="text-gray-400 text-xs font-bold">2</span>
                </div>
              </div>
              <p className="mt-3 text-sm font-semibold text-gray-900 dark:text-white truncate max-w-[90px]">{top3[1].name}</p>
              <p className="text-xs text-gray-500 flex items-center gap-1"><Zap className="w-3 h-3 text-amber-500" />{formatNumber(top3[1].points)} pts</p>
              <div className="mt-2 w-20 md:w-24 h-20 md:h-24 rounded-t-xl bg-gradient-to-b from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800" />
            </div>
          )}

          {/* 1st place */}
          {top3[0] && (
            <div className="flex flex-col items-center -mt-4">
              <div className="text-amber-400 mb-1">{PODIUM_STYLES[0].icon}</div>
              <div className={`relative w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br ${PODIUM_STYLES[0].gradient} flex items-center justify-center text-white text-2xl md:text-3xl font-bold shadow-2xl ${PODIUM_STYLES[0].shadow} ring-4 ${PODIUM_STYLES[0].ring} animate-pulse-slow`}>
                {getInitials(top3[0].name)}
                <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-white dark:bg-gray-900 flex items-center justify-center shadow-md">
                  <span className="text-amber-500 text-sm font-bold">1</span>
                </div>
              </div>
              <p className="mt-3 text-base font-bold text-gray-900 dark:text-white truncate max-w-[110px]">{top3[0].name}</p>
              <p className="text-sm text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1"><Zap className="w-4 h-4" />{formatNumber(top3[0].points)} pts</p>
              <div className="mt-2 w-24 md:w-28 h-28 md:h-32 rounded-t-xl bg-gradient-to-b from-amber-300 to-amber-400 dark:from-amber-700 dark:to-amber-800" />
            </div>
          )}

          {/* 3rd place */}
          {top3[2] && (
            <div className="flex flex-col items-center">
              <div className={`relative w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br ${PODIUM_STYLES[2].gradient} flex items-center justify-center text-white text-xl md:text-2xl font-bold shadow-xl ${PODIUM_STYLES[2].shadow} ring-4 ${PODIUM_STYLES[2].ring}`}>
                {getInitials(top3[2].name)}
                <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-white dark:bg-gray-900 flex items-center justify-center shadow-md">
                  <span className="text-orange-500 text-xs font-bold">3</span>
                </div>
              </div>
              <p className="mt-3 text-sm font-semibold text-gray-900 dark:text-white truncate max-w-[90px]">{top3[2].name}</p>
              <p className="text-xs text-gray-500 flex items-center gap-1"><Zap className="w-3 h-3 text-amber-500" />{formatNumber(top3[2].points)} pts</p>
              <div className="mt-2 w-20 md:w-24 h-16 md:h-20 rounded-t-xl bg-gradient-to-b from-orange-300 to-orange-400 dark:from-orange-800 dark:to-orange-900" />
            </div>
          )}
        </div>
      )}

      {/* Table for remaining users */}
      <div className="glass-card overflow-hidden">
        <div className="p-4 border-b border-gray-100 dark:border-gray-800">
          <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-brand-500" /> Rankings
          </h2>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {(page === 1 ? rest : leaderboard).map((user, idx) => (
            <div
              key={user._id}
              className={`flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors animate-entrance leaderboard-row ${isReady ? 'opacity-100' : ''}`}
              style={{ animationDelay: `${idx * 80 + 180}ms` }}
            >
              {/* Rank */}
              <div className="w-10 text-center">
                <span className="text-lg font-bold text-gray-400">
                  {user.rank}
                </span>
              </div>

              {/* Avatar */}
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-400 to-purple-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                {getInitials(user.name)}
              </div>

              {/* Name + badges */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user.name}</p>
                {user.badges?.length > 0 && (
                  <div className="flex items-center gap-1 mt-0.5">
                    <Award className="w-3 h-3 text-amber-500" />
                    <span className="text-xs text-gray-400">{user.badges.length} badge{user.badges.length !== 1 ? 's' : ''}</span>
                  </div>
                )}
              </div>

              {/* Points */}
              <div className="text-right">
                <p className="text-lg font-bold text-brand-600 dark:text-brand-400 flex items-center gap-1">
                  <Zap className="w-4 h-4 text-amber-500" />
                  {formatNumber(user.points)}
                </p>
                <p className="text-xs text-gray-400">points</p>
              </div>
            </div>
          ))}

          {leaderboard.length === 0 && (
            <div className="p-12 text-center">
              <Trophy className="w-12 h-12 text-gray-300 dark:text-gray-700 mx-auto mb-3" />
              <p className="text-gray-500">No users on the leaderboard yet.</p>
            </div>
          )}
        </div>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={!pagination.hasPrevPage}
            className="btn-secondary !px-3 disabled:opacity-30"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-medium text-gray-600 dark:text-gray-400 px-3">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={!pagination.hasNextPage}
            className="btn-secondary !px-3 disabled:opacity-30"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
