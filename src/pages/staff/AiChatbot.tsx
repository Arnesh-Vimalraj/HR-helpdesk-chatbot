import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import StaffLayout from '../../components/StaffLayout';
import {
  api,
  getChatSessionId,
  resetChatSessionId,
  type ChatSource,
} from '../../services/api';

const SUGGESTED_QUESTIONS = [
  'What are the office working hours?',
  'What is the leave policy?',
  'What are the company holidays?',
  'What are the employee benefits?',
  'How can I raise a complaint?',
];

interface UiChatMessage {
  id: string;
  chatId?: number;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  sources?: ChatSource[];
  status?: 'success' | 'fallback' | 'ai_unavailable';
  feedback?: 'helpful' | 'not-helpful' | null;
}

const WELCOME_MESSAGE: UiChatMessage = {
  id: 'welcome',
  sender: 'ai',
  text: "Hello! I'm your HR Virtual Assistant. Ask me anything about company policies, leave, holidays, benefits, payroll, or workplace guidelines.",
  timestamp: 'Ready',
};

function resolveSourceRoute(docName: string): string {
  const lower = docName.toLowerCase();
  if (lower.includes('leave')) return '/leave-policies';
  if (lower.includes('holiday') || lower.includes('working'))
    return '/working-hours-holidays';
  if (lower.includes('benefit')) return '/employee-benefits';
  if (lower.includes('payroll') || lower.includes('salary')) return '/payroll';
  if (lower.includes('grievance') || lower.includes('complaint'))
    return '/complaint-support';
  if (lower.includes('faq')) return '/faqs';
  return '/hr-information';
}

export default function AiChatbot() {
  const location = useLocation();
  const [sessionId, setSessionId] = useState<string>(() => getChatSessionId());
  const [messages, setMessages] = useState<UiChatMessage[]>([WELCOME_MESSAGE]);
  const [isEmptyState, setIsEmptyState] = useState(false);
  const [activeThreadId, setActiveThreadId] = useState('active');
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const feedEndRef = useRef<HTMLDivElement | null>(null);
  const initialPromptHandled = useRef(false);

  useEffect(() => {
    let active = true;
    setLoadingHistory(true);
    api
      .getChatHistory(sessionId)
      .then((res) => {
        if (!active) return;
        if (res.history.length > 0) {
          const loaded: UiChatMessage[] = [WELCOME_MESSAGE];
          for (const item of res.history) {
            loaded.push({
              id: `u-${item.id}`,
              sender: 'user',
              text: item.question,
              timestamp: item.created_at || 'Earlier',
            });
            loaded.push({
              id: `a-${item.id}`,
              chatId: item.id,
              sender: 'ai',
              text: item.answer,
              timestamp: item.created_at || 'Earlier',
              sources: item.sources,
              feedback: null,
            });
          }
          setMessages(loaded);
        } else {
          setMessages([WELCOME_MESSAGE]);
        }
      })
      .catch(() => {
        // Keep welcome message cleanly even if history fetch fails
      })
      .finally(() => {
        if (active) setLoadingHistory(false);
      });
    return () => {
      active = false;
    };
  }, [sessionId]);

  const sendQuestion = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed || isTyping) return;

    setErrorMsg(null);
    setIsEmptyState(false);

    const userMsg: UiChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: 'Just now',
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const res = await api.askChatbot(trimmed, sessionId);
      const isFailed = res.status === 'ai_unavailable';
      if (isFailed) {
        setErrorMsg(res.answer);
      }
      const aiMsg: UiChatMessage = {
        id: `a-${res.chat_id}`,
        chatId: res.chat_id,
        sender: 'ai',
        text: res.answer,
        timestamp: 'Just now',
        sources: isFailed ? [] : res.sources,
        status: res.status,
        feedback: null,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to reach the AI Assistant right now.'
      );
    } finally {
      setIsTyping(false);
    }
  };

  useEffect(() => {
    const state = location.state as { prompt?: string } | null;
    if (state?.prompt && !initialPromptHandled.current) {
      initialPromptHandled.current = true;
      sendQuestion(state.prompt);
    }
  }, [location.state]);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, isTyping]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    const q = inputValue;
    setInputValue('');
    sendQuestion(q);
  };

  const handleStartNewChat = () => {
    const nextSession = resetChatSessionId();
    setSessionId(nextSession);
    setMessages([WELCOME_MESSAGE]);
    setIsEmptyState(true);
    setActiveThreadId('');
    setErrorMsg(null);
  };

  const handleLoadActiveThread = () => {
    setIsEmptyState(false);
    setActiveThreadId('active');
  };

  const handleAskThreadPrompt = (id: string, prompt: string) => {
    setActiveThreadId(id);
    sendQuestion(prompt);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1500);
  };

  const handleFeedback = async (
    msg: UiChatMessage,
    type: 'helpful' | 'not-helpful'
  ) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, feedback: type } : m))
    );
    if (msg.chatId) {
      try {
        await api.submitFeedback(msg.chatId, type);
      } catch {
        // Non-blocking feedback update
      }
    }
  };

  const headerLeft = (
    <div className="flex items-center gap-3">
      <img
        src="/images/ai-avatar.png"
        alt="HR AI Assistant Avatar"
        className="w-9 h-9 rounded-full object-cover border border-outline-subtle"
      />
      <div>
        <h1 className="font-title text-title-lg text-on-surface">
          HR Virtual Assistant
        </h1>
        <span className="font-label text-label-md text-success inline-flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-success inline-block" />{' '}
          Online · Policy Knowledge Base v2.4
        </span>
      </div>
    </div>
  );

  const headerRight = (
    <button
      type="button"
      onClick={handleStartNewChat}
      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-surface border border-outline text-on-surface font-label text-label-lg hover:bg-surface-subtle transition-colors duration-state-change"
    >
      <span className="material-symbols-outlined text-[18px]">add</span>
      <span>New Chat</span>
    </button>
  );

  return (
    <StaffLayout headerLeft={headerLeft} headerRight={headerRight}>
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Chat History Sidebar */}
        <section
          aria-label="Chat History"
          className="lg:col-span-4 bg-surface border border-outline-subtle rounded-md p-4 shadow-sm flex flex-col gap-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-on-surface">
              Recent Conversations
            </h2>
            <span className="font-label text-label-md text-text-secondary tabular-nums">
              4 topics
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleLoadActiveThread}
              className={`w-full text-left p-3 rounded flex flex-col gap-1 transition-colors ${
                activeThreadId === 'active'
                  ? 'bg-primary-container border border-secondary/30'
                  : 'hover:bg-surface-subtle border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-label text-label-lg truncate ${
                    activeThreadId === 'active'
                      ? 'text-on-primary-container'
                      : 'text-on-surface'
                  }`}
                >
                  Current Session
                </span>
                <span
                  className={`font-label text-label-md tabular-nums shrink-0 ${
                    activeThreadId === 'active'
                      ? 'text-on-primary-container'
                      : 'text-text-secondary'
                  }`}
                >
                  Active
                </span>
              </div>
              <p
                className={`font-body text-body-sm truncate ${
                  activeThreadId === 'active'
                    ? 'text-on-primary-container'
                    : 'text-text-secondary'
                }`}
              >
                Live Q&amp;A grounded in HR policies
              </p>
            </button>

            <button
              type="button"
              onClick={() =>
                handleAskThreadPrompt(
                  'hours',
                  'What are the office working hours?'
                )
              }
              className={`w-full text-left p-3 rounded flex flex-col gap-1 transition-colors ${
                activeThreadId === 'hours'
                  ? 'bg-primary-container border border-secondary/30'
                  : 'hover:bg-surface-subtle border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-lg text-on-surface truncate">
                  Office Working Hours
                </span>
                <span className="font-label text-label-md text-text-secondary tabular-nums shrink-0">
                  Quick Ask
                </span>
              </div>
              <p className="font-body text-body-sm text-text-secondary truncate">
                Core collaboration &amp; lunch break hours
              </p>
            </button>

            <button
              type="button"
              onClick={() =>
                handleAskThreadPrompt(
                  'holidays',
                  'What are the company holidays?'
                )
              }
              className={`w-full text-left p-3 rounded flex flex-col gap-1 transition-colors ${
                activeThreadId === 'holidays'
                  ? 'bg-primary-container border border-secondary/30'
                  : 'hover:bg-surface-subtle border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-lg text-on-surface truncate">
                  2026 Holiday Calendar
                </span>
                <span className="font-label text-label-md text-text-secondary tabular-nums shrink-0">
                  Quick Ask
                </span>
              </div>
              <p className="font-body text-body-sm text-text-secondary truncate">
                Upcoming December &amp; January holidays
              </p>
            </button>

            <button
              type="button"
              onClick={() =>
                handleAskThreadPrompt(
                  'grievance',
                  'How can I raise a complaint?'
                )
              }
              className={`w-full text-left p-3 rounded flex flex-col gap-1 transition-colors ${
                activeThreadId === 'grievance'
                  ? 'bg-primary-container border border-secondary/30'
                  : 'hover:bg-surface-subtle border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-lg text-on-surface truncate">
                  Grievance Procedure
                </span>
                <span className="font-label text-label-md text-text-secondary tabular-nums shrink-0">
                  Quick Ask
                </span>
              </div>
              <p className="font-body text-body-sm text-text-secondary truncate">
                Confidential reporting &amp; escalation
              </p>
            </button>
          </div>

          <div className="pt-3 border-t border-outline-subtle flex flex-col gap-2">
            <span className="font-label text-label-md text-text-secondary">
              Suggested Questions
            </span>
            <div className="flex flex-col gap-1.5">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendQuestion(q)}
                  className="text-left px-3 py-2 rounded bg-surface-subtle hover:bg-secondary-container text-on-surface hover:text-on-secondary-container font-body text-body-sm transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Main Conversation Panel */}
        <section
          aria-label="Chatbot Conversation"
          className="lg:col-span-8 bg-surface border border-outline-subtle rounded-md shadow-sm flex flex-col min-h-[680px]"
        >
          {/* Conversation Header */}
          <div className="px-6 py-4 border-b border-outline-subtle flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src="/images/ai-avatar.png"
                alt="AI Assistant"
                className="w-8 h-8 rounded-full object-cover"
              />
              <div>
                <p className="font-title text-title-md text-on-surface">
                  HR Policy Assistant
                </p>
                <p className="font-body text-body-sm text-text-secondary">
                  Answers include verified source document citations
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsEmptyState((prev) => !prev)}
              className="px-3 py-1.5 rounded border border-outline-subtle text-text-secondary hover:text-on-surface font-label text-label-md"
            >
              Toggle Empty State
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mx-6 mt-4 p-3 rounded bg-error-container text-on-error-container font-body text-body-sm"
            >
              {errorMsg}
            </div>
          )}

          {/* Empty State */}
          {isEmptyState ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 gap-4">
              <img
                src="/images/ai-avatar.png"
                alt="AI Assistant"
                className="w-16 h-16 rounded-full object-cover border border-outline-subtle"
              />
              <div className="max-w-md flex flex-col gap-2">
                <h2 className="font-headline text-headline-md text-on-surface">
                  Start a New HR Conversation
                </h2>
                <p className="font-body text-body-md text-text-secondary">
                  Hello! I&apos;m your HR Virtual Assistant. Ask me anything
                  about company policies, leave, holidays, benefits or workplace
                  guidelines.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 max-w-lg pt-2">
                <button
                  type="button"
                  onClick={() =>
                    sendQuestion('What are the office working hours?')
                  }
                  className="px-3.5 py-2 rounded-full bg-surface-subtle hover:bg-secondary-container text-on-surface font-label text-label-md transition-colors"
                >
                  What are the office working hours?
                </button>
                <button
                  type="button"
                  onClick={() => sendQuestion('What is the leave policy?')}
                  className="px-3.5 py-2 rounded-full bg-surface-subtle hover:bg-secondary-container text-on-surface font-label text-label-md transition-colors"
                >
                  What is the leave policy?
                </button>
                <button
                  type="button"
                  onClick={() =>
                    sendQuestion('What are the employee benefits?')
                  }
                  className="px-3.5 py-2 rounded-full bg-surface-subtle hover:bg-secondary-container text-on-surface font-label text-label-md transition-colors"
                >
                  What are the employee benefits?
                </button>
              </div>
            </div>
          ) : (
            /* Messages Feed */
            <div className="flex-1 p-6 flex flex-col gap-5 overflow-y-auto">
              {loadingHistory ? (
                <p className="font-body text-body-sm text-text-secondary">
                  Loading conversation...
                </p>
              ) : (
                messages.map((msg) =>
                  msg.sender === 'user' ? (
                    <div
                      key={msg.id}
                      className="flex items-start justify-end gap-3"
                    >
                      <div className="flex flex-col items-end gap-1.5 max-w-xl">
                        <div className="bg-secondary text-on-secondary rounded-md p-4 shadow-sm">
                          <p className="font-body text-body-md whitespace-pre-line">
                            {msg.text}
                          </p>
                        </div>
                        <span className="font-label text-label-md text-text-secondary tabular-nums">
                          {msg.timestamp}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div
                      key={msg.id}
                      className="flex items-start gap-3 max-w-2xl"
                    >
                      <img
                        src="/images/ai-avatar.png"
                        alt="AI Avatar"
                        className="w-8 h-8 rounded-full object-cover shrink-0 mt-1"
                      />
                      <div className="flex flex-col gap-2 w-full">
                        <div className="bg-surface-subtle border border-outline-subtle rounded-md p-4 flex flex-col gap-3">
                          <p className="font-body text-body-md text-on-surface whitespace-pre-line">
                            {msg.text}
                          </p>
                          {msg.status !== 'ai_unavailable' &&
                            msg.sources &&
                            msg.sources.length > 0 && (
                            <div className="pt-2 border-t border-outline-subtle flex flex-wrap items-center gap-2">
                              <span className="font-label text-label-md text-on-surface-subtle">
                                Source:
                              </span>
                              {msg.sources.map((src, idx) => (
                                <Link
                                  key={`${src.document}-${src.page}-${idx}`}
                                  to={resolveSourceRoute(src.document)}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface border border-outline-subtle text-secondary font-label text-label-md hover:border-secondary transition-colors"
                                >
                                  <span className="material-symbols-outlined text-[15px]">
                                    description
                                  </span>
                                  <span>
                                    {src.document} · Page {src.page}
                                    {src.jurisdiction &&
                                    src.jurisdiction !== 'Company Internal'
                                      ? ` (${src.jurisdiction})`
                                      : ''}
                                  </span>
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="font-label text-label-md text-text-secondary tabular-nums">
                            {msg.timestamp}
                          </span>
                          {msg.chatId && (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleCopy(msg.id, msg.text)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded hover:bg-surface-subtle text-text-secondary hover:text-on-surface font-label text-label-md transition-colors"
                              >
                                <span className="material-symbols-outlined text-[16px]">
                                  {copiedId === msg.id
                                    ? 'check'
                                    : 'content_copy'}
                                </span>
                                <span>
                                  {copiedId === msg.id ? 'Copied' : 'Copy'}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleFeedback(msg, 'helpful')}
                                aria-label="Helpful"
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-label text-label-md transition-colors ${
                                  msg.feedback === 'helpful'
                                    ? 'bg-success-container text-on-success-container'
                                    : 'hover:bg-success-container text-text-secondary hover:text-on-success-container'
                                }`}
                              >
                                <span className="material-symbols-outlined text-[16px]">
                                  thumb_up
                                </span>
                                <span>Helpful</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleFeedback(msg, 'not-helpful')
                                }
                                aria-label="Not helpful"
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-label text-label-md transition-colors ${
                                  msg.feedback === 'not-helpful'
                                    ? 'bg-error-container text-on-error-container'
                                    : 'hover:bg-error-container text-text-secondary hover:text-on-error-container'
                                }`}
                              >
                                <span className="material-symbols-outlined text-[16px]">
                                  thumb_down
                                </span>
                                <span>Not Helpful</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                )
              )}

              {isTyping && (
                <div className="flex items-start gap-3 max-w-md">
                  <img
                    src="/images/ai-avatar.png"
                    alt="AI Avatar"
                    className="w-8 h-8 rounded-full object-cover shrink-0"
                  />
                  <div className="bg-surface-subtle border border-outline-subtle rounded-md px-4 py-3 flex items-center gap-2">
                    <span className="font-body text-body-sm text-text-secondary">
                      HR Assistant is typing...
                    </span>
                  </div>
                </div>
              )}
              <div ref={feedEndRef} />
            </div>
          )}

          {/* Chat Input Box */}
          <form
            onSubmit={handleSendMessage}
            className="p-4 border-t border-outline-subtle bg-background rounded-b-md flex items-center gap-3"
          >
            <input
              id="chat-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={isTyping}
              placeholder="Ask about leave, working hours, holidays, benefits, payroll, or grievances..."
              className="flex-1 rounded border border-outline bg-surface px-4 py-2.5 text-body-md text-on-surface placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-accent disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isTyping}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors duration-state-change shadow-sm disabled:opacity-60"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                send
              </span>
              <span>{isTyping ? 'Sending...' : 'Send'}</span>
            </button>
          </form>
        </section>
      </main>
    </StaffLayout>
  );
}
