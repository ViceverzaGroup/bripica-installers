'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, MessageSquareText, Send, Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import Logo from './ui/Logo';

type Msg = { role: 'user' | 'assistant'; content: string };

export default function ChatWidget() {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [nudge, setNudge] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Aviso sutil tras un rato en la pagina, una sola vez
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!window.sessionStorage.getItem('bripica-chat-seen')) setNudge(true);
    }, 14000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy]);

  useEffect(() => {
    if (open) {
      setNudge(false);
      window.sessionStorage.setItem('bripica-chat-seen', '1');
      setTimeout(() => inputRef.current?.focus(), 260);
    }
  }, [open]);

  async function send(text: string) {
    const clean = text.trim();
    if (!clean || busy) return;

    const next: Msg[] = [...messages, { role: 'user', content: clean }];
    setMessages([...next, { role: 'assistant', content: '' }]);
    setInput('');
    setBusy(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next, lang }),
      });

      if (!res.ok || !res.body) throw new Error('stream');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = '';

      // Escribimos token a token para que la respuesta se sienta viva
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages([...next, { role: 'assistant', content: acc }]);
      }

      if (!acc.trim()) throw new Error('empty');
    } catch {
      setMessages([...next, { role: 'assistant', content: t.chat.error }]);
    } finally {
      setBusy(false);
    }
  }

  const showSuggestions = messages.length === 0;

  return (
    <>
      {/* Boton flotante */}
      <div className="fixed bottom-5 right-5 z-[70] flex flex-col items-end gap-3 sm:bottom-7 sm:right-7">
        <AnimatePresence>
          {nudge && !open && (
            <motion.button
              initial={{ opacity: 0, y: 12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.94 }}
              onClick={() => setOpen(true)}
              className="max-w-[236px] rounded-2xl rounded-br-md border border-navy-100 bg-white p-4 text-left shadow-lift"
            >
              <p className="text-[13px] font-semibold leading-snug text-navy-800">{t.chat.suggestions[0]}</p>
              <p className="mt-1 text-[11px] font-medium text-ember-500">{t.chat.title} →</p>
            </motion.button>
          )}
        </AnimatePresence>

        <motion.button
          onClick={() => setOpen((v) => !v)}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.95 }}
          className="relative flex h-14 w-14 items-center justify-center rounded-full bg-navy-900 text-cream shadow-lift ring-1 ring-white/10 sm:h-16 sm:w-16"
          aria-label={t.chat.open}
        >
          {!open && <span className="absolute inset-0 rounded-full bg-solar-500/40 animate-pulseRing" />}
          <AnimatePresence mode="wait">
            {open ? (
              <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
                <X className="h-6 w-6" />
              </motion.span>
            ) : (
              <motion.span key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
                <MessageSquareText className="h-6 w-6 text-solar-400" />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ duration: 0.32, ease: [0.21, 0.65, 0.32, 1] }}
            className="fixed inset-x-0 bottom-0 z-[69] flex h-[86svh] flex-col overflow-hidden rounded-t-[26px] border border-white/10 bg-navy-950 shadow-lift
                       sm:inset-x-auto sm:bottom-28 sm:right-7 sm:h-[590px] sm:w-[404px] sm:rounded-[26px]"
          >
            <div className="noise absolute inset-0 bg-mesh-navy opacity-90" />

            {/* Cabecera */}
            <header className="relative flex items-center gap-3 border-b border-white/10 px-5 py-4">
              <span className="rounded-xl bg-white p-1.5">
                <Logo className="h-7 w-7" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[15px] font-bold text-cream">{t.chat.title}</p>
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  {t.chat.subtitle}
                </p>
              </div>
              <button onClick={() => setOpen(false)} className="rounded-full p-2 text-navy-100/50 transition hover:bg-white/5 hover:text-cream sm:hidden" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </header>

            {/* Mensajes */}
            <div ref={scrollRef} className="relative flex-1 space-y-4 overflow-y-auto px-5 py-5">
              <div className="flex gap-2.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-solar-500 text-navy-950">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                <p className="max-w-[85%] rounded-2xl rounded-tl-md bg-white/[0.06] px-4 py-3 text-[14px] leading-relaxed text-navy-100/85">
                  {t.chat.greeting}
                </p>
              </div>

              {messages.map((m, i) =>
                m.role === 'user' ? (
                  <div key={i} className="flex justify-end">
                    <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-solar-500 px-4 py-3 text-[14px] font-medium leading-relaxed text-navy-950">
                      {m.content}
                    </p>
                  </div>
                ) : (
                  <div key={i} className="flex gap-2.5">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-solar-500 text-navy-950">
                      <Sparkles className="h-3.5 w-3.5" />
                    </span>
                    <div className="max-w-[85%] rounded-2xl rounded-tl-md bg-white/[0.06] px-4 py-3 text-[14px] leading-relaxed text-navy-100/85">
                      {m.content ? (
                        <span className="whitespace-pre-wrap">{m.content}</span>
                      ) : (
                        <span className="flex gap-1 py-1">
                          {[0, 1, 2].map((d) => (
                            <motion.span
                              key={d}
                              className="h-1.5 w-1.5 rounded-full bg-solar-400"
                              animate={{ opacity: [0.25, 1, 0.25], y: [0, -3, 0] }}
                              transition={{ duration: 1.1, repeat: Infinity, delay: d * 0.16 }}
                            />
                          ))}
                        </span>
                      )}
                    </div>
                  </div>
                ),
              )}

              {showSuggestions && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {t.chat.suggestions.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2 text-[12px] font-medium text-navy-100/75 transition hover:border-solar-500/60 hover:text-solar-300"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {messages.length >= 2 && !busy && (
                <a
                  href="#calculadora"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-solar-500/30 bg-solar-500/10 px-4 py-3 text-[13px] font-semibold text-solar-300 transition hover:bg-solar-500/20"
                >
                  {t.chat.cta}
                  <ArrowRight className="h-4 w-4" />
                </a>
              )}
            </div>

            {/* Entrada */}
            <div className="relative border-t border-white/10 p-4">
              <div className="flex items-end gap-2 rounded-2xl border border-white/15 bg-white/[0.06] p-2 focus-within:border-solar-500/60">
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    e.target.style.height = 'auto';
                    e.target.style.height = `${Math.min(96, e.target.scrollHeight)}px`;
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      send(input);
                    }
                  }}
                  placeholder={t.chat.placeholder}
                  className="max-h-24 flex-1 resize-none bg-transparent px-2 py-2 text-[14px] text-cream outline-none placeholder:text-navy-100/35"
                />
                <button
                  onClick={() => send(input)}
                  disabled={busy || !input.trim()}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-solar-500 text-navy-950 transition hover:bg-solar-400 disabled:opacity-35"
                  aria-label={t.chat.send}
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2.5 px-1 text-[10px] leading-snug text-navy-100/30">{t.chat.disclaimer}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
