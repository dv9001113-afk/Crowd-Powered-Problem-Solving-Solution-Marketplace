import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { getErrorMsg } from '../utils/helpers';
import { ArrowLeft, Send, Tag, Calendar, Award, Layers, X } from 'lucide-react';
import { Spinner } from '../components/Loader';

const DIFFICULTIES = ['beginner', 'intermediate', 'advanced', 'expert'];

export default function CreateProblem() {
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    difficulty: 'intermediate',
    deadline: '',
    bountyPoints: 0,
  });
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (tag && !tags.includes(tag) && tags.length < 10) {
      setTags([...tags, tag]);
      setTagInput('');
    }
  };

  const removeTag = (t) => setTags(tags.filter((x) => x !== t));

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.description.trim()) errs.description = 'Description is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        tags,
        title: form.title.trim(),
        description: form.description.trim(),
        bountyPoints: parseInt(form.bountyPoints, 10) || 0,
        deadline: form.deadline || undefined,
      };
      const res = await api.post('/problems', payload);
      toast.success('Problem created!');
      navigate(`/problems/${res.data.data._id}`);
    } catch (err) {
      toast.error(getErrorMsg(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/" className="btn-ghost !px-0 mb-6 inline-flex">
        <ArrowLeft className="w-4 h-4" /> Back to problems
      </Link>

      <div className="glass-card p-6 md:p-8 animate-fade-in">
        <h1 className="section-title mb-6">Create a Problem</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="problem-title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="A clear, concise problem title"
              className={`input-field ${errors.title ? '!border-red-500' : ''}`}
              maxLength={200}
            />
            {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              id="problem-description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the problem in detail. Include context, constraints, expected outcomes..."
              rows={8}
              className={`input-field resize-y min-h-[160px] ${errors.description ? '!border-red-500' : ''}`}
              maxLength={10000}
            />
            <div className="flex justify-between mt-1">
              {errors.description && <p className="text-xs text-red-500">{errors.description}</p>}
              <p className="text-xs text-gray-400 ml-auto">{form.description.length}/10000</p>
            </div>
          </div>

          {/* Difficulty */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              <Layers className="w-4 h-4 inline mr-1" /> Difficulty
            </label>
            <div className="grid grid-cols-4 gap-2">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setForm({ ...form, difficulty: d })}
                  className={`py-2 rounded-xl text-sm font-semibold capitalize transition-all border-2
                    ${form.difficulty === d
                      ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/30 text-brand-700 dark:text-brand-300 shadow-md'
                      : 'border-gray-200 dark:border-gray-700 text-gray-500 hover:border-gray-300'
                    }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              <Tag className="w-4 h-4 inline mr-1" /> Tags (up to 10)
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                placeholder="Add a tag and press Enter"
                className="input-field flex-1"
              />
              <button type="button" onClick={addTag} className="btn-secondary">Add</button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => (
                  <span key={t} className="badge flex items-center gap-1">
                    {t}
                    <button type="button" onClick={() => removeTag(t)} className="hover:text-red-500 transition-colors">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Deadline + Bounty */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                <Calendar className="w-4 h-4 inline mr-1" /> Deadline (optional)
              </label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                <Award className="w-4 h-4 inline mr-1" /> Bounty Points
              </label>
              <input
                type="number"
                min="0"
                value={form.bountyPoints}
                onChange={(e) => setForm({ ...form, bountyPoints: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
            <button type="button" onClick={() => navigate('/')} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary !py-3 !px-6">
              {submitting ? <Spinner size="w-5 h-5" className="!text-white" /> : <Send className="w-5 h-5" />}
              {submitting ? 'Creating...' : 'Create Problem'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
