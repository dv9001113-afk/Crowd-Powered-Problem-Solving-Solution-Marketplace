import { useState, useEffect, useCallback } from 'react';
import { Send, CornerDownRight, Edit3, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { formatDate, getErrorMsg, getInitials } from '../utils/helpers';

export default function CommentSection({ commentableId, onModel }) {
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [replyTo, setReplyTo] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editBody, setEditBody] = useState('');

  const fetchComments = useCallback(async () => {
    try {
      const res = await api.get('/comments', {
        params: { commentableId, onModel, limit: 50 },
      });
      setComments(res.data.data.comments || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [commentableId, onModel]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSubmitting(true);
    try {
      await api.post('/comments', {
        body: body.trim(),
        commentableId,
        onModel,
        parentComment: replyTo || undefined,
      });
      setBody('');
      setReplyTo(null);
      toast.success('Comment added');
      fetchComments();
    } catch (err) {
      toast.error(getErrorMsg(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (id) => {
    if (!editBody.trim()) return;
    try {
      await api.patch(`/comments/${id}`, { body: editBody.trim() });
      setEditingId(null);
      toast.success('Comment updated');
      fetchComments();
    } catch (err) {
      toast.error(getErrorMsg(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await api.delete(`/comments/${id}`);
      toast.success('Comment deleted');
      fetchComments();
    } catch (err) {
      toast.error(getErrorMsg(err));
    }
  };

  const CommentItem = ({ comment, depth = 0 }) => {
    const [showReplies, setShowReplies] = useState(depth < 2);
    const replies = comment.replies || [];
    const isOwner = user?._id === comment.author?._id;
    const isEditing = editingId === comment._id;

    return (
      <div className={`${depth > 0 ? 'ml-6 pl-4 border-l-2 border-gray-200 dark:border-gray-800' : ''}`}>
        <div className="py-3 group">
          {/* Author row */}
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-400 to-cyan-400 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {getInitials(comment.author?.name)}
            </div>
            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              {comment.author?.name || 'Anonymous'}
            </span>
            <span className="text-xs text-gray-400">{formatDate(comment.createdAt)}</span>
            {comment.isEdited && <span className="text-xs text-gray-400 italic">(edited)</span>}
          </div>

          {/* Body or Edit form */}
          {isEditing ? (
            <div className="ml-9 flex gap-2">
              <input
                value={editBody}
                onChange={(e) => setEditBody(e.target.value)}
                className="input-field !py-2 text-sm flex-1"
                autoFocus
              />
              <button onClick={() => handleEdit(comment._id)} className="btn-primary !px-3 !py-2 text-xs">Save</button>
              <button onClick={() => setEditingId(null)} className="btn-ghost !px-3 !py-2 text-xs">Cancel</button>
            </div>
          ) : (
            <p className="ml-9 text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
              {comment.body}
            </p>
          )}

          {/* Actions */}
          {!isEditing && (
            <div className="ml-9 flex items-center gap-2 mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
              {isAuthenticated && depth < 5 && (
                <button
                  onClick={() => { setReplyTo(comment._id); setBody(''); }}
                  className="flex items-center gap-1 text-xs text-gray-400 hover:text-brand-500 transition-colors"
                >
                  <CornerDownRight className="w-3 h-3" /> Reply
                </button>
              )}
              {isOwner && (
                <>
                  <button
                    onClick={() => { setEditingId(comment._id); setEditBody(comment.body); }}
                    className="flex items-center gap-1 text-xs text-gray-400 hover:text-brand-500 transition-colors"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(comment._id)}
                    className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Replies */}
        {replies.length > 0 && (
          <>
            <button
              onClick={() => setShowReplies(!showReplies)}
              className="flex items-center gap-1 ml-9 text-xs text-brand-500 hover:text-brand-600 mb-1"
            >
              {showReplies ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              {replies.length} {replies.length === 1 ? 'reply' : 'replies'}
            </button>
            {showReplies && replies.map((r) => (
              <CommentItem key={r._id} comment={r} depth={depth + 1} />
            ))}
          </>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white">
        Comments ({comments.length})
      </h3>

      {/* New comment form */}
      {isAuthenticated && (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="flex-1 relative">
            {replyTo && (
              <div className="flex items-center gap-1 text-xs text-brand-500 mb-1">
                <CornerDownRight className="w-3 h-3" /> Replying to comment
                <button onClick={() => setReplyTo(null)} className="text-gray-400 hover:text-red-500 ml-1">✕</button>
              </div>
            )}
            <input
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={replyTo ? 'Write a reply...' : 'Add a comment...'}
              className="input-field !py-2.5"
            />
          </div>
          <button type="submit" disabled={!body.trim() || submitting} className="btn-primary !px-4">
            <Send className="w-4 h-4" />
          </button>
        </form>
      )}

      {/* Comment list */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-start gap-3 animate-pulse">
              <div className="w-7 h-7 rounded-full skeleton" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-24 skeleton rounded" />
                <div className="h-4 w-full skeleton rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">No comments yet. Be the first!</p>
      ) : (
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {comments.map((c) => (
            <CommentItem key={c._id} comment={c} />
          ))}
        </div>
      )}
    </div>
  );
}
