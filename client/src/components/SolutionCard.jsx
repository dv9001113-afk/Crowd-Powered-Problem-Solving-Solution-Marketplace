import { useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ThumbsUp, ThumbsDown, MessageSquare, Clock, History, Award, Pencil, Save, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { formatDate, formatNumber, getErrorMsg } from '../utils/helpers';

export default function SolutionCard({ solution, onVoteChange, rank }) {
  const { user, refreshUser, isAuthenticated } = useAuth();
  const toast = useToast();
  const [voting, setVoting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [localVotes, setLocalVotes] = useState({
    upvotes: solution.upvotes || 0,
    downvotes: solution.downvotes || 0,
    netVotes: solution.netVotes || 0,
  });

  useEffect(() => {
    if (editing) {
      setEditContent(solution.content);
    }
  }, [editing, solution.content]);

  const handleUpdate = useCallback(async () => {
    if (!editContent.trim()) return;
    try {
      await api.patch(`/solutions/${solution._id}`, { content: editContent.trim() });
      toast.success('Solution updated!');
      setEditing(false);
      refreshUser(); // Update stats
      onVoteChange?.(); // Parent refresh (solutions list)
    } catch (err) {
      toast.error(getErrorMsg(err));
    }
  }, [editContent, solution._id, toast, onVoteChange, refreshUser]);

  const handleVote = async (value) => {
    if (!isAuthenticated) {
      toast.warning('Login to vote');
      return;
    }
    if (voting) return;
    setVoting(true);
    try {
      const res = await api.post(`/solutions/${solution._id}/vote`, { value });
      setLocalVotes(res.data.data);
      toast.success(res.data.message);
      onVoteChange?.();
    } catch (err) {
      toast.error(getErrorMsg(err));
    } finally {
      setVoting(false);
    }
  };

  return (
    <div
      id={`solution-card-${solution._id}`}
      className="glass-card p-5 animate-fade-in"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          {/* Rank badge */}
          {rank != null && (
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold 
              ${rank === 1 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300' :
                rank === 2 ? 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300' :
                rank === 3 ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300' :
                'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'}`}
            >
              #{rank}
            </div>
          )}

          {/* Author */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
              {solution.author?.name?.[0]?.toUpperCase() || '?'}
            </div>
            <div>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">
                {solution.author?.name || 'Anonymous'}
              </span>
              <p className="text-xs text-gray-400">{formatDate(solution.createdAt)}</p>
            </div>
          </div>
        </div>

        {/* Status + Version */}
        <div className="flex items-center gap-2">
          {solution.status === 'accepted' && (
            <span className="badge-success flex items-center gap-1">
              <Award className="w-3 h-3" /> Accepted
            </span>
          )}
          <span className="flex items-center gap-1 text-xs text-gray-400">
            <History className="w-3 h-3" /> v{solution.currentVersion || 1}
          </span>
          {user?._id === solution.author?._id && (
            <Pencil 
              className="w-4 h-4 text-gray-400 hover:text-brand-500 cursor-pointer transition-colors ml-1" 
              onClick={() => setEditing(true)} 
              title="Edit solution"
            />
          )}
        </div>
      </div>

      {/* Content */}
      <div className="mb-4">
        {editing ? (
          <div className="space-y-3">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="input-field w-full min-h-[120px] resize-vertical"
              placeholder="Update your solution..."
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setEditing(false);
                  setEditContent('');
                }}
                className="flex items-center gap-1 px-4 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                disabled={!editContent.trim()}
                className="flex items-center gap-1 px-4 py-1.5 text-sm bg-brand-500 hover:bg-brand-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-3.5 h-3.5" />
                Update
              </button>
            </div>
          </div>
        ) : (
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
              {solution.content}
            </p>
          </div>
        )}
      </div>

      {/* Rank Score */}
      {solution.rankScore != null && solution.rankScore > 0 && (
        <div className="mb-3">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
            <span>AI Rank Score</span>
            <span className="font-semibold text-brand-500">{solution.rankScore}</span>
          </div>
          <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-500 to-purple-500 transition-all duration-500"
              style={{ width: `${Math.min(solution.rankScore, 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Footer: votes + stats */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-1">
          <button
            onClick={() => handleVote(1)}
            disabled={voting}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium
                       hover:bg-emerald-50 dark:hover:bg-emerald-900/20 
                       text-gray-500 hover:text-emerald-600 dark:hover:text-emerald-400
                       transition-colors disabled:opacity-50"
          >
            <ThumbsUp className="w-4 h-4" />
            <span>{formatNumber(localVotes.upvotes)}</span>
          </button>
          <button
            onClick={() => handleVote(-1)}
            disabled={voting}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium
                       hover:bg-red-50 dark:hover:bg-red-900/20
                       text-gray-500 hover:text-red-500
                       transition-colors disabled:opacity-50"
          >
            <ThumbsDown className="w-4 h-4" />
            <span>{formatNumber(localVotes.downvotes)}</span>
          </button>
          <span className={`ml-2 text-sm font-bold ${localVotes.netVotes > 0 ? 'text-emerald-500' : localVotes.netVotes < 0 ? 'text-red-500' : 'text-gray-400'}`}>
            {localVotes.netVotes > 0 ? '+' : ''}{localVotes.netVotes}
          </span>
        </div>

        <span className="flex items-center gap-1 text-xs text-gray-400">
          <MessageSquare className="w-3.5 h-3.5" />
          {formatNumber(solution.commentCount || 0)} comments
        </span>
      </div>
    </div>
  );
}
