import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { useAppState } from '../../context/AppContext';
import {
  HR_CATEGORIES,
  JURISDICTION_OPTIONS,
  SOURCE_TYPE_OPTIONS,
} from '../../data/categories';

function inferDefaultsFromFilename(name: string): {
  jurisdiction: string;
  sourceType: string;
  approved: boolean;
} {
  const lower = name.toLowerCase();
  if (
    lower.includes('usa') ||
    lower.includes('us_') ||
    lower.includes('us-') ||
    lower.includes('united_states')
  ) {
    return {
      jurisdiction: 'United States (Template)',
      sourceType: 'US Policy Template',
      approved: false,
    };
  }
  if (
    lower.includes('india') ||
    lower.includes('posh') ||
    lower.includes('epf') ||
    lower.includes('gratuity') ||
    lower.includes('govt')
  ) {
    return {
      jurisdiction: 'India (Government Reference)',
      sourceType: 'Indian Government Reference',
      approved: false,
    };
  }
  return {
    jurisdiction: 'Company Internal',
    sourceType: 'Internal Company Policy',
    approved: true,
  };
}

export default function AddEditDocument() {
  const { id } = useParams<{ id?: string }>();
  const location = useLocation();
  const { documents, uploadDocument, updateDocument } = useAppState();
  const existing = id ? documents.find((d) => d.id === id) : undefined;
  const droppedState = location.state as {
    droppedFile?: File;
    droppedFileName?: string;
    droppedFileSize?: string;
  } | null;

  const [title, setTitle] = useState(existing?.title || '');
  const [category, setCategory] = useState(
    existing?.category || HR_CATEGORIES[0]
  );
  const [description, setDescription] = useState(existing?.description || '');
  const [jurisdiction, setJurisdiction] = useState(
    existing?.jurisdiction || 'Company Internal'
  );
  const [sourceType, setSourceType] = useState(
    existing?.sourceType || 'Internal Company Policy'
  );
  const [isCompanyApproved, setIsCompanyApproved] = useState(
    existing ? existing.isCompanyApproved : true
  );
  const [replaceExisting, setReplaceExisting] = useState(false);

  const [selectedFile, setSelectedFile] = useState<File | null>(
    droppedState?.droppedFile || null
  );
  const [fileName, setFileName] = useState(
    droppedState?.droppedFileName || existing?.fileName || 'No file selected'
  );
  const [fileSize, setFileSize] = useState(
    droppedState?.droppedFileSize ||
      existing?.fileSize ||
      'PDF / DOCX up to 25 MB'
  );
  const [titleError, setTitleError] = useState(false);
  const [descError, setDescError] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (existing) {
      setTitle(existing.title);
      setCategory(existing.category);
      setDescription(existing.description);
      setJurisdiction(existing.jurisdiction);
      setSourceType(existing.sourceType);
      setIsCompanyApproved(existing.isCompanyApproved);
      setFileName(existing.fileName);
      setFileSize(existing.fileSize);
    }
  }, [existing]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFileError(null);
    if (file) {
      setSelectedFile(file);
      setFileName(file.name);
      setFileSize(`${(file.size / 1024).toFixed(1)} KB`);
      if (!title.trim()) {
        setTitle(file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
      }
      if (!existing) {
        const inferred = inferDefaultsFromFilename(file.name);
        setJurisdiction(inferred.jurisdiction);
        setSourceType(inferred.sourceType);
        setIsCompanyApproved(inferred.approved);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    setSubmitError(null);
    setFileError(null);

    const t = title.trim();
    const d = description.trim();
    setTitleError(!t);
    setDescError(!d);

    if (!existing && !selectedFile) {
      setFileError('Please select a PDF or DOCX file to upload.');
    }

    if (!t || !d || (!existing && !selectedFile)) return;

    const formData = new FormData();
    formData.append('title', t);
    formData.append('category', category);
    formData.append('description', d);
    formData.append('jurisdiction', jurisdiction);
    formData.append('source_type', sourceType);
    formData.append('is_company_approved', String(isCompanyApproved));
    if (!existing && replaceExisting) {
      formData.append('replace_existing', 'true');
    }
    if (selectedFile) {
      formData.append('file', selectedFile);
    }

    setSubmitting(true);
    try {
      if (existing) {
        await updateDocument(existing.id, formData);
      } else {
        await uploadDocument(formData);
      }
      setSaved(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Failed to save and index document.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const headerLeft = (
    <div className="flex items-center gap-3">
      <Link
        to="/admin/documents"
        className="inline-flex items-center gap-1.5 text-text-secondary hover:text-secondary font-label text-label-lg"
      >
        <span className="material-symbols-outlined text-[18px]">
          arrow_back
        </span>
        <span>Documents</span>
      </Link>
      <span className="text-outline">/</span>
      <h1 className="font-title text-title-lg text-on-surface">
        Add / Edit Document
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
              Document Details
            </h2>
            <p className="font-body text-body-sm text-text-secondary mt-1">
              Provide metadata and upload the official HR policy file for
              chatbot indexing.
            </p>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Document Title <span className="text-error">*</span>
            </span>
            <input
              id="doc-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Employee Handbook 2026"
              className="w-full rounded border border-outline bg-surface px-3.5 py-2.5 text-body-md text-on-surface focus:border-secondary focus:outline-none focus:ring-2 focus:ring-accent"
            />
            {titleError && (
              <span role="alert" className="font-body text-body-sm text-error">
                Document title is required.
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Category <span className="text-error">*</span>
            </span>
            <select
              id="doc-category"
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                Jurisdiction
              </span>
              <select
                id="doc-jurisdiction"
                value={jurisdiction}
                onChange={(e) => setJurisdiction(e.target.value)}
                className="w-full rounded border border-outline bg-surface px-3.5 py-2.5 text-body-md text-on-surface focus:border-secondary focus:outline-none focus:ring-2 focus:ring-accent"
              >
                {JURISDICTION_OPTIONS.map((j) => (
                  <option key={j} value={j}>
                    {j}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                Source Type
              </span>
              <select
                id="doc-source-type"
                value={sourceType}
                onChange={(e) => setSourceType(e.target.value)}
                className="w-full rounded border border-outline bg-surface px-3.5 py-2.5 text-body-md text-on-surface focus:border-secondary focus:outline-none focus:ring-2 focus:ring-accent"
              >
                {SOURCE_TYPE_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex items-start gap-3 p-3.5 rounded bg-background border border-outline-subtle cursor-pointer">
            <input
              id="doc-approved"
              type="checkbox"
              checked={isCompanyApproved}
              onChange={(e) => setIsCompanyApproved(e.target.checked)}
              className="mt-0.5 rounded border-outline text-secondary focus:ring-accent h-4 w-4"
            />
            <div>
              <span className="font-label text-label-md text-on-surface block">
                Approved as Official Internal Company Policy
              </span>
              <span className="font-body text-body-sm text-text-secondary">
                Leave unchecked for US templates or Indian government reference
                documents so the chatbot cites them as reference material
                rather than company policy.
              </span>
            </div>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Description <span className="text-error">*</span>
            </span>
            <textarea
              id="doc-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summarize what this document covers..."
              className="w-full rounded border border-outline bg-surface px-3.5 py-2.5 text-body-md text-on-surface focus:border-secondary focus:outline-none focus:ring-2 focus:ring-accent"
            />
            {descError && (
              <span role="alert" className="font-body text-body-sm text-error">
                Please enter a brief description.
              </span>
            )}
          </label>

          {/* File Upload Area & Preview */}
          <div className="flex flex-col gap-3">
            <span className="font-label text-label-md text-on-surface">
              Policy File (PDF / DOCX)
            </span>
            <div className="border-2 border-dashed border-outline rounded-md p-6 text-center flex flex-col items-center gap-2 bg-background">
              <span className="material-symbols-outlined text-[28px] text-secondary">
                upload_file
              </span>
              <p className="font-body text-body-sm text-text-secondary">
                {existing
                  ? 'Drop a replacement file or click to select (old vectors will be replaced)'
                  : 'Select a PDF or DOCX policy document'}
              </p>
              <input
                id="doc-file"
                type="file"
                accept=".pdf,.docx"
                onChange={handleFileChange}
                className="text-body-sm text-text-secondary"
              />
            </div>

            {!existing && (
              <label className="inline-flex items-center gap-2 text-body-sm text-text-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={replaceExisting}
                  onChange={(e) => setReplaceExisting(e.target.checked)}
                  className="rounded border-outline text-secondary focus:ring-accent"
                />
                <span>
                  Replace existing document if same title/filename exists in this
                  category
                </span>
              </label>
            )}

            {fileError && (
              <span role="alert" className="font-body text-body-sm text-error">
                {fileError}
              </span>
            )}

            {/* File Preview Card */}
            <div className="flex items-center justify-between p-3.5 rounded bg-surface-subtle border border-outline-subtle">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">
                    picture_as_pdf
                  </span>
                </div>
                <div>
                  <p className="font-label text-label-lg text-on-surface">
                    {fileName}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-subtle tabular-nums">
                    {fileSize} ·{' '}
                    {selectedFile || existing ? 'Ready to publish' : 'Pending'}
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-md">
                {selectedFile || existing ? 'Attached' : 'Required'}
              </span>
            </div>
          </div>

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
              Document saved and indexed for AI Assistant retrieval.
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-outline-subtle">
            <Link
              to="/admin/documents"
              className="px-5 py-2.5 rounded bg-surface border border-outline text-on-surface font-label text-label-lg hover:bg-surface-subtle transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors shadow-sm disabled:opacity-60"
            >
              {submitting ? 'Uploading & Indexing...' : 'Save Document'}
            </button>
          </div>
        </form>
      </main>
    </AdminLayout>
  );
}
