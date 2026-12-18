import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  api,
  ApiError,
  getAdminToken,
  setAdminToken,
  type ApiDocument,
  type ApiFaq,
} from '../services/api';

export interface HrDocument {
  id: string;
  title: string;
  fileName: string;
  category: string;
  description: string;
  uploadDate: string;
  status: 'Published' | 'In Review';
  indexingStatus: 'Indexed' | 'Indexing' | 'Failed' | 'Pending';
  chunksCount: number;
  indexingError?: string | null;
  jurisdiction: string;
  sourceType: string;
  isCompanyApproved: boolean;
  fileSize: string;
  version?: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  filterKey: 'leave' | 'hours' | 'benefits' | 'onboarding' | 'complaint' | 'holidays' | 'payroll';
  createdDate: string;
  popular?: boolean;
}

interface AdminProfile {
  name: string;
  email: string;
  role: string;
  unansweredAlerts: boolean;
  docIndexingAlerts: boolean;
  totalDocuments: number;
  totalFaqs: number;
  version: string;
}

interface AppContextValue {
  isAdminAuthenticated: boolean;
  adminLogin: (email: string, password: string) => Promise<void>;
  adminLogout: () => Promise<void>;
  documents: HrDocument[];
  docsLoading: boolean;
  docsError: string | null;
  refreshDocuments: () => Promise<void>;
  uploadDocument: (formData: FormData) => Promise<HrDocument>;
  updateDocument: (id: string, formData: FormData) => Promise<HrDocument>;
  deleteDocument: (id: string) => Promise<void>;
  faqs: FaqItem[];
  faqsLoading: boolean;
  faqsError: string | null;
  refreshFaqs: () => Promise<void>;
  addFaq: (faq: {
    question: string;
    answer: string;
    category: string;
    popular?: boolean;
  }) => Promise<FaqItem>;
  updateFaq: (
    id: string,
    updates: {
      question: string;
      answer: string;
      category: string;
      popular?: boolean;
    }
  ) => Promise<FaqItem>;
  deleteFaq: (id: string) => Promise<void>;
  adminProfile: AdminProfile;
  refreshAdminSettings: () => Promise<void>;
  updateAdminProfile: (updates: Partial<AdminProfile>) => Promise<void>;
  changeAdminPassword: (currentPassword: string, newPassword: string) => Promise<string>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function mapApiDoc(d: ApiDocument): HrDocument {
  return {
    id: String(d.id),
    title: d.title,
    fileName: d.filename,
    category: d.category,
    description: d.description,
    uploadDate: d.upload_date,
    status: d.status,
    indexingStatus: d.indexing_status || 'Indexed',
    chunksCount: d.chunks_count ?? 0,
    indexingError: d.indexing_error,
    jurisdiction: d.jurisdiction || 'Company Internal',
    sourceType: d.source_type || 'Internal Company Policy',
    isCompanyApproved: Boolean(d.is_company_approved),
    fileSize: d.file_size,
    version: d.version,
  };
}

function mapApiFaq(f: ApiFaq): FaqItem {
  return {
    id: String(f.id),
    question: f.question,
    answer: f.answer,
    category: f.category,
    filterKey: f.filter_key,
    createdDate: f.created_date,
    popular: f.popular,
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [adminToken, setTokenState] = useState<string | null>(() => getAdminToken());
  const [documents, setDocuments] = useState<HrDocument[]>([]);
  const [docsLoading, setDocsLoading] = useState(false);
  const [docsError, setDocsError] = useState<string | null>(null);

  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [faqsLoading, setFaqsLoading] = useState(true);
  const [faqsError, setFaqsError] = useState<string | null>(null);

  const [adminProfile, setAdminProfile] = useState<AdminProfile>({
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@company.com',
    role: 'HR Operations Lead',
    unansweredAlerts: true,
    docIndexingAlerts: true,
    totalDocuments: 0,
    totalFaqs: 0,
    version: 'HR Help Desk v2.4.0',
  });

  const handleAuthError = useCallback((err: unknown) => {
    if (err instanceof ApiError && err.status === 401) {
      setAdminToken(null);
      setTokenState(null);
    }
  }, []);

  const refreshFaqs = useCallback(async () => {
    setFaqsLoading(true);
    setFaqsError(null);
    try {
      const res = await api.getFaqs();
      setFaqs(res.faqs.map(mapApiFaq));
    } catch (err) {
      setFaqsError(
        err instanceof Error ? err.message : 'Failed to load FAQs from server.'
      );
    } finally {
      setFaqsLoading(false);
    }
  }, []);

  const refreshDocuments = useCallback(async () => {
    if (!getAdminToken()) return;
    setDocsLoading(true);
    setDocsError(null);
    try {
      const res = await api.getDocuments();
      setDocuments(res.documents.map(mapApiDoc));
    } catch (err) {
      handleAuthError(err);
      setDocsError(
        err instanceof Error ? err.message : 'Failed to load documents.'
      );
    } finally {
      setDocsLoading(false);
    }
  }, [handleAuthError]);

  const refreshAdminSettings = useCallback(async () => {
    if (!getAdminToken()) return;
    try {
      const res = await api.getAdminSettings();
      setAdminProfile({
        name: res.full_name,
        email: res.email,
        role: res.role,
        unansweredAlerts: res.unanswered_alerts,
        docIndexingAlerts: res.doc_indexing_alerts,
        totalDocuments: res.total_documents,
        totalFaqs: res.total_faqs,
        version: res.version,
      });
    } catch (err) {
      handleAuthError(err);
    }
  }, [handleAuthError]);

  useEffect(() => {
    refreshFaqs();
  }, [refreshFaqs]);

  useEffect(() => {
    if (adminToken) {
      refreshDocuments();
      refreshAdminSettings();
    } else {
      setDocuments([]);
    }
  }, [adminToken, refreshDocuments, refreshAdminSettings]);

  const adminLogin = async (email: string, password: string) => {
    const res = await api.login(email, password);
    setAdminToken(res.access_token);
    setTokenState(res.access_token);
    setAdminProfile((prev) => ({
      ...prev,
      name: res.admin.full_name,
      email: res.admin.email,
      role: res.admin.role,
    }));
  };

  const adminLogout = async () => {
    try {
      if (getAdminToken()) {
        await api.logout();
      }
    } catch {
      // Clear local session regardless of network error
    } finally {
      setAdminToken(null);
      setTokenState(null);
      setDocuments([]);
    }
  };

  const uploadDocument = async (formData: FormData) => {
    const res = await api.uploadDocument(formData);
    const mapped = mapApiDoc(res.document);
    setDocuments((prev) => [mapped, ...prev.filter((d) => d.id !== mapped.id)]);
    return mapped;
  };

  const updateDocument = async (id: string, formData: FormData) => {
    const res = await api.updateDocument(Number(id), formData);
    const mapped = mapApiDoc(res.document);
    setDocuments((prev) => prev.map((d) => (d.id === mapped.id ? mapped : d)));
    return mapped;
  };

  const deleteDocument = async (id: string) => {
    await api.deleteDocument(Number(id));
    setDocuments((prev) => prev.filter((d) => d.id !== id));
  };

  const addFaq = async (payload: {
    question: string;
    answer: string;
    category: string;
    popular?: boolean;
  }) => {
    const res = await api.createFaq(payload);
    const mapped = mapApiFaq(res.faq);
    setFaqs((prev) => [mapped, ...prev]);
    return mapped;
  };

  const updateFaq = async (
    id: string,
    updates: {
      question: string;
      answer: string;
      category: string;
      popular?: boolean;
    }
  ) => {
    const res = await api.updateFaq(Number(id), updates);
    const mapped = mapApiFaq(res.faq);
    setFaqs((prev) => prev.map((f) => (f.id === mapped.id ? mapped : f)));
    return mapped;
  };

  const deleteFaq = async (id: string) => {
    await api.deleteFaq(Number(id));
    setFaqs((prev) => prev.filter((f) => f.id !== id));
  };

  const updateAdminProfile = async (updates: Partial<AdminProfile>) => {
    const next = { ...adminProfile, ...updates };
    const res = await api.updateAdminSettings({
      full_name: next.name,
      email: next.email,
      unanswered_alerts: next.unansweredAlerts,
      doc_indexing_alerts: next.docIndexingAlerts,
    });
    setAdminProfile((prev) => ({
      ...prev,
      name: res.full_name,
      email: res.email,
      role: res.role,
      unansweredAlerts: res.unanswered_alerts,
      docIndexingAlerts: res.doc_indexing_alerts,
    }));
  };

  const changeAdminPassword = async (
    currentPassword: string,
    newPassword: string
  ) => {
    const res = await api.changePassword(currentPassword, newPassword);
    return res.message;
  };

  return (
    <AppContext.Provider
      value={{
        isAdminAuthenticated: Boolean(adminToken),
        adminLogin,
        adminLogout,
        documents,
        docsLoading,
        docsError,
        refreshDocuments,
        uploadDocument,
        updateDocument,
        deleteDocument,
        faqs,
        faqsLoading,
        faqsError,
        refreshFaqs,
        addFaq,
        updateFaq,
        deleteFaq,
        adminProfile,
        refreshAdminSettings,
        updateAdminProfile,
        changeAdminPassword,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppState must be used inside AppProvider');
  }
  return ctx;
}
