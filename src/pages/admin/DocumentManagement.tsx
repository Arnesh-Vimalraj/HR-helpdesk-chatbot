import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { useAppState } from '../../context/AppContext';
import { HR_CATEGORIES } from '../../data/categories';

export default function DocumentManagement() {
  const { documents, docsLoading, docsError, deleteDocument } = useAppState();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [forceEmpty, setForceEmpty] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const q = search.trim().toLowerCase();
  const filteredDocs = documents.filter((doc) => {
    const matchText =
      doc.fileName.toLowerCase().includes(q) ||
      doc.title.toLowerCase().includes(q) ||
      doc.category.toLowerCase().includes(q) ||
      doc.jurisdiction.toLowerCase().includes(q) ||
      doc.sourceType.toLowerCase().includes(q);
    const matchCat = catFilter === 'all' || doc.category === catFilter;
    return matchText && matchCat;
  });

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      navigate('/admin/documents/new', {
        state: {
          droppedFile: file,
          droppedFileName: file.name,
          droppedFileSize: `${(file.size / 1024).toFixed(1)} KB`,
        },
      });
    }
  };

  const handleDelete = async (id: string) => {
    setActionError(null);
    setDeletingId(id);
    try {
      await deleteDocument(id);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to delete document.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const headerRight = (
    <Link
      to="/admin/documents/new"
      className="inline-flex items-center gap-2 px-4 py-2 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors shadow-sm"
    >
      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
        upload_file
      </span>
      <span>Upload Document</span>
    </Link>
  );

  const showEmpty = forceEmpty || (!docsLoading && documents.length === 0);

  return (
    <AdminLayout title="HR Document Management" headerRight={headerRight}>
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 flex flex-col gap-6">
        {/* Drag-and-Drop Upload Area */}
        <section
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="bg-surface border-2 border-dashed border-outline rounded-md p-8 text-center flex flex-col items-center justify-center gap-3 hover:border-secondary transition-colors"
        >
          <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]">
              cloud_upload
            </span>
          </div>
          <div>
            <h2 className="font-title text-title-md text-on-surface">
              Drag and drop HR policy files here
            </h2>
            <p className="font-body text-body-sm text-text-secondary mt-1">
              Supported formats: <strong>PDF</strong> and <strong>DOCX</strong>{' '}
              (Max 25 MB per file)
            </p>
          </div>
          <Link
            to="/admin/documents/new"
            className="mt-1 inline-flex items-center gap-2 px-4 py-2 rounded bg-surface border border-outline text-on-surface font-label text-label-lg hover:bg-surface-subtle transition-colors"
          >
            <span>Browse Files</span>
          </Link>
        </section>

        {(docsError || actionError) && (
          <div
            role="alert"
            className="p-3.5 rounded bg-error-container text-on-error-container font-body text-body-sm"
          >
            {actionError || docsError}
          </div>
        )}

        {/* Search & Filter Bar */}
        <section className="bg-surface border border-outline-subtle rounded-md p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="w-full sm:w-80 relative flex items-center">
            <span
              aria-hidden="true"
              className="absolute left-3 text-text-secondary pointer-events-none flex items-center"
            >
              <span className="material-symbols-outlined text-[20px]">
                search
              </span>
            </span>
            <input
              id="doc-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search documents..."
              className="w-full rounded border border-outline bg-background pl-10 pr-3.5 py-2 text-body-md text-on-surface focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <select
              id="doc-cat-filter"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="rounded border border-outline bg-background px-3 py-2 text-body-sm text-on-surface focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <option value="all">All Categories</option>
              {HR_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setForceEmpty((prev) => !prev)}
              className="px-3 py-2 rounded border border-outline-subtle text-text-secondary hover:text-on-surface font-label text-label-md"
            >
              Toggle Empty State
            </button>
          </div>
        </section>

        {/* Documents Table or Empty State */}
        {docsLoading ? (
          <section className="bg-surface border border-outline-subtle rounded-md p-10 text-center font-body text-body-md text-text-secondary">
            Loading HR documents...
          </section>
        ) : !showEmpty ? (
          <section className="bg-surface border border-outline-subtle rounded-md shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-subtle border-b border-outline-subtle">
                  <tr>
                    <th className="px-5 py-3.5 font-label text-label-md text-on-surface-subtle">
                      Document Title
                    </th>
                    <th className="px-5 py-3.5 font-label text-label-md text-on-surface-subtle">
                      Category
                    </th>
                    <th className="px-5 py-3.5 font-label text-label-md text-on-surface-subtle">
                      Upload Date
                    </th>
                    <th className="px-5 py-3.5 font-label text-label-md text-on-surface-subtle">
                      Status
                    </th>
                    <th className="px-5 py-3.5 font-label text-label-md text-on-surface-subtle text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-subtle">
                  {filteredDocs.map((doc) => (
                    <tr
                      key={doc.id}
                      className="doc-row hover:bg-background transition-colors"
                    >
                      <td className="px-5 py-4 font-body text-body-md text-on-surface font-medium">
                        <div>{doc.fileName}</div>
                        <div className="font-label text-label-md text-text-secondary mt-0.5 flex flex-wrap items-center gap-2">
                          <span>{doc.jurisdiction}</span>
                          <span>·</span>
                          <span>v{doc.version ?? 1}</span>
                          {!doc.isCompanyApproved && (
                            <span className="px-2 py-0.5 rounded bg-warning-container text-on-warning-container">
                              Reference Only
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4 font-body text-body-md text-text-secondary">
                        {doc.category}
                      </td>
                      <td className="px-5 py-4 font-body text-body-md text-text-secondary tabular-nums">
                        {doc.uploadDate}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-col items-start gap-1">
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-label text-label-md ${
                              doc.indexingStatus === 'Indexed'
                                ? 'bg-success-container text-on-success-container'
                                : doc.indexingStatus === 'Failed'
                                  ? 'bg-error-container text-on-error-container'
                                  : 'bg-warning-container text-on-warning-container'
                            }`}
                          >
                            {doc.indexingStatus === 'Indexed'
                              ? 'Indexed'
                              : doc.indexingStatus}
                          </span>
                          <span className="font-label text-label-md text-text-secondary tabular-nums">
                            {doc.chunksCount} chunks
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            to={`/admin/documents/edit/${doc.id}`}
                            aria-label="View document"
                            className="p-1.5 rounded hover:bg-surface-subtle text-text-secondary hover:text-secondary"
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              visibility
                            </span>
                          </Link>
                          <Link
                            to={`/admin/documents/edit/${doc.id}`}
                            aria-label="Edit document"
                            className="p-1.5 rounded hover:bg-surface-subtle text-text-secondary hover:text-secondary"
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              edit
                            </span>
                          </Link>
                          <button
                            type="button"
                            disabled={deletingId === doc.id}
                            onClick={() => handleDelete(doc.id)}
                            aria-label="Delete document"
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
          </section>
        ) : (
          <section className="bg-surface border border-outline-subtle rounded-md p-12 text-center flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-surface-subtle text-text-secondary flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">
                folder_off
              </span>
            </div>
            <h3 className="font-title text-title-md text-on-surface">
              No HR documents uploaded yet
            </h3>
            <p className="font-body text-body-md text-text-secondary max-w-md">
              Upload PDF or DOCX policy documents so the AI Assistant can
              reference them in employee answers.
            </p>
            <Link
              to="/admin/documents/new"
              className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors"
            >
              <span>Upload First Document</span>
            </Link>
          </section>
        )}
      </main>
    </AdminLayout>
  );
}
