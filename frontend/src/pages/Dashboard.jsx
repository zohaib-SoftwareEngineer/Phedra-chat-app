import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import ChatSidebar from '../components/ChatSidebar';

export default function Dashboard() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [phone, setPhone] = useState('');
  const [startChatError, setStartChatError] = useState('');
  const [startChatLoading, setStartChatLoading] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const refreshRooms = () => {
    api.get('/rooms').then(({ data }) => {
      if (data.rooms) setRooms(data.rooms);
    }).catch(() => {});
  };

  useEffect(() => {
    let done = false;
    const finish = () => { if (!done) { done = true; setLoading(false); } };
    api.get('/rooms', { timeout: 5000 }).then(({ data }) => {
      if (data.rooms) setRooms(data.rooms);
      finish();
    }).catch(finish);
    const t = setTimeout(finish, 2500);
    return () => clearTimeout(t);
  }, []);

  const startChatWithPhone = async (phoneNumber) => {
    const trimmed = String(phoneNumber ?? phone).trim();
    if (!trimmed) return;
    setStartChatError('');
    setStartChatLoading(true);
    try {
      const { data } = await api.post('/rooms/direct', { otherUserPhone: trimmed }, { timeout: 10000 });
      if (data.success && data.room) {
        setPhone('');
        refreshRooms();
        navigate(`/room/${data.room._id}`);
      } else {
        setStartChatError(data.error || 'Could not start chat');
      }
    } catch (err) {
      setStartChatError(err.response?.data?.error || 'User not found. They must sign up with this phone first.');
    } finally {
      setStartChatLoading(false);
    }
  };

  const startChatByPhone = (e) => {
    e.preventDefault();
    startChatWithPhone(phone);
  };

  return (
    <div className="h-screen flex flex-col bg-slate-50">
      <header className="flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200 shrink-0">
        <h1 className="text-lg font-semibold text-slate-800">Phedra</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-600">{user?.name || user?.username || user?.email}</span>
          <Link to="/create-room" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            Create room
          </Link>
          <button onClick={() => { logout(); navigate('/login'); }} className="text-sm text-slate-500 hover:text-slate-700">
            Logout
          </button>
        </div>
      </header>
      <div className="flex flex-1 min-h-0">
        <ChatSidebar
          rooms={rooms}
          loading={loading}
          currentUserId={user?._id}
          onSelectRoom={(room) => navigate(`/room/${room._id}`)}
          onStartChatByPhone={startChatWithPhone}
        />
        <main className="flex-1 flex items-center justify-center p-6 bg-slate-100/50">
          <div className="w-full max-w-md bg-white rounded-2xl shadow border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-1">Send a message</h2>
            <p className="text-sm text-slate-500 mb-4">Enter their phone number. When they login they will see your message and can reply.</p>
            <form onSubmit={startChatByPhone} className="space-y-3">
              {startChatError && (
                <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{startChatError}</p>
              )}
              <input
                type="tel"
                value={phone}
                onChange={(e) => { setPhone(e.target.value); setStartChatError(''); }}
                placeholder="Phone number (e.g. 03154182339)"
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
              />
              <button
                type="submit"
                disabled={startChatLoading || !phone.trim()}
                className="w-full bg-brand-600 hover:bg-brand-700 text-white font-medium py-2.5 rounded-lg disabled:opacity-50"
              >
                {startChatLoading ? 'Opening chat...' : 'Open chat & send message'}
              </button>
            </form>
            <p className="mt-4 text-xs text-slate-400">Or pick a conversation on the left. Use Create room to add a group and chat with multiple users.</p>
          </div>
        </main>
      </div>
    </div>
  );
}
