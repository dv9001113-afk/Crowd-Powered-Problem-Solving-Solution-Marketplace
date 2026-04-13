import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import ProblemCard from '../components/ProblemCard';
import { SkeletonCard } from '../components/Loader';
import {
  Search, Filter, Plus, TrendingUp, Clock, Flame,
  ChevronLeft, ChevronRight, Zap, ArrowRight, Trophy,
  AlertCircle,
} from 'lucide-react';

const SORT_OPTIONS = [
  { key: 'newest', label: 'Newest', icon: <Clock className="w-4 h-4" /> },
  { key: 'popular', label: 'Popular', icon: <Flame className="w-4 h-4" /> },
  { key: 'deadline', label: 'Deadline', icon: <TrendingUp className="w-4 h-4" /> },
];

const TAG_PRESETS = ['javascript', 'python', 'ai', 'devops', 'design', 'mobile', 'blockchain', 'security'];

export default function Home() {
  const { isAuthenticated } = useAuth();
const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
// const [error, setError] = useState(null); // Moved to ref pattern
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [selectedTags, setSelectedTags] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [showFilters, setShowFilters] = useState(false);
// Fixed: useRef instead of state to avoid infinite loop
  const fetchIdRef = useRef(0);

const fetchProblems = useCallback(async () => {
    const fetchId = ++fetchIdRef.current;
    setLoading(true);
// setError(null);
    try {
      const params = { page, limit: 9, sort };
      if (search) params.search = search;
      if (selectedTags.length) params.tags = selectedTags.join(',');
      params.active = 'true';
      console.log(`🔄 Home fetch #${fetchId}:`, params);

      const res = await api.get('/problems', { params });
      if (fetchId === fetchIdRef.current) {
        const fetchedProblems = res.data.data.problems || [];
        console.log(`✅ Home loaded ${fetchedProblems.length} problems (fetch #${fetchId})`);
        setProblems(fetchedProblems);
        setPagination(res.data.data.pagination || {});
      }
    } catch (err) {
      console.error(`❌ Home fetch #${fetchId} failed:`, err.response?.status || err.message);
      if (fetchId === fetchIdRef.current) {
        console.error('Problems load failed:', err.response?.data || err.message);
        setProblems([]);
      }
    } finally {
      if (fetchId === fetchIdRef.current) {
        setLoading(false);
      }
    }
  }, [page, sort, search, selectedTags]);

  useEffect(() => {
    fetchProblems();
  }, [fetchProblems]);

  // Debounced search
  useEffect(() => {
    setPage(1);
  }, [search, sort, selectedTags]);

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden gradient-bg py-20 md:py-32 lg:py-40">
        {/* Parallax background layers */}
        <div className="absolute inset-0">
          <div className="absolute top-10 left-10 w-72 h-72 md:w-96 md:h-96 rounded-full bg-white/10 blur-3xl animate-float parallax-layer slow" style={{ '--delay': '0s' }} />
          <div className="absolute bottom-10 right-10 w-80 h-80 md:w-96 md:h-96 rounded-full bg-purple-500/15 blur-3xl animate-float parallax-layer fast" style={{ '--delay': '-2s' }} />
          <div className="absolute top-1/4 left-1/4 w-48 h-48 md:w-64 md:h-64 rounded-full bg-brand-400/10 blur-2xl animate-pulse parallax-layer" style={{ '--delay': '-1s' }} />
          <div className="absolute bottom-1/4 right-1/4 w-40 h-40 md:w-56 md:h-56 rounded-full bg-emerald-400/10 blur-2xl animate-bounce-gentle parallax-layer" style={{ '--delay': '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] md:w-[700px] h-[500px] md:h-[700px] rounded-full bg-gradient-to-r from-brand-500/8 via-purple-500/5 to-brand-600/8 blur-3xl animate-pulse-glow parallax-layer center" style={{ '--delay': '0s' }} />
          <div className="hero-particles">
            {Array.from({ length: 14 }).map((_, idx) => (
              <span
                key={idx}
                className={`hero-particle ${idx % 4 === 0 ? 'hero-particle-star' : ''}`}
                style={{
                  top: `${(idx * 11 + 8) % 100}%`,
                  left: `${(idx * 13 + 3) % 100}%`,
                  width: `${4 + (idx % 3) * 3}px`,
                  height: `${4 + (idx % 3) * 3}px`,
                  animationDelay: `${idx * 0.25}s`,
                }}
              />
            ))}
          </div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Status badge */}
          <div className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-white/20 backdrop-blur-xl border border-white/30 shadow-xl hover:shadow-brand-500/20 hover:scale-105 transition-all duration-500 glass-card-hover mb-8 animate-slide-up">
            <Zap className="w-5 h-5 animate-sparkle drop-shadow-lg" />
            <span className="text-lg font-bold text-white/95 tracking-wide">Crowd-Powered Problem Solving</span>
          </div>

          {/* Hero title */}
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black leading-none mb-6 md:mb-8 animate-slide-up animation-delay-200">
            <span className="block text-white/95 drop-shadow-2xl mb-4 md:mb-6">Solve Problems.</span>
            <span className="block text-white/80 animate-float slow mb-4 md:mb-6 drop-shadow-xl">Build Solutions.</span>
            <span className="block bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 bg-clip-text text-transparent animate-shimmer drop-shadow-2xl text-4xl md:text-6xl lg:text-7xl font-thin tracking-wide">
              Earn Recognition
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-xl md:text-2xl text-white/75 max-w-3xl mx-auto mb-10 lg:mb-12 leading-relaxed backdrop-blur-sm bg-white/5 px-6 py-4 rounded-2xl border border-white/10 animate-slide-up animation-delay-400">
            Discover real-world challenges, submit innovative solutions, and climb the global leaderboard.
            <br className="hidden md:inline" />
            <span className="font-semibold bg-gradient-to-r from-emerald-300 to-emerald-400 bg-clip-text text-transparent">The best ideas rise to the top through community voting.</span>
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 mb-4 animate-slide-up animation-delay-600">
            {isAuthenticated ? (
              <Link 
                to="/dashboard" 
                className="glass-card-hover p-6 rounded-3xl shadow-2xl border-0 text-lg font-bold flex items-center gap-3 max-w-sm w-full justify-center hover:shadow-brand-600/40 hover:scale-[1.02] transition-all duration-500 group backdrop-blur-xl"
              >
                <div className="w-3 h-3 bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full animate-ping" />
                Go to Dashboard <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
              </Link>
            ) : (
              <>
                <Link 
                  to="/signup" 
                  className="glass-card-hover p-6 rounded-3xl shadow-2xl text-lg font-bold text-gray-900 flex items-center gap-3 max-w-sm w-full justify-center bg-gradient-to-r from-white/90 to-white shadow-white/50 hover:shadow-brand-500/30 hover:scale-[1.02] transition-all duration-500 group"
                >
                  Get Started <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link 
                  to="/leaderboard" 
                  className="glass-card p-6 rounded-3xl text-lg font-bold flex items-center gap-3 max-w-sm w-full justify-center backdrop-blur-xl border border-white/30 hover:bg-white/20 hover:shadow-brand-500/20 hover:scale-105 transition-all duration-500"
                >
                  View Leaderboard <Trophy className="w-6 h-6" />
                </Link>
              </>
            )}
          </div>

          {/* Stats */}
          <div className="flex flex-wrap justify-center gap-8 mt-12 lg:mt-16 animate-fade-in animation-delay-800">
            <div className="glass-card p-6 rounded-2xl text-center min-w-[140px]">
              <div className="text-3xl font-black text-white mb-1 animate-float">1,247</div>
              <div className="text-sm text-white/70 font-medium uppercase tracking-wide">Active Problems</div>
            </div>
            <div className="glass-card p-6 rounded-2xl text-center min-w-[140px]">
              <div className="text-3xl font-black text-white mb-1 animate-float" style={{ '--delay': '0.5s' }}>5,892</div>
              <div className="text-sm text-white/70 font-medium uppercase tracking-wide">Solutions</div>
            </div>
            <div className="glass-card p-6 rounded-2xl text-center min-w-[140px]">
              <div className="text-3xl font-black text-white mb-1 animate-float" style={{ '--delay': '1s' }}>12.4K</div>
              <div className="text-sm text-white/70 font-medium uppercase tracking-wide">Votes Cast</div>
            </div>
          </div>
        </div>
      </section>


      {/* Problem Feed */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header + Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <h2 className="section-title">Problem Feed</h2>

          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <Link to="/problems/new" className="btn-primary">
                <Plus className="w-4 h-4" /> New Problem
              </Link>
            )}
          </div>
        </div>

        {/* Search + Sort + Filter Toggle */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
            <input
              type="text"
              id="search-problems"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search problems..."
              className="input-field !pl-11"
            />
          </div>

          {/* Sort */}
          <div className="flex items-center glass-card !rounded-xl p-1 gap-0.5">
            {SORT_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                onClick={() => setSort(opt.key)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all
                  ${sort === opt.key
                    ? 'bg-brand-600 text-white shadow-md'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
              >
                {opt.icon} <span className="hidden sm:inline">{opt.label}</span>
              </button>
            ))}
          </div>

          {/* Filter toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary ${showFilters ? '!bg-brand-100 dark:!bg-brand-900/30 !text-brand-700 dark:!text-brand-300 !border-brand-300 dark:!border-brand-700' : ''}`}
          >
            <Filter className="w-4 h-4" /> Filters
          </button>
        </div>

        {/* Tag filters */}
        {showFilters && (
          <div className="glass-card p-4 mb-6 animate-slide-down">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Filter by tags:</p>
            <div className="flex flex-wrap gap-2">
              {TAG_PRESETS.map((tag) => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all
                    ${selectedTags.includes(tag)
                      ? 'bg-brand-600 text-white shadow-md'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                >
                  {tag}
                </button>
              ))}
              {selectedTags.length > 0 && (
                <button
                  onClick={() => setSelectedTags([])}
                  className="px-3 py-1.5 rounded-full text-xs font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : problems.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
              {error ? <AlertCircle className="w-8 h-8 text-red-400" /> : <Search className="w-8 h-8 text-gray-400" />}
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No problems found</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">Try adjusting search/filters or seed data.</p>
            <div className="space-y-2 mb-6 text-sm text-gray-500 dark:text-gray-400">
              <p>• <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded font-mono">cd server && node seeds.js</code></p>
              <p>• <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded font-mono">npm start</code></p>
            </div>
            {isAuthenticated && (
              <Link to="/problems/new" className="btn-primary">
                <Plus className="w-4 h-4" /> Create the first one
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {problems.map((p) => (
              <ProblemCard key={p._id} problem={p} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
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
      </section>
    </div>
  );
}
