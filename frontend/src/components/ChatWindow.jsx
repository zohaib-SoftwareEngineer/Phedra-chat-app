import { useRef, useEffect, useState } from 'react';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';

export default function ChatWindow({ messages, currentUserId, typingUser, onMarkSeen, messagesEndRef }) {
  const containerRef = useRef(null);
  const seenRef = useRef(new Set());

  useEffect(() => {
    if (!onMarkSeen || !messages?.length) return;
    const unseeIds = messages.filter((m) => m.senderId?._id !== currentUserId && m.senderId !== currentUserId && (m.messageStatus !== 'seen' && m.status !== 'seen')).map((m) => m._id);
    const toMark = unseeIds.filter((id) => !seenRef.current.has(id));
    if (toMark.length) {
      seenRef.current = new Set([...seenRef.current, ...toMark]);
      onMarkSeen(toMark);
    }
  }, [messages, currentUserId, onMarkSeen]);

  return (
    <div ref={containerRef} className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
      {messages.map((msg) => (
        <MessageBubble key={msg._id} message={msg} isOwn={String(msg.senderId?._id || msg.senderId) === String(currentUserId)} />
      ))}
      {typingUser && <TypingIndicator />}
      <div ref={messagesEndRef} />
    </div>
  );
}

function ChatInput({ roomId, onSend, socket, socketEvents }) {
  const [value, setValue] = useState('');
  const typingTimeoutRef = useRef(null);

  const send = () => {
    const t = value.trim();
    if (!t || !roomId) return;
    if (t.toLowerCase().startsWith('@ai')) {
      setValue('');
      return;
    }
    onSend(t, 'text');
    setValue('');
    if (socket && roomId) {
      socket.emit(socketEvents.STOP_TYPING, roomId);
    }
  };

  const handleChange = (e) => {
    setValue(e.target.value);
    if (socket && roomId) {
      socket.emit(socketEvents.TYPING, roomId);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => socket.emit(socketEvents.STOP_TYPING, roomId), 2000);
    }
  };

  return (
    <form className="flex gap-2 p-3 bg-white" onSubmit={(e) => { e.preventDefault(); send(); }}>
      <input type="text" value={value} onChange={handleChange} placeholder="Type a message..." className="flex-1 rounded-lg border border-slate-200 px-3 py-2 focus:ring-2 focus:ring-brand-500 outline-none" />
      <button type="submit" className="px-4 py-2 rounded-lg bg-brand-600 text-white font-medium hover:bg-brand-700">Send</button>
    </form>
  );
}

ChatWindow.Input = ChatInput;
