import { useState } from 'react';

const QUICK_PROMPTS = ['@ai plan trip to Hunza', '@ai suggest restaurants', '@ai recommend travel plans'];

export default function AIAssistantPanel({ onSendPrompt, disabled }) {
  const [prompt, setPrompt] = useState('');
  function handleSubmit(e) {
    e.preventDefault();
    const text = (prompt || '').trim();
    if (!text || disabled) return;
    const toSend = text.startsWith('@ai') ? text : `@ai ${text}`;
    onSendPrompt(toSend);
    setPrompt('');
  }
  return (
    <div className="border-t border-amber-200 bg-amber-50/80 p-3">
      <p className="text-xs font-medium text-amber-800 mb-2">AI Assistant</p>
      <div className="flex flex-wrap gap-2 mb-2">
        {QUICK_PROMPTS.map((q) => (
          <button key={q} type="button" disabled={disabled} onClick={() => onSendPrompt(q)} className="text-xs px-2 py-1 rounded-lg bg-amber-100 text-amber-900 hover:bg-amber-200 disabled:opacity-50">
            {q}
          </button>
        ))}
      </div>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Ask AI for trip or restaurant suggestions..." className="flex-1 rounded-lg border border-amber-200 px-3 py-2 text-sm focus:ring-2 focus:ring-amber-400 outline-none" disabled={disabled} />
        <button type="submit" disabled={disabled || !prompt.trim()} className="px-3 py-2 rounded-lg bg-amber-500 text-white text-sm font-medium hover:bg-amber-600 disabled:opacity-50">Ask AI</button>
      </form>
    </div>
  );
}
