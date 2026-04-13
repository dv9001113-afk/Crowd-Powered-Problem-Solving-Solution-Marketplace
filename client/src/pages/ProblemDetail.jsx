import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import SolutionCard from '../components/SolutionCard';
import CommentSection from '../components/CommentSection';
import { PageLoader, SkeletonSolution } from '../components/Loader';
import Modal from '../components/Modal';
import {
  ArrowLeft, Tag, Clock, Eye, MessageSquare, Lightbulb,
  Send, Award, Pencil, Trash2, Calendar,
} from 'lucide-react';
import { formatDate, formatDeadline, difficultyColors, statusColors, getErrorMsg } from '../utils/helpers';

export default function ProblemDetail() {
  const { id } = useParams();
  const { user, isAuthenticated, refreshUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [problem, setProblem] = useState(null);
  const [solutions, setSolutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [solLoading, setSolLoading] = useState(true);
  const [ranked, setRanked] = useState(true);
  const [showSolutionModal, setShowSolutionModal] = useState(false);
  const [solutionContent, setSolutionContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchProblem = useCallback(async () => {
    try {
      const res = await api.get(`/problems/${id}`);
      setProblem(res.data.data);
    } catch {
      toast.error('Problem not found');
      navigate('/');
    } finally {
      setLoading(false);
    }
  }, [id, navigate, toast]);

  useEffect(() => {
    fetchProblem();
  }, [fetchProblem]);

  // Fetch solutions
  const fetchSolutions = useCallback(async () => {
    setSolLoading(true);
    try {
      const res = await api.get(`/problems/${id}/solutions`, {
        params: { ranked: ranked.toString(), limit: 50 },
      });
      setSolutions(res.data.data.solutions || []);
    } catch {
      // silent
    } finally {
      setSolLoading(false);
    }
  }, [id, ranked]);

  useEffect(() => {
    if (!loading) fetchSolutions();
  }, [fetchSolutions, loading]);

  // Submit solution
  const handleSubmitSolution = async (e) => {
    e.preventDefault();
    if (!solutionContent.trim()) return;
    setSubmitting(true);
    try {
      await api.post(`/problems/${id}/solutions`, { content: solutionContent.trim() });
      toast.success('Solution submitted!');
      setSolutionContent('');
      setShowSolutionModal(false);
      fetchSolutions();
      fetchProblem(); // Refresh problem solution count
      refreshUser(); // Refresh user stats in auth context
    } catch (err) {
      toast.error(getErrorMsg(err));
    } finally {
      setSubmitting(false);
    }
  }; 

  // Delete problem
  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this problem?')) return;
    try {
      await api.delete(`/problems/${id}`);
      toast.success('Problem deleted');
      navigate('/');
    } catch (err) {
      toast.error(getErrorMsg(err));
    }
  };

  if (loading) return <PageLoader />;
  if (!problem) return null;

  const isOwner = user?._id === problem.creator?._id;
  const deadline = formatDeadline(problem.deadline);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back button */}
      <Link to="/" className="btn-ghost !px-0 mb-6 inline-flex">
        <ArrowLeft className="w-4 h-4" /> Back to problems
      </Link>

      {/* Problem Header Card */}
      <div className="glass-card p-6 md:p-8 mb-6 animate-fade-in">
        {/* Badges */}
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${difficultyColors[problem.difficulty] || ''}`}>
            {problem.difficulty}
          </span>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[problem.status] || ''}`}>
            {problem.status?.replace('_', ' ')}
          </span>
          {problem.bountyPoints > 0 && (
            <span className="badge-warning flex items-center gap-1">
              <Award className="w-3 h-3" /> {problem.bountyPoints} pts bounty
            </span>
          )}
        </div>

        {/* Title */}
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-4 leading-tight">
          {problem.title}
        </h1>

        {/* Meta */}
        <div className="flex items-center gap-4 flex-wrap text-sm text-gray-500 dark:text-gray-400 mb-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
              {problem.creator?.name?.[0]?.toUpperCase() || '?'}
            </div>
            <span className="font-medium">{problem.creator?.name}</span>
          </div>
          <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {formatDate(problem.createdAt)}</span>
          <span className="flex items-center gap-1"><Eye className="w-4 h-4" /> {problem.viewCount || 0} views</span>
          <span className="flex items-center gap-1"><Lightbulb className="w-4 h-4" /> {problem.solutionCount || 0} solutions</span>
          <span className="flex items-center gap-1"><MessageSquare className="w-4 h-4" /> {problem.commentCount || 0} comments</span>
          {deadline.text !== 'No deadline' && (
            <span className={`flex items-center gap-1 ${deadline.passed ? 'text-red-500' : deadline.urgent ? 'text-amber-500' : ''}`}>
              <Clock className="w-4 h-4" /> {deadline.text}
            </span>
          )}
        </div>

        {/* Description */}
        <div className="prose prose-sm dark:prose-invert max-w-none mb-6">
          <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
            {problem.description}
          </p>
        </div>

        {/* Tags */}
        {problem.tags?.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap mb-6">
            <Tag className="w-4 h-4 text-gray-400" />
            {problem.tags.map((tag) => (
              <span key={tag} className="badge">{tag}</span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
          {isAuthenticated && problem.status === 'open' && (
            <button
              onClick={() => setShowSolutionModal(true)}
              className="btn-primary"
            >
              <Send className="w-4 h-4" /> Submit Solution
            </button>
          )}
          {isOwner && (
            <>
              <Link to={`/problems/${id}/edit`} className="btn-secondary">
                <Pencil className="w-4 h-4" /> Edit
              </Link>
              <button onClick={handleDelete} className="btn-danger">
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            </>
          )}
        </div>
      </div>

      {/* Solutions Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">Solutions ({solutions.length})</h2>
          <button
            onClick={() => setRanked(!ranked)}
            className={`btn-secondary text-sm ${ranked ? '!bg-brand-100 dark:!bg-brand-900/30 !text-brand-700 dark:!text-brand-300' : ''}`}
          >
            {ranked ? '🧠 AI Ranked' : '🕐 By Date'}
          </button>
        </div>

        {solLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => <SkeletonSolution key={i} />)}
          </div>
        ) : solutions.length === 0 ? (
          <div className="glass-card p-8 text-center">
            <Lightbulb className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400 mb-4">No solutions yet. Be the first to contribute!</p>
            {isAuthenticated && problem.status === 'open' && (
              <button onClick={() => setShowSolutionModal(true)} className="btn-primary">
                <Send className="w-4 h-4" /> Submit Solution
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {solutions.map((s, idx) => (
              <SolutionCard
                key={s._id}
                solution={s}
                rank={ranked ? idx + 1 : null}
                onVoteChange={fetchSolutions}
              />
            ))}
          </div>
        )}
      </div>

      {/* Comments Section */}
      <div className="glass-card p-6">
        <CommentSection commentableId={id} onModel="Problem" />
      </div>

      {/* Submit Solution Modal */}
      <Modal
        isOpen={showSolutionModal}
        onClose={() => setShowSolutionModal(false)}
        title="Submit Your Solution"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmitSolution}>
          <textarea
            value={solutionContent}
            onChange={(e) => setSolutionContent(e.target.value)}
            placeholder="Describe your solution in detail. Include code snippets, diagrams, or step-by-step instructions..."
            rows={10}
            className="input-field !rounded-xl mb-4 resize-y min-h-[200px]"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowSolutionModal(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={!solutionContent.trim() || submitting} className="btn-primary">
              <Send className="w-4 h-4" /> {submitting ? 'Submitting...' : 'Submit Solution'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
