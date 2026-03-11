import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import ChatSidebar from '../components/ChatSidebar';
import ChatWindow from '../components/ChatWindow';
import AIAssistantPanel from '../components/AIAssistantPanel';

const SOCKET_EVENTS = {
  JOIN_ROOM: 'join_room',
  LEAVE_ROOM: 'leave_room',
  RECEIVE_MESSAGE: 'receive_message',
  TYPING: 'typing',
  STOP_TYPING: 'stop_typing',
  MESSAGE_STATUS: 'message_status',
};

export default function ChatRoom() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const socket = useSocket();
  const [rooms, setRooms] = useState([]);
  const [messages, setMessages] = useState([]);
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [typingUser, setTypingUser] = useState(null);
  const [addMemberPhone, setAddMemberPhone] = useState('');
  const [addMemberMessage, setAddMemberMessage] = useState(null);
  const [addMemberError, setAddMemberError] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    api.get('/rooms').then(({ data }) => setRooms(data.rooms || [])).catch(() => {});
  }, [roomId]);

  useEffect(() => {
    if (!roomId) return;
    setLoading(true);
    Promise.all([api.get(`/rooms/${roomId}`), api.get(`/rooms/${roomId}/messages?limit=50`)])
      .then(([roomRes, msgRes]) => {
        setRoom(roomRes.data.room);
        setMessages((msgRes.data.messages || []).reverse());
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [roomId]);

  useEffect(() => {
    if (!socket || !roomId) return;
    socket.emit(SOCKET_EVENTS.JOIN_ROOM, roomId, (ack) => { if (ack && !ack.success) console.warn('join_room', ack); });
    const onMsg = (msg) => setMessages((prev) => [...prev, msg]);
    const onTyping = (data) => setTypingUser(data.userId);
    const onStopTyping = () => setTypingUser(null);
    const onStatus = (data) => {
      if (data.status === 'seen' && data.messageIds) {
        setMessages((prev) => prev.map((m) => (data.messageIds.includes(m._id) ? { ...m, messageStatus: 'seen' } : m)));
      }
    };
    socket.on(SOCKET_EVENTS.RECEIVE_MESSAGE, onMsg);
    socket.on(SOCKET_EVENTS.TYPING, onTyping);
    socket.on(SOCKET_EVENTS.STOP_TYPING, onStopTyping);
    socket.on(SOCKET_EVENTS.MESSAGE_STATUS, onStatus);
    return () => {
      socket.emit(SOCKET_EVENTS.LEAVE_ROOM, roomId);
      socket.off(SOCKET_EVENTS.RECEIVE_MESSAGE, onMsg);
      socket.off(SOCKET_EVENTS.TYPING, onTyping);
      socket.off(SOCKET_EVENTS.STOP_TYPING, onStopTyping);
      socket.off(SOCKET_EVENTS.MESSAGE_STATUS, onStatus);
    };
  }, [socket, roomId]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = async (content, type = 'text') => {
    if (!content?.trim() || !roomId) return;
    try {
      const { data } = await api.post(`/rooms/${roomId}/messages`, { content: content.trim(), type });
      if (data.message) setMessages((prev) => [...prev, data.message]);
    } catch (err) {
      console.error(err);
    }
  };

  const askAI = async (text) => {
    if (!text?.trim() || !roomId) return;
    try {
      const { data } = await api.post(`/rooms/${roomId}/ask-agent`, { message: text.replace(/^@ai\s*/i, '').trim() });
      if (data.success && data.suggestion) {
        setMessages((prev) => [...prev, { _id: data.aiMessageId || `ai-${Date.now()}`, content: data.suggestion, messageType: 'ai', senderId: null, createdAt: new Date().toISOString() }]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const markSeen = (messageIds) => {
    if (!messageIds?.length || !roomId) return;
    api.post(`/rooms/${roomId}/messages/seen`, { messageIds }).catch(() => {});
  };

  const roomName = room?.name || (room?.memberIds && room.memberIds.find((m) => m._id !== user?._id)?.name) || 'Chat';

  const addMember = async () => {
    if (!addMemberPhone.trim() || !roomId) return;
    setAddMemberError('');
    setAddMemberMessage(null);
    const phone = addMemberPhone.trim();
    try {
      const { data } = await api.post(`/rooms/${roomId}/members`, { phone });
      setAddMemberPhone('');
      const roomRes = await api.get(`/rooms/${roomId}`);
      setRoom(roomRes.data.room);
      const label = data.addedUserName
        ? `${phone} (${data.addedUserName}) has been added to ${data.roomName || roomName}`
        : `${phone} has been added to ${data.roomName || roomName}`;
      setAddMemberMessage(label);
      setTimeout(() => setAddMemberMessage(null), 5000);
      api.get('/rooms').then(({ data: d }) => setRooms(d.rooms || [])).catch(() => {});
    } catch (err) {
      setAddMemberError(err.response?.data?.error || 'Could not add member');
    }
  };

  return (
    <div className="h-screen flex flex-col bg-slate-50">
      <header className="flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200 shrink-0 flex-wrap gap-2">
        <Link to="/" className="text-brand-600 hover:underline">← Back to Phedra</Link>
        <h1 className="text-lg font-semibold text-slate-800">{roomName}</h1>
        <span className="text-sm text-slate-500">{room?.type === 'group' ? 'Group' : 'Direct'}</span>
        {room?.type === 'group' && (String(room.createdBy?._id || room.createdBy) === String(user?._id) || room.adminIds?.some((a) => String(a._id || a) === String(user?._id))) && (
          <div className="flex flex-col gap-1 items-end">
            {addMemberMessage && <p className="text-sm text-green-600 bg-green-50 px-2 py-1 rounded w-full text-center">{addMemberMessage}</p>}
            {addMemberError && <p className="text-sm text-red-600 bg-red-50 px-2 py-1 rounded w-full text-center">{addMemberError}</p>}
            <div className="flex gap-2 items-center">
              <input type="tel" value={addMemberPhone} onChange={(e) => { setAddMemberPhone(e.target.value); setAddMemberError(''); }} placeholder="Phone to add" className="rounded border border-slate-200 px-2 py-1 text-sm w-36" />
              <button type="button" onClick={addMember} className="text-sm bg-brand-600 text-white px-2 py-1 rounded">Add member</button>
            </div>
          </div>
        )}
      </header>
      <div className="flex flex-1 min-h-0">
        <ChatSidebar rooms={rooms} loading={false} currentUserId={user?._id} onSelectRoom={(r) => navigate(`/room/${r._id}`)} />
        <div className="flex-1 flex flex-col min-w-0 bg-white border-l border-slate-100">
          {loading ? (
            <div className="flex-1 flex items-center justify-center text-slate-500">Loading...</div>
          ) : (
            <>
              <ChatWindow messages={messages} currentUserId={user?._id} typingUser={typingUser} onMarkSeen={markSeen} messagesEndRef={messagesEndRef} />
              <div className="border-t border-slate-200">
                <AIAssistantPanel onSendPrompt={askAI} disabled={!roomId} />
                <ChatWindow.Input roomId={roomId} onSend={sendMessage} socket={socket} socketEvents={SOCKET_EVENTS} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
