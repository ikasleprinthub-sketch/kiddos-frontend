"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Bot, Send, Sparkles, X } from "lucide-react";

type Message = { role: "bot" | "user"; text: string; link?: { href: string; label: string } };
const welcome: Message = { role: "bot", text: "Hi! Ask me about Kiddos Foods products or your orders. Try a product name or ‘track my order’." };

export default function StoreChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  async function respond(question: string): Promise<Message> {
    const token = localStorage.getItem("token");
    const conversation = [...messages.slice(1), { role: "user" as const, text: question }].slice(-20).map((message) => ({ role: message.role === "bot" ? "assistant" : "user", content: message.text }));
    const response = await fetch("/api/store-assistant", { method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify({ messages: conversation }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "The assistant is temporarily unavailable.");
    return { role: "bot", text: data.answer };
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const question = input.trim();
    if (!question || busy) return;
    setInput("");
    setMessages((previous) => [...previous, { role: "user", text: question }]);
    setBusy(true);
    try { const answer = await respond(question); setMessages((previous) => [...previous, answer]); }
    catch { setMessages((previous) => [...previous, { role: "bot", text: "Sorry, I couldn’t retrieve that information right now. Please try again later." }]); }
    finally { setBusy(false); }
  }

  return <div className="fixed bottom-24 left-4 z-50 sm:bottom-28 sm:left-5">
    {open && <section id="kiddos-ai-chat" aria-label="Kiddos Foods AI assistant" className="mb-3 flex h-[min(32rem,calc(100dvh-12rem))] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-emerald-100 bg-white text-zinc-900 shadow-2xl">
      <div className="flex items-center justify-between bg-emerald-800 px-4 py-3 text-white"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15"><Bot size={22} /></span><div><h2 className="font-bold">Kiddos AI Assistant</h2><p className="text-xs text-emerald-100">Ask us about Kiddos Foods</p></div></div><button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded p-1 hover:bg-emerald-700"><X size={20} /></button></div>
      <div aria-live="polite" className="flex-1 space-y-3 overflow-y-auto bg-emerald-50/40 p-4">{messages.map((message, index) => <div key={index} className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${message.role === "user" ? "ml-auto bg-emerald-700 text-white" : "bg-white text-zinc-800 shadow-sm"}`}><p>{message.text}</p>{message.link && <Link href={message.link.href} onClick={() => setOpen(false)} className="mt-2 inline-block font-semibold text-emerald-700 underline">{message.link.label}</Link>}</div>)}{busy && <p className="text-sm text-zinc-500">Checking…</p>}</div>
      <form onSubmit={submit} className="flex gap-2 border-t border-zinc-100 p-3"><input value={input} onChange={(event) => setInput(event.target.value)} maxLength={300} aria-label="Ask about Kiddos Foods" placeholder="Ask about products or orders" className="min-w-0 flex-1 rounded-full border border-zinc-300 px-4 py-2 text-sm outline-none focus:border-emerald-700" /><button type="submit" disabled={busy || !input.trim()} aria-label="Send message" className="rounded-full bg-emerald-700 p-2.5 text-white disabled:opacity-50"><Send size={18} /></button></form>
    </section>}
    <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="kiddos-ai-chat" aria-label={open ? "Close AI assistant" : "Open AI assistant"} className="group flex items-center rounded-full bg-emerald-800 p-1.5 text-white shadow-lg transition-colors hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"><span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15"><Bot size={23} /><Sparkles size={12} className="absolute -right-0.5 -top-0.5 text-amber-300" /></span><span className="max-w-0 overflow-hidden whitespace-nowrap text-left opacity-0 transition-all duration-300 group-hover:max-w-40 group-hover:pl-2 group-hover:pr-2 group-hover:opacity-100 group-focus-visible:max-w-40 group-focus-visible:pl-2 group-focus-visible:pr-2 group-focus-visible:opacity-100"><span className="block text-sm font-bold leading-tight">Ask Kiddos AI</span><span className="block text-[10px] leading-tight text-emerald-100">Your shopping assistant</span></span></button>
  </div>;
}

