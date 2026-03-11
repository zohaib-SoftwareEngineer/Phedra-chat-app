function formatMessageTime(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function statusIcon(status) {
  if (status === 'seen' || status === 'delivered') return '✓✓';
  if (status === 'sent') return '✓';
  return '';
}

export default function MessageBubble({ message, isOwn, senderName }) {
  const name = senderName || message.senderId?.name || message.senderId?.username || 'User';
  const isAi = message.messageType === 'ai' || message.type === 'ai_suggestion';
  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-3`}>
      <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${isOwn ? 'bg-brand-600 text-white rounded-br-md' : isAi ? 'bg-amber-50 text-amber-900 border border-amber-200 rounded-bl-md' : 'bg-white text-slate-800 border border-slate-200 rounded-bl-md'}`}>
        {!isOwn && <p className="text-xs font-medium text-slate-500 mb-0.5">{name}</p>}
        <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
        <div className="flex items-center justify-end gap-1 mt-1">
          <span className="text-xs opacity-80">{formatMessageTime(message.createdAt)}</span>
          {isOwn && <span className="text-xs opacity-90">{statusIcon(message.messageStatus || message.status)}</span>}
        </div>
      </div>
    </div>
  );
}
