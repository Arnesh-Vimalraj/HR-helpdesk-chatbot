import { useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { useAppState } from '../../context/AppContext';

const BADGE_CLASS: Record<string, string> = {
  'Employee Handbook': 'bg-primary-container text-on-primary-container',
  'Leave Policy': 'bg-primary-container text-on-primary-container',
  'Leave Policies': 'bg-primary-container text-on-primary-container',
  'Workplace Complaints and POSH': 'bg-warning-container text-on-warning-container',
  'Complaint Procedures': 'bg-warning-container text-on-warning-container',
  'Payroll and Tax Information': 'bg-success-container text-on-success-container',
  'Payroll Information': 'bg-success-container text-on-success-container',
  Holidays: 'bg-accent-container text-on-accent-container',
  'Employee Benefits and Insurance': 'bg-success-container text-on-success-container',
  'Employee Benefits': 'bg-success-container text-on-success-container',
  'Working Hours and Attendance': 'bg-secondary-container text-on-secondary-container',
  'Working Hours': 'bg-secondary-container text-on-secondary-container',
  'Joining and Resignation': 'bg-accent-container text-on-accent-container',
  'Joining Procedures': 'bg-accent-container text-on-accent-container',
  'General HR Policies': 'bg-primary-container text-on-primary-container',
};

export default function FaqManagement() {
  const { faqs, faqsLoading, faqsError, deleteFaq } = useAppState();
  const [search, setSearch] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const term = search.trim().toLowerCase();
  const filteredFaqs = faqs.filter(
    (f) =>
      f.question.toLowerCase().includes(term) ||
      f.answer.toLowerCase().includes(term) ||
      f.category.toLowerCase().includes(term)
  );

  const handleDelete = async (id: string) => {
    setActionError(null);
    setDeletingId(id);
    try {
      await deleteFaq(id);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to delete FAQ.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const headerRight = (
    <Link
      to="/admin/faqs/new"
      className="inline-flex items-center gap-2 px-4 py-2 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors shadow-sm"
    >
      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
        add
      </span>
      <span>Add FAQ</span>
    </Link>
  );

  return (
    <AdminLayout title="Manage FAQs" headerRight={headerRight}>
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 flex flex-col gap-6">
        {(faqsError || actionError) && (
          <div
            role="alert"
            className="p-3.5 rounded bg-error-container text-on-error-container font-body text-body-sm"
          >
            {actionError || faqsError}
          </div>
        )}

        {/* Search & Filter */}
        <section className="bg-surface border border-outline-subtle rounded-md p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="w-full sm:w-96 relative flex items-center">
            <span
              aria-hidden="true"
              className="absolute left-3 text-text-secondary pointer-events-none flex items-center"
            >
              <span className="material-symbols-outlined text-[20px]">
                search
              </span>
            </span>
            <input
              id="faq-mgr-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search FAQ questions or answers..."
              className="w-full rounded border border-outline bg-background pl-10 pr-3.5 py-2 text-body-md text-on-surface focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
          </div>
          <span className="font-label text-label-md text-text-secondary tabular-nums">
            Showing {filteredFaqs.length} published FAQs
          </span>
        </section>

        {/* FAQ Table */}
        <section className="bg-surface border border-outline-subtle rounded-md shadow-sm overflow-hidden">
          {faqsLoading ? (
            <div className="p-8 text-center font-body text-body-md text-text-secondary">
              Loading FAQs...
            </div>
          ) : filteredFaqs.length === 0 ? (
            <div className="p-8 text-center font-body text-body-md text-text-secondary">
              No matching FAQs found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-subtle border-b border-outline-subtle">
                  <tr>
                    <th className="px-5 py-3.5 font-label text-label-md text-on-surface-subtle">
                      Question
                    </th>
                    <th className="px-5 py-3.5 font-label text-label-md text-on-surface-subtle">
                      Answer Summary
                    </th>
                    <th className="px-5 py-3.5 font-label text-label-md text-on-surface-subtle">
                      Category
                    </th>
                    <th className="px-5 py-3.5 font-label text-label-md text-on-surface-subtle">
                      Created Date
                    </th>
                    <th className="px-5 py-3.5 font-label text-label-md text-on-surface-subtle text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-subtle">
                  {filteredFaqs.map((faq) => (
                    <tr
                      key={faq.id}
                      className="faq-mgr-row hover:bg-background transition-colors"
                    >
                      <td className="px-5 py-4 font-body text-body-md text-on-surface font-medium">
                        {faq.question}
                      </td>
                      <td className="px-5 py-4 font-body text-body-sm text-text-secondary max-w-xs truncate">
                        {faq.answer}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-md ${
                            BADGE_CLASS[faq.category] ||
                            'bg-primary-container text-on-primary-container'
                          }`}
                        >
                          {faq.category}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-body text-body-sm text-text-secondary tabular-nums">
                        {faq.createdDate}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            to={`/admin/faqs/edit/${faq.id}`}
                            aria-label="Edit FAQ"
                            className="p-1.5 rounded hover:bg-surface-subtle text-text-secondary hover:text-secondary"
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              edit
                            </span>
                          </Link>
                          <button
                            type="button"
                            disabled={deletingId === faq.id}
                            onClick={() => handleDelete(faq.id)}
                            aria-label="Delete FAQ"
                            className="p-1.5 rounded hover:bg-error-container text-text-secondary hover:text-on-error-container disabled:opacity-50"
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              delete
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </AdminLayout>
  );
}
