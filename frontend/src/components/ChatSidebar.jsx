import { useState } from 'react';
import { Link } from 'react-router-dom';

function formatTime(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function roomDisplayName(room, currentUserId) {
  if (room.name && !room.name.startsWith('Direct:')) return room.name;
  if (room.memberIds && room.memberIds.length) {
    const other = room.memberIds.find((m) => m._id !== currentUserId);
    if (other) return other.name || other.username || other.displayName || other.phone || other.email || 'User';
  }
  return room.name || 'Chat';
}

export default function ChatSidebar({ rooms, loading, currentUserId, onSelectRoom, onStartChatByPhone }) {
  const [phone, setPhone] = useState('');
  const handleSubmit = (e) => {
    e.preventDefault();
    if (phone.trim() && onStartChatByPhone) onStartChatByPhone(phone.trim());
  };

  if (loading) {
    return (
      <aside className="w-80 shrink-0 bg-white border-r border-slate-200 flex items-center justify-center">
        <span className="text-slate-400">Loading...</span>
      </aside>
    );
  }
  return (
    <aside className="w-80 shrink-0 bg-white border-r border-slate-200 flex flex-col overflow-hidden">
      <div className="p-3 border-b border-slate-100 space-y-2">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone number"
            className="flex-1 rounded border border-slate-200 px-2 py-1.5 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
          />
          <button type="submit" className="text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 px-2 py-1.5 rounded shrink-0">
            Chat
          </button>
        </form>
        <Link to="/create-room" className="block text-center py-1.5 text-sm font-medium text-brand-600 hover:bg-brand-50 rounded-lg">+ New group / Create room</Link>
      </div>
      <ul className="flex-1 overflow-y-auto">
        {rooms.length === 0 ? (
          <li className="p-4 text-slate-500 text-sm text-center">No conversations yet</li>
        ) : (
          rooms.map((room) => (
            <li key={room._id}>
              <button type="button" onClick={() => onSelectRoom(room)} className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-slate-50 border-b border-slate-50">
                <div className="w-10 h-10 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-medium shrink-0">
                  {roomDisplayName(room, currentUserId).charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-slate-800 truncate">{roomDisplayName(room, currentUserId)}</p>
                  {room.lastMessage && <p className="text-xs text-slate-500 truncate">{room.lastMessage.content}</p>}
                </div>
                {room.lastMessage && <span className="text-xs text-slate-400 shrink-0">{formatTime(room.lastMessage.createdAt)}</span>}
              </button>
            </li>
          ))
        )}
      </ul>
    </aside>
  );
}
