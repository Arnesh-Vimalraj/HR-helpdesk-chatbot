import { useState } from 'react';
import { Link } from 'react-router-dom';
import StaffLayout from '../../components/StaffLayout';
import { useAppState } from '../../context/AppContext';

const FAQ_CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'leave', label: 'Leave' },
  { key: 'hours', label: 'Working Hours' },
  { key: 'benefits', label: 'Benefits' },
  { key: 'onboarding', label: 'Onboarding' },
];

export default function FaqCenter() {
  const { faqs, faqsLoading, faqsError } = useAppState();
  const [activeCat, setActiveCat] = useState('all');
  const [search, setSearch] = useState('');

  const q = search.trim().toLowerCase();
  const filtered = faqs.filter((item) => {
    const matchCat = activeCat === 'all' || item.filterKey === activeCat;
    const matchText =
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchCat && matchText;
  });

  const headerRight = (
    <Link
      to="/ai-chatbot"
      className="inline-flex items-center gap-2 px-4 py-2 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors shadow-sm"
    >
      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
        smart_toy
      </span>
      <span>Ask Chatbot</span>
    </Link>
  );

  return (
    <StaffLayout title="Frequently Asked Questions" headerRight={headerRight}>
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-8 flex flex-col gap-6">
        {/* Search & Category Filters */}
        <section className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-lg text-on-surface">
                Search HR FAQs
              </h2>
              <p className="font-body text-body-md text-text-secondary">
                Find quick answers or filter by policy category.
              </p>
            </div>
            <div className="w-full md:w-80 relative flex items-center">
              <span
                aria-hidden="true"
                className="absolute left-3 text-text-secondary pointer-events-none flex items-center"
              >
                <span className="material-symbols-outlined text-[20px]">
                  search
                </span>
              </span>
              <input
                id="faq-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search questions..."
                className="w-full rounded border border-outline bg-background pl-10 pr-3.5 py-2.5 text-body-md text-on-surface placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {FAQ_CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setActiveCat(cat.key)}
                className={`px-3.5 py-1.5 rounded-full font-label text-label-md transition-colors ${
                  activeCat === cat.key
                    ? 'bg-secondary text-on-secondary'
                    : 'bg-surface-subtle text-on-surface hover:bg-secondary-container'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </section>

        {faqsError && (
          <div
            role="alert"
            className="p-3.5 rounded bg-error-container text-on-error-container font-body text-body-sm"
          >
            {faqsError}
          </div>
        )}

        {/* Accordion List */}
        {faqsLoading ? (
          <section className="bg-surface border border-outline-subtle rounded-md p-8 text-center font-body text-body-md text-text-secondary">
            Loading FAQs...
          </section>
        ) : filtered.length === 0 ? (
          <section className="bg-surface border border-outline-subtle rounded-md p-8 text-center font-body text-body-md text-text-secondary">
            No matching FAQs found. Try another keyword or ask the AI Chatbot.
          </section>
        ) : (
          <section className="flex flex-col gap-3">
            {filtered.map((item, idx) => (
              <details
                key={item.id}
                className="faq-item group bg-surface border border-outline-subtle rounded-md shadow-sm"
                open={idx === 0 && activeCat === 'all' && !q}
              >
                <summary className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer list-none">
                  <div className="flex items-center gap-3">
                    {item.popular && (
                      <span className="px-2 py-0.5 rounded bg-primary-container text-on-primary-container font-label text-label-md">
                        Popular
                      </span>
                    )}
                    <span className="font-title text-title-md text-on-surface">
                      {item.question}
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-[20px] text-text-secondary group-open:rotate-180 transition-transform">
                    expand_more
                  </span>
                </summary>
                <div className="px-5 pb-4 pt-2 border-t border-outline-subtle">
                  <p className="font-body text-body-md text-text-secondary">
                    {item.answer}
                  </p>
                </div>
              </details>
            ))}
          </section>
        )}

        {/* Ask Chatbot CTA */}
        <section className="bg-primary text-on-primary rounded-md p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-title text-title-lg">Still have a question?</h3>
            <p className="font-body text-body-md text-on-primary/80">
              Ask our AI Virtual Assistant for instant answers grounded in
              company HR documents.
            </p>
          </div>
          <Link
            to="/ai-chatbot"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-accent hover:text-on-accent transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">
              smart_toy
            </span>
            <span>Ask Chatbot</span>
          </Link>
        </section>
      </main>
    </StaffLayout>
  );
}
