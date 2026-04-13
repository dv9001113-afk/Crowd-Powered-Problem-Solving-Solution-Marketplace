import { Link } from 'react-router-dom';
import { MessageSquare, Lightbulb, Clock, ArrowUp, Eye, Tag } from 'lucide-react';
import { formatDate, formatDeadline, truncate, formatNumber, difficultyColors } from '../utils/helpers';

export default function ProblemCard({ problem, index }) {
  const deadline = formatDeadline(problem.deadline);

  return (
    <Link
      to={`/problems/${problem._id}`}
      id={`problem-card-${problem._id}`}
      className="glass-card-hover block p-6 group scroll-reveal relative overflow-hidden animate-stagger-up"
      style={{ '--stagger-delay': `${index * 0.1}s`, animationDelay: 'var(--stagger-delay)' }}
    >

      {/* Header: difficulty + status */}
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-brand-500/0 via-brand-400/5 to-cyan-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
      
      <div className="relative flex items-center gap-2 mb-4 flex-wrap">
        <span className={`px-3 py-1 rounded-full text-sm font-bold shadow-md animate-pulse-slow group-hover:animate-bounce-gentle ${difficultyColors[problem.difficulty] || difficultyColors.intermediate}`}>
          {problem.difficulty?.toUpperCase() || 'INTERMEDIATE'}
        </span>
        {problem.status === 'open' && (
          <span className="badge-success px-3 py-1 shadow-sm animate-float">
            Open
          </span>
        )}
        {problem.bountyPoints > 0 && (
          <span className="badge-warning px-3 py-1 shadow-sm animate-sparkle">
            🏆 {formatNumber(problem.bountyPoints)} pts
          </span>
        )}
      </div>


      {/* Title */}
      <h3 className="text-xl md:text-2xl font-black bg-gradient-to-r from-brand-700 via-brand-600 to-accent-500 dark:from-white dark:via-blue-300 dark:to-spider-400 bg-clip-text text-transparent mb-3 group-hover:scale-105 transition-all duration-500 line-clamp-2 relative">
        {problem.title}
        <div className="absolute -inset-1 bg-gradient-to-r from-brand-500/20 dark:from-spider-500/20 to-transparent rounded-lg blur opacity-75 group-hover:opacity-100 transition-all duration-500 -z-10 animate-pulse-glow" />
      </h3>

      {/* Description preview */}
      <p className="text-base leading-relaxed text-gray-700 dark:text-gray-200 mb-5 line-clamp-3 backdrop-blur-sm px-3 py-2 rounded-xl animate-slide-up">
        {truncate(problem.description, 160)}
      </p>


      {/* Tags */}
      {problem.tags?.length > 0 && (
        <div className="flex items-center gap-2 mb-6 flex-wrap">
          <Tag className="w-4 h-4 text-brand-500 animate-pulse-slow shrink-0" />
          <div className="flex flex-wrap gap-1.5">
            {problem.tags.slice(0, 4).map((tag, i) => (
              <span
                key={tag}
                className="badge group relative overflow-hidden hover:animate-sparkle transition-all"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                {tag}
                <span className="absolute inset-0 bg-brand-500/20 scale-0 group-hover:scale-100 rounded-full transition-transform origin-center duration-300" />
              </span>
            ))}
            {problem.tags.length > 4 && (
              <span className="text-sm font-semibold text-slate-600 dark:text-gray-300 bg-brand-100 dark:bg-dark-600/80 px-3 py-1 rounded-xl animate-bounce-gentle">
                +{problem.tags.length - 4}
              </span>
            )}
          </div>
        </div>
      )}


      {/* Footer: stats + meta */}
      <div className="flex items-center justify-between pt-5 border-t-2 border-brand-200 dark:border-dark-600/50 backdrop-blur-sm">
        <div className="flex items-center gap-6 text-sm font-semibold">
          <span className="glass-card-hover p-2 rounded-xl group flex items-center gap-2 hover:shadow-brand-500/30 transition-all">
            <Lightbulb className="w-4 h-4 text-brand-500 group-hover:animate-sparkle" />
            <span className="group-hover:text-brand-600">{formatNumber(problem.solutionCount || 0)}</span>
          </span>
          <span className="glass-card-hover p-2 rounded-xl group flex items-center gap-2 hover:shadow-brand-500/30 transition-all">
            <MessageSquare className="w-4 h-4 text-emerald-500 group-hover:animate-sparkle" />
            <span className="group-hover:text-emerald-600">{formatNumber(problem.commentCount || 0)}</span>
          </span>
          <span className="glass-card-hover p-2 rounded-xl group flex items-center gap-2 hover:shadow-brand-500/30 transition-all">
            <Eye className="w-4 h-4 text-brand-500 group-hover:animate-sparkle" />
            <span className="group-hover:text-brand-600">{formatNumber(problem.viewCount || 0)}</span>
          </span>
        </div>

        <div className="flex flex-col items-end gap-1">
          {deadline.text !== 'No deadline' && (
            <span className={`flex items-center gap-1.5 px-3 py-1 rounded-xl font-bold shadow-lg ${deadline.passed ? 'bg-red-100 dark:bg-spider-900/60 text-red-700 dark:text-red-300' : deadline.urgent ? 'bg-amber-100 dark:bg-spider-800/60 text-amber-700 dark:text-amber-300 animate-pulse' : 'bg-brand-100 dark:bg-dark-700/60 text-brand-700 dark:text-dark-200'}`}>
              <Clock className="w-4 h-4" />
              {deadline.text}
            </span>
          )}
          <span className="text-xs text-slate-600 dark:text-gray-400 font-medium backdrop-blur-sm px-2 py-1 rounded-lg">{formatDate(problem.createdAt)}</span>
        </div>
      </div>


      {/* Creator */}
      {problem.creator && (
        <div className="flex items-center gap-3 mt-4 pt-4 border-t-2 border-dashed border-brand-300 dark:border-spider-600/50">
          <div className="relative">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 dark:from-spider-600 dark:to-blue-500 flex items-center justify-center text-white font-bold text-lg shadow-xl animate-float">
              {problem.creator.name?.[0]?.toUpperCase() || '?'}
            </div>
            <div className="absolute -inset-1 bg-brand-500/20 dark:bg-spider-500/20 rounded-2xl blur animate-pulse opacity-60" />
          </div>
          <div>
            <span className="block font-bold text-sm text-slate-900 dark:text-white">
              {problem.creator.name}
            </span>
            <span className="text-xs text-brand-600 dark:text-spider-400 font-semibold animate-pulse-slow">Creator</span>
          </div>
        </div>
      )}
    </Link>
  );
}

