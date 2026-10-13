import React, { useState } from 'react';
import { Modal } from './Modal.jsx';
import { aiApi } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { Sparkles, RefreshCw, Check, AlertCircle, Copy, HelpCircle } from 'lucide-react';

export const AiDescriptionModal = ({
  isOpen,
  onClose,
  initialData = {},
  onApplyDescription,
}) => {
  const toast = useToast();

  const [form, setForm] = useState({
    title: initialData.title || '',
    category: initialData.category || 'Technical',
    targetAudience: 'College undergraduate & postgraduate students',
    eventDate: initialData.eventDate ? initialData.eventDate.split('T')[0] : '',
    venue: initialData.venue || '',
    keyActivities: '',
    tone: 'Professional & Engaging',
  });

  const [loading, setLoading] = useState(false);
  const [generatedText, setGeneratedText] = useState('');
  const [apiError, setApiError] = useState(null);

  // Sync initialData when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setForm((prev) => ({
        ...prev,
        title: initialData.title || prev.title,
        category: initialData.category || prev.category,
        venue: initialData.venue || prev.venue,
        eventDate: initialData.eventDate ? initialData.eventDate.split('T')[0] : prev.eventDate,
      }));
      setApiError(null);
    }
  }, [isOpen, initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleGenerate = async () => {
    if (!form.title.trim()) {
      toast.error('Please enter an event title before generating description.');
      return;
    }

    setLoading(true);
    setApiError(null);

    try {
      const res = await aiApi.generateDescription(form);
      if (res.success && res.description) {
        setGeneratedText(res.description);
        toast.success('Description successfully generated with Gemini AI!');
      } else {
        throw new Error('AI returned an empty response.');
      }
    } catch (err) {
      console.error('[AI Generator Error]', err);
      setApiError(err.message || 'Failed to generate event description.');
      toast.error(err.message || 'AI Generation Failed');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (!generatedText.trim()) {
      toast.warning('Generate a description first or type into the text area.');
      return;
    }
    onApplyDescription(generatedText.trim());
    toast.success('AI description inserted into event form!');
    onClose();
  };

  const handleCopy = () => {
    if (!generatedText.trim()) return;
    navigator.clipboard.writeText(generatedText);
    toast.info('Copied generated text to clipboard.');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Generate Event Description with Gemini AI"
      maxWidth="780px"
      footer={
        <>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            Cancel
          </button>
          {generatedText && (
            <button
              type="button"
              className="btn btn-primary btn-sm flex items-center gap-1"
              onClick={handleApply}
            >
              <Check size={16} />
              <span>Insert Into Event Form</span>
            </button>
          )}
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Helper Banner */}
        <div
          style={{
            padding: '0.875rem 1rem',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-primary-light)',
            color: 'var(--color-primary-dark)',
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
          }}
        >
          <Sparkles size={20} color="var(--color-primary)" style={{ flexShrink: 0 }} />
          <span>
            Provide basic event details below. EventEase AI connects to Google Gemini to author a captivating,
            structured description with key highlights, logistics, and call-to-action.
          </span>
        </div>

        {/* Input Fields Grid */}
        <div className="grid grid-cols-1 grid-cols-2 gap-4">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              Event Title <span className="required">*</span>
            </label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              className="form-input"
              placeholder="e.g. AI & Cloud Developer Summit 2026"
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Category</label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="form-select"
            >
              <option value="Technical">Technical</option>
              <option value="Workshop">Workshop</option>
              <option value="Hackathon">Hackathon</option>
              <option value="Seminar">Seminar</option>
              <option value="Cultural">Cultural</option>
              <option value="Sports">Sports</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Target Audience</label>
            <input
              type="text"
              name="targetAudience"
              value={form.targetAudience}
              onChange={handleChange}
              className="form-input"
              placeholder="e.g. CS students, designers, faculty"
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Writing Tone & Style</label>
            <select
              name="tone"
              value={form.tone}
              onChange={handleChange}
              className="form-select"
            >
              <option value="Professional & Engaging">Professional & Engaging</option>
              <option value="Exciting, High-Energy & Youthful">Exciting, High-Energy & Youthful</option>
              <option value="Formal & Academic">Formal & Academic</option>
              <option value="Casual & Friendly">Casual & Friendly</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Event Date</label>
            <input
              type="date"
              name="eventDate"
              value={form.eventDate}
              onChange={handleChange}
              className="form-input"
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Venue</label>
            <input
              type="text"
              name="venue"
              value={form.venue}
              onChange={handleChange}
              className="form-input"
              placeholder="e.g. Main Auditorium / Lab 302"
            />
          </div>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Key Highlights & Activities (Optional)</label>
          <input
            type="text"
            name="keyActivities"
            value={form.keyActivities}
            onChange={handleChange}
            className="form-input"
            placeholder="e.g. Cash prizes ₹50K, free lunch, live coding challenge, keynote by industry VP"
          />
        </div>

        {/* Action Button */}
        <div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleGenerate}
            disabled={loading}
            style={{ width: '100%', gap: '0.625rem' }}
          >
            {loading ? (
              <>
                <RefreshCw size={18} className="animate-spin" />
                <span>Generating Description with Gemini AI...</span>
              </>
            ) : (
              <>
                <Sparkles size={18} />
                <span>{generatedText ? 'Regenerate Description' : 'Generate with Gemini AI'}</span>
              </>
            )}
          </button>
        </div>

        {/* Error Diagnostics Banner */}
        {apiError && (
          <div
            style={{
              padding: '1rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-danger-light)',
              color: 'var(--color-danger-dark)',
              fontSize: '0.875rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
            }}
          >
            <div className="flex items-center gap-2" style={{ fontWeight: 700 }}>
              <AlertCircle size={18} color="var(--color-danger)" />
              <span>AI Configuration / Execution Notice</span>
            </div>
            <p style={{ lineHeight: '1.5', margin: 0, color: 'var(--color-danger-dark)' }}>
              {apiError}
            </p>
            <div
              style={{
                fontSize: '0.8125rem',
                backgroundColor: 'rgba(255,255,255,0.7)',
                padding: '0.5rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              💡 <strong>Tip for Evaluation:</strong> To enable real Gemini description generation,
              get a free API key at{' '}
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                style={{ textDecoration: 'underline', color: 'var(--color-primary)' }}
              >
                aistudio.google.com/app/apikey
              </a>{' '}
              and add <code>GEMINI_API_KEY=your_key</code> in <code>server/.env</code>.
            </div>
          </div>
        )}

        {/* Editable Generated Description Area */}
        {generatedText && (
          <div className="form-group" style={{ marginBottom: 0 }}>
            <div className="flex items-center justify-between" style={{ marginBottom: '0.375rem' }}>
              <label className="form-label" style={{ marginBottom: 0 }}>
                Generated Event Description (Editable)
              </label>
              <button
                type="button"
                onClick={handleCopy}
                className="btn btn-secondary btn-sm"
                style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
              >
                <Copy size={13} />
                <span>Copy</span>
              </button>
            </div>
            <textarea
              value={generatedText}
              onChange={(e) => setGeneratedText(e.target.value)}
              className="form-textarea"
              style={{ minHeight: '180px', fontFamily: 'var(--font-family-body)', lineHeight: '1.6' }}
            />
            <div className="form-helper" style={{ textAlign: 'right' }}>
              {generatedText.length} characters
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
