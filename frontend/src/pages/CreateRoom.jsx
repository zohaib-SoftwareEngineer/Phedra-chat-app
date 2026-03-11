import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function CreateRoom() {
  const [mode, setMode] = useState('direct');
  const [otherUserPhone, setOtherUserPhone] = useState('');
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('');
  const [memberPhones, setMemberPhones] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const timeout = 15000;
    try {
      if (mode === 'direct') {
        const { data } = await api.post('/rooms/direct', { otherUserPhone: otherUserPhone.trim() }, { timeout });
        if (data.success && data.room) navigate(`/room/${data.room._id}`, { replace: true });
        else setError(data.error || 'Failed');
      } else {
        const phones = memberPhones.split(/[\s,]+/).map((p) => p.trim()).filter(Boolean);
        const { data } = await api.post('/rooms/group', { name, topic, memberPhones: phones }, { timeout });
        if (data.success && data.room) navigate(`/room/${data.room._id}`, { replace: true });
        else setError(data.error || 'Failed');
      }
    } catch (err) {
      if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
        setError('Request timed out. Check your connection and try again.');
      } else {
        setError(err.response?.data?.error || 'Failed to create room');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-md mx-auto">
        <Link to="/" className="text-brand-600 hover:underline mb-4 inline-block">← Back to Phedra</Link>
        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-6">
          <h1 className="text-xl font-bold text-slate-800 mb-4">Create room</h1>
          <p className="text-sm text-slate-500 mb-4">Start a 1-to-1 chat or a group room and add users by phone. They will see the room when they login.</p>
          <div className="flex gap-2 mb-4">
            <button type="button" onClick={() => setMode('direct')} className={`flex-1 py-2 rounded-lg font-medium ${mode === 'direct' ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'}`}>1-to-1 chat</button>
            <button type="button" onClick={() => setMode('group')} className={`flex-1 py-2 rounded-lg font-medium ${mode === 'group' ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'}`}>Group room</button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</div>}
            {mode === 'direct' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Other user phone number</label>
                <input type="tel" value={otherUserPhone} onChange={(e) => setOtherUserPhone(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:ring-2 focus:ring-brand-500 outline-none" placeholder="e.g. +92 300 1234567" required />
              </div>
            )}
            {mode === 'group' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Room name</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:ring-2 focus:ring-brand-500 outline-none" placeholder="e.g. Trip to Hunza" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Topic (optional)</label>
                  <input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:ring-2 focus:ring-brand-500 outline-none" placeholder="e.g. Event planning" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Add users by phone (comma or space separated)</label>
                  <input type="text" value={memberPhones} onChange={(e) => setMemberPhones(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:ring-2 focus:ring-brand-500 outline-none" placeholder="e.g. 03154182339, 03001234567" />
                </div>
              </>
            )}
            <button type="submit" disabled={loading} className="w-full bg-brand-600 hover:bg-brand-700 text-white font-medium py-2.5 rounded-lg disabled:opacity-50">
              {loading ? 'Creating…' : 'Create'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
