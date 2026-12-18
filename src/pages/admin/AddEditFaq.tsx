import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { useAppState } from '../../context/AppContext';
import { HR_CATEGORIES } from '../../data/categories';

export default function AddEditFaq() {
  const { id } = useParams<{ id?: string }>();
  const location = useLocation();
  const { faqs, addFaq, updateFaq } = useAppState();
  const existing = id ? faqs.find((f) => f.id === id) : undefined;
  const prefill = location.state as { question?: string } | null;

  const [question, setQuestion] = useState(
    prefill?.question || existing?.question || ''
  );
  const [category, setCategory] = useState(
    existing?.category || HR_CATEGORIES[1]
  );
  const [answer, setAnswer] = useState(existing?.answer || '');
  const [qError, setQError] = useState(false);
  const [aError, setAError] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (existing) {
      setQuestion(existing.question);
      setCategory(existing.category);
      setAnswer(existing.answer);
    }
  }, [existing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    setSubmitError(null);
    const q = question.trim();
    const a = answer.trim();
    setQError(!q);
    setAError(!a);

    if (!q || !a) return;

    setSubmitting(true);
    try {
      if (existing) {
        await updateFaq(existing.id, { question: q, category, answer: a });
      } else {
        await addFaq({ question: q, category, answer: a });
      }
      setSaved(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Failed to save FAQ entry.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const headerLeft = (
    <div className="flex items-center gap-3">
      <Link
        to="/admin/faqs"
        className="inline-flex items-center gap-1.5 text-text-secondary hover:text-secondary font-label text-label-lg"
      >
        <span className="material-symbols-outlined text-[18px]">
          arrow_back
        </span>
        <span>FAQ Management</span>
      </Link>
      <span className="text-outline">/</span>
      <h1 className="font-title text-title-lg text-on-surface">
        Add / Edit FAQ
      </h1>
    </div>
  );

  return (
    <AdminLayout headerLeft={headerLeft}>
      <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-8">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-surface border border-outline-subtle rounded-md p-8 shadow-sm flex flex-col gap-6"
        >
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              FAQ Entry
            </h2>
            <p className="font-body text-body-sm text-text-secondary mt-1">
              Create or update a verified question-and-answer pair for employees
              and the AI Assistant.
            </p>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Question <span className="text-error">*</span>
            </span>
            <input
              id="faq-q"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Enter the employee question..."
              className="w-full rounded border border-outline bg-surface px-3.5 py-2.5 text-body-md text-on-surface focus:border-secondary focus:outline-none focus:ring-2 focus:ring-accent"
            />
            {qError && (
              <span role="alert" className="font-body text-body-sm text-error">
                Please enter a question.
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Category <span className="text-error">*</span>
            </span>
            <select
              id="faq-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded border border-outline bg-surface px-3.5 py-2.5 text-body-md text-on-surface focus:border-secondary focus:outline-none focus:ring-2 focus:ring-accent"
            >
              {HR_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Answer <span className="text-error">*</span>
            </span>
            <textarea
              id="faq-a"
              rows={5}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Write a clear, accurate HR policy answer..."
              className="w-full rounded border border-outline bg-surface px-3.5 py-2.5 text-body-md text-on-surface focus:border-secondary focus:outline-none focus:ring-2 focus:ring-accent"
            />
            {aError && (
              <span role="alert" className="font-body text-body-sm text-error">
                Please provide an answer.
              </span>
            )}
          </label>

          {submitError && (
            <div
              role="alert"
              className="p-3.5 rounded bg-error-container text-on-error-container font-body text-body-sm"
            >
              {submitError}
            </div>
          )}

          {saved && (
            <div className="p-3.5 rounded bg-success-container text-on-success-container font-body text-body-sm">
              FAQ entry saved and published to the Employee FAQ Center.
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-outline-subtle">
            <Link
              to="/admin/faqs"
              className="px-5 py-2.5 rounded bg-surface border border-outline text-on-surface font-label text-label-lg hover:bg-surface-subtle transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors shadow-sm disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save FAQ'}
            </button>
          </div>
        </form>
      </main>
    </AdminLayout>
  );
}
