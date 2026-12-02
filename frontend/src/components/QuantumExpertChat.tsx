'use client';

import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { Bot, Copy, Send, Trash2, User } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import { useLanguage } from '@/context/LanguageContext';

interface Message {
  id?: number;
  role: 'user' | 'assistant';
  content: string;
  sources?: Array<{ title: string; chapter_id?: number; subchapter_id?: number }>;
}

interface Props {
  chapterId?: number;
  subchapterId?: number;
  topic?: string;
  executionResults?: Record<string, any>;
  compact?: boolean;
}

export function QuantumExpertChat({ chapterId, subchapterId, topic, executionResults, compact }: Props) {
  const { language } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [conversationId, setConversationId] = useState<number | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const send = async (action = 'chat', prompt = input) => {
    if (!prompt.trim() || loading) return;
    setError('');
    setLoading(true);
    setMessages(prev => [...prev, { role: 'user', content: prompt }]);
    setInput('');
    try {
      const data = await apiRequest<{ conversation_id: number; response: string; sources: any[] }>('/api/tutor/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: prompt,
          conversation_id: conversationId,
          action,
          context: {
            chapter_id: chapterId,
            subchapter_id: subchapterId,
            current_topic: topic,
            learning_level: 'beginner',
            language,
            execution_results: executionResults,
          },
        }),
      });
      setConversationId(data.conversation_id);
      setMessages(prev => [...prev, { role: 'assistant', content: data.response, sources: data.sources }]);
    } catch (err: any) {
      setError(err.message || 'Quantum Expert could not respond.');
    } finally {
      setLoading(false);
    }
  };

  const clear = async () => {
    if (loading) return;
    if (conversationId) {
      try {
        await apiRequest(`/api/tutor/conversations/${conversationId}`, { method: 'DELETE' });
      } catch (err: any) {
        setError(err.message || 'Could not delete this conversation.');
        return;
      }
    }
    setMessages([]);
    setConversationId(undefined);
    setError('');
  };

  return (
    <div className={`flex flex-col ${compact ? 'h-[520px]' : 'h-[calc(100vh-12rem)] min-h-[560px]'} rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden`}>
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white flex items-center justify-center">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white">Quantum Expert</h2>
            <p className="text-xs text-slate-500">Gemini-powered quantum tutor</p>
          </div>
        </div>
        {messages.length > 0 && (
          <button onClick={clear} disabled={loading} className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50" title="Delete conversation">
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="max-w-xl mx-auto pt-8">
            <p className="text-sm text-slate-500 mb-3">Suggested prompts</p>
            <div className="grid sm:grid-cols-2 gap-2">
              {[
                'Explain quantum superposition',
                'What is quantum entanglement?',
                'Explain the Hadamard gate',
                'Teach me Grover\'s algorithm',
                'Help me write a Qiskit circuit',
                'Explain this chapter',
              ].map(prompt => (
                <button key={prompt} onClick={() => send('chat', prompt)} className="text-left px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 hover:border-blue-400">
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((message, index) => (
          <div key={index} className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {message.role === 'assistant' && <Bot className="w-5 h-5 mt-1 text-violet-500 flex-shrink-0" />}
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${message.role === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200'}`}>
              {message.role === 'assistant' ? (
                <>
                  <div className="prose prose-sm dark:prose-invert max-w-none break-words">
                    <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
                      {message.content}
                    </ReactMarkdown>
                  </div>
                  {message.sources?.length > 0 && (
                    <p className="mt-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                      Sources: {message.sources.map(source => source.title).join(', ')}
                    </p>
                  )}
                  <button onClick={() => navigator.clipboard.writeText(message.content)} className="mt-2 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-blue-500">
                    <Copy className="w-3 h-3" /> Copy
                  </button>
                </>
              ) : message.content}
            </div>
            {message.role === 'user' && <User className="w-5 h-5 mt-1 text-blue-500 flex-shrink-0" />}
          </div>
        ))}
        {loading && <div className="text-sm text-slate-500 animate-pulse">Quantum Expert is thinking...</div>}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 px-3 py-2 text-sm">
            {error}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={event => setInput(event.target.value)}
            onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) send(); }}
            placeholder={language?.startsWith('hi') ? 'Quantum Expert se sawaal poochhein...' : 'Ask Quantum Expert...'}
            className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            maxLength={8000}
          />
          <button onClick={() => send()} disabled={loading || !input.trim()} className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center disabled:opacity-50">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
