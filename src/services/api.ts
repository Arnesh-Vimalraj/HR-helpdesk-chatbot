const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
const TOKEN_KEY = 'hr_admin_token';
const SESSION_KEY = 'hr_chat_session_id';

if (import.meta.env.PROD && !API_BASE) {
  console.error(
    'VITE_API_BASE_URL is not configured. Set VITE_API_BASE_URL to your Render backend URL in Vercel Environment Variables.'
  );
}

export function getAdminToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAdminToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function getChatSessionId(): string {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `sess-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

export function resetChatSessionId(): string {
  const id =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `sess-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  localStorage.setItem(SESSION_KEY, id);
  return id;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  requireAuth = false
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (requireAuth) {
    const token = getAdminToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the HR Help Desk server. Please verify the backend is running.',
      0
    );
  }

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await response.json().catch(() => ({})) : {};

  if (!response.ok) {
    if (response.status === 401 && requireAuth) {
      setAdminToken(null);
    }
    const detail =
      typeof data?.detail === 'string'
        ? data.detail
        : Array.isArray(data?.detail)
          ? data.detail.map((e: { msg?: string }) => e.msg).join(', ')
          : `Request failed (${response.status})`;
    throw new ApiError(detail, response.status);
  }

  if (!isJson) {
    throw new ApiError(
      import.meta.env.PROD && !API_BASE
        ? 'API base URL is not configured (VITE_API_BASE_URL is missing).'
        : 'Unexpected non-JSON response from API server. Please verify VITE_API_BASE_URL points to the FastAPI backend.',
      response.status
    );
  }

  return data as T;
}

export interface ApiDocument {
  id: number;
  title: string;
  filename: string;
  category: string;
  description: string;
  file_size: string;
  upload_date: string;
  upload_iso: string;
  status: 'Published' | 'In Review';
  indexing_status: 'Indexed' | 'Indexing' | 'Failed' | 'Pending';
  chunks_count: number;
  indexing_error?: string | null;
  jurisdiction: string;
  source_type: string;
  is_company_approved: boolean;
  version: number;
}

export interface ApiFaq {
  id: number;
  question: string;
  answer: string;
  category: string;
  filter_key: 'leave' | 'hours' | 'benefits' | 'onboarding' | 'complaint' | 'holidays' | 'payroll';
  popular: boolean;
  created_date: string;
  updated_at: string;
}

export interface ApiAdminUser {
  id: number;
  username: string;
  email: string;
  full_name: string;
  role: string;
}

export interface ChatSource {
  document: string;
  page: number;
  category?: string;
  jurisdiction?: string;
  source_type?: string;
  is_company_approved?: boolean;
  version?: number;
}

export interface ChatResponse {
  chat_id: number;
  session_id: string;
  answer: string;
  sources: ChatSource[];
  status: 'success' | 'fallback' | 'ai_unavailable';
}

export interface ChatHistoryItem {
  id: number;
  question: string;
  answer: string;
  source_document: string | null;
  sources: ChatSource[];
  created_at: string;
}

export interface DashboardData {
  total_documents: number;
  total_faqs: number;
  total_questions: number;
  helpful_percentage: number;
  helpful_count: number;
  not_helpful_count: number;
  avg_per_day: number;
  daily_activity: { label: string; count: number }[];
  top_questions: { question: string; hits: number }[];
  recent_documents: {
    id: number;
    title: string;
    filename: string;
    category: string;
    upload_date: string;
    status: string;
  }[];
}

export interface AnalyticsData {
  total_questions: number;
  helpful_percentage: number;
  helpful_count: number;
  not_helpful_count: number;
  unanswered_count: number;
  avg_response_time: string;
  daily_usage: { label: string; count: number }[];
  weekly_usage: { label: string; count: number }[];
  topics: { topic: string; percentage: number }[];
  recent_activity: {
    id: number;
    question: string;
    matched_policy: string;
    timestamp: string;
    status: string;
  }[];
}

export interface AdminSettingsData {
  full_name: string;
  email: string;
  role: string;
  unanswered_alerts: boolean;
  doc_indexing_alerts: boolean;
  total_documents: number;
  total_faqs: number;
  version: string;
}

export interface HrTopicResponse {
  slug: string;
  title: string;
  category: string;
  summary: string;
  details: Record<string, unknown>;
  documents: {
    id: number;
    title: string;
    filename: string;
    description: string;
    upload_date: string;
  }[];
  faqs: {
    id: number;
    question: string;
    answer: string;
    category: string;
  }[];
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<{ access_token: string; token_type: string; admin: ApiAdminUser }>(
      '/api/auth/login',
      { method: 'POST', body: JSON.stringify({ email, password }) }
    ),
  logout: () =>
    request<{ status: string }>('/api/auth/logout', { method: 'POST' }, true),
  getMe: () => request<ApiAdminUser>('/api/auth/me', {}, true),

  // Chat & Feedback
  askChatbot: (question: string, sessionId?: string) =>
    request<ChatResponse>('/api/chat', {
      method: 'POST',
      body: JSON.stringify({
        question,
        session_id: sessionId || getChatSessionId(),
      }),
    }),
  getChatHistory: (sessionId?: string) =>
    request<{ session_id: string; history: ChatHistoryItem[] }>(
      `/api/chat/history?session_id=${encodeURIComponent(
        sessionId || getChatSessionId()
      )}`
    ),
  submitFeedback: (
    chat_id: number,
    rating: 'helpful' | 'not-helpful',
    comments?: string
  ) =>
    request<{ status: string; feedback_id: number }>('/api/feedback', {
      method: 'POST',
      body: JSON.stringify({ chat_id, rating, comments }),
    }),

  // Documents (Admin)
  getDocuments: (search?: string, category?: string) => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category && category !== 'all') params.set('category', category);
    const qs = params.toString();
    return request<{ documents: ApiDocument[] }>(
      `/api/documents${qs ? `?${qs}` : ''}`,
      {},
      true
    );
  },
  getDocument: (id: number) =>
    request<ApiDocument>(`/api/documents/${id}`, {}, true),
  uploadDocument: (formData: FormData) =>
    request<{ status: string; chunks_indexed: number; document: ApiDocument }>(
      '/api/documents/upload',
      { method: 'POST', body: formData },
      true
    ),
  updateDocument: (id: number, formData: FormData) =>
    request<{ status: string; document: ApiDocument }>(
      `/api/documents/${id}`,
      { method: 'PUT', body: formData },
      true
    ),
  deleteDocument: (id: number) =>
    request<{ status: string }>(`/api/documents/${id}`, { method: 'DELETE' }, true),

  // FAQs
  getFaqs: (search?: string, category?: string) => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category && category !== 'all') params.set('category', category);
    const qs = params.toString();
    return request<{ faqs: ApiFaq[] }>(`/api/faqs${qs ? `?${qs}` : ''}`);
  },
  createFaq: (payload: {
    question: string;
    answer: string;
    category: string;
    popular?: boolean;
  }) =>
    request<{ status: string; faq: ApiFaq }>(
      '/api/faqs',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),
  updateFaq: (
    id: number,
    payload: {
      question: string;
      answer: string;
      category: string;
      popular?: boolean;
    }
  ) =>
    request<{ status: string; faq: ApiFaq }>(
      `/api/faqs/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),
  deleteFaq: (id: number) =>
    request<{ status: string }>(`/api/faqs/${id}`, { method: 'DELETE' }, true),

  // HR Information (Staff)
  getHrInformation: () =>
    request<{
      categories: HrTopicResponse[];
      published_documents: {
        id: number;
        title: string;
        filename: string;
        category: string;
        upload_date: string;
      }[];
      total_faqs: number;
    }>('/api/hr-information'),
  getHrTopic: (slug: string) =>
    request<HrTopicResponse>(`/api/hr-information/${encodeURIComponent(slug)}`),

  // Admin Dashboard / Analytics / Settings
  getDashboard: () => request<DashboardData>('/api/admin/dashboard', {}, true),
  getAnalytics: () => request<AnalyticsData>('/api/admin/analytics', {}, true),
  getAdminSettings: () =>
    request<AdminSettingsData>('/api/admin/settings', {}, true),
  updateAdminSettings: (payload: {
    full_name: string;
    email: string;
    unanswered_alerts: boolean;
    doc_indexing_alerts: boolean;
  }) =>
    request<AdminSettingsData>(
      '/api/admin/settings',
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),
  changePassword: (current_password: string, new_password: string) =>
    request<{ status: string; message: string }>(
      '/api/admin/change-password',
      {
        method: 'POST',
        body: JSON.stringify({ current_password, new_password }),
      },
      true
    ),
};
