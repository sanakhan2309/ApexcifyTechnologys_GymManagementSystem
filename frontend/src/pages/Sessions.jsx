import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Plus, Calendar, Clock, Users, X } from 'lucide-react';

const Sessions = () => {
  const [sessions, setSessions] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSession, setNewSession] = useState({
    title: '',
    description: '',
    trainer: '',
    date: '',
    duration: '',
    maxParticipants: ''
  });
  const { user, loading: authLoading } = useAuth();

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user?.token) return;

    fetchSessions();
    if (user?.role === 'Admin') {
      fetchTrainers();
    }
  }, [user?.token, user?.role, authLoading]);

  const fetchSessions = async () => {
    if (!user?.token) return;
    try {
      setLoading(true);
      const { data } = await axios.get('http://localhost:5000/api/sessions', {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      setSessions(Array.isArray(data) ? data : []);
      setError(null);
    } catch (error) {
      console.error('Error fetching sessions:', error);
      setError('Failed to load sessions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchTrainers = async () => {
    if (!user?.token) return;
    try {
      const { data } = await axios.get('http://localhost:5000/api/users/trainers', {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      setTrainers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching trainers:', error);
    }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    if (!user?.token) {
      alert('Please login first');
      return;
    }
    console.log('Attempting to create session:', newSession);
    setSubmitting(true);
    try {
      await axios.post('http://localhost:5000/api/sessions', newSession, {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      alert('Session created successfully!');
      setShowAddForm(false);
      setNewSession({ title: '', description: '', trainer: '', date: '', duration: '', maxParticipants: '' });
      fetchSessions();
    } catch (error) {
      alert('Failed to create session: ' + (error.response?.data?.message || error.message));
    } finally {
      setSubmitting(false);
    }
  };

  const bookSession = async (sessionId) => {
    if (!user?.token) {
      alert('Please login first');
      return;
    }
    try {
      await axios.post(`http://localhost:5000/api/sessions/${sessionId}/book`, {}, {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      alert('Session booked successfully!');
      fetchSessions();
    } catch (error) {
      alert('Booking failed: ' + (error.response?.data?.message || error.message));
    }
  };

  if (authLoading || (loading && sessions.length === 0)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl flex justify-between items-center">
          <span>{error}</span>
          <button onClick={fetchSessions} className="text-sm font-bold underline">Retry</button>
        </div>
      )}
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900">Gym Sessions</h1>
          <p className="text-gray-500 mt-2">Book your next workout or manage class schedules.</p>
        </div>
        {user?.role === 'Admin' && (
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700 transition flex items-center space-x-2 shadow-lg"
          >
            {showAddForm ? <X size={20} /> : <Plus size={20} />}
            <span>{showAddForm ? 'Close Form' : 'Create Session'}</span>
          </button>
        )}
      </div>

      {user?.role === 'Admin' && showAddForm && (
        <form onSubmit={handleCreateSession} className="mb-12 bg-white p-8 rounded-2xl shadow-xl border border-gray-100 max-w-3xl">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">Schedule New Session</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Session Title</label>
                <input
                  type="text"
                  placeholder="e.g. Evening Yoga"
                  value={newSession.title}
                  onChange={(e) => setNewSession({ ...newSession, title: e.target.value })}
                  className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Assigned Trainer</label>
                <select
                  value={newSession.trainer}
                  onChange={(e) => setNewSession({ ...newSession, trainer: e.target.value })}
                  className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                >
                  <option value="">Select a Trainer</option>
                  {trainers.length > 0 ? (
                    trainers.map(t => <option key={t._id} value={t._id}>{t.name}</option>)
                  ) : (
                    <option disabled>No trainers available</option>
                  )}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
                <input
                  type="datetime-local"
                  value={newSession.date}
                  onChange={(e) => setNewSession({ ...newSession, date: e.target.value })}
                  className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
                <input
                  type="number"
                  placeholder="60"
                  value={newSession.duration}
                  onChange={(e) => setNewSession({ ...newSession, duration: e.target.value })}
                  className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Participants</label>
                <input
                  type="number"
                  placeholder="15"
                  value={newSession.maxParticipants}
                  onChange={(e) => setNewSession({ ...newSession, maxParticipants: e.target.value })}
                  className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  placeholder="Session details..."
                  value={newSession.description}
                  onChange={(e) => setNewSession({ ...newSession, description: e.target.value })}
                  className="w-full p-2.5 border border-gray-300 rounded-lg h-20 text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </div>
            </div>
          </div>
          <div className="mt-8 flex space-x-3">
            <button type="submit" className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition shadow-md">
              Publish Session
            </button>
            <button type="button" onClick={() => setShowAddForm(false)} className="px-6 py-3 border border-gray-300 rounded-xl text-gray-600 hover:bg-gray-50 transition">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {sessions.length === 0 ? (
          <div className="col-span-full text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
            <Calendar className="mx-auto text-gray-300 mb-4" size={48} />
            <p className="text-gray-500 text-lg">No sessions scheduled yet.</p>
          </div>
        ) : (
           sessions.map((session) => (
             <div key={session._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group hover:shadow-xl transition-all duration-300">
               <div className="p-6">
                 <div className="flex justify-between items-start mb-4">
                   <h2 className="text-2xl font-bold text-gray-900 group-hover:text-blue-600 transition">{session.title}</h2>
                   <div className="flex items-center space-x-2">
                     {user?.role === 'Trainer' && session.trainer?._id === user?._id && (
                       <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-1 rounded uppercase">Your Session</span>
                     )}
                     <div className="bg-blue-50 text-blue-600 p-2 rounded-lg">
                       <Calendar size={20} />
                     </div>
                   </div>
                 </div>
                 <p className="text-gray-600 mb-6 line-clamp-2">{session.description}</p>
                 
                 <div className="space-y-3 border-t border-gray-50 pt-4">
                   <div className="flex items-center text-sm text-gray-500">
                     <Users className="mr-2 text-gray-400" size={16} />
                     <span className="font-medium text-gray-700 mr-1">Trainer:</span> {session.trainer?.name}
                   </div>
                   <div className="flex items-center text-sm text-gray-500">
                     <Clock className="mr-2 text-gray-400" size={16} />
                     <span className="font-medium text-gray-700 mr-1">Date:</span> {new Date(session.date).toLocaleString()}
                   </div>
                   <div className="flex items-center text-sm text-gray-500">
                     <Clock className="mr-2 text-gray-400" size={16} />
                     <span className="font-medium text-gray-700 mr-1">Duration:</span> {session.duration} mins
                   </div>
                   
                   <div className="w-full bg-gray-100 rounded-full h-2 mt-4">
                     <div 
                       className="bg-blue-500 h-2 rounded-full transition-all duration-500" 
                       style={{ width: `${((session.participants?.length || 0) / session.maxParticipants) * 100}%` }}
                     ></div>
                   </div>
                   <p className="text-xs text-right text-gray-400 mt-1">
                     {session.participants?.length || 0} / {session.maxParticipants} slots filled
                   </p>
                   
                   {user?.role === 'Trainer' && session.trainer?._id === user?._id && (session.participants?.length || 0) > 0 && (
                     <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                       <p className="text-xs font-bold text-gray-500 uppercase mb-2">Enrolled Members:</p>
                       <div className="flex flex-wrap gap-1">
                         <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                           {session.participants?.length || 0} Member(s) Joined
                         </span>
                       </div>
                     </div>
                   )}
                 </div>
  
                 {user?.role === 'Member' && (
                   <button
                     onClick={() => bookSession(session._id)}
                     disabled={(session.participants || []).includes(user?._id) || (session.participants?.length || 0) >= session.maxParticipants}
                     className={`mt-6 w-full py-3 rounded-xl font-bold transition duration-300 shadow-sm ${
                       (session.participants || []).includes(user?._id)
                         ? 'bg-green-50 text-green-600 cursor-not-allowed'
                         : (session.participants?.length || 0) >= session.maxParticipants
                         ? 'bg-red-50 text-red-600 cursor-not-allowed'
                         : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md'
                     }`}
                   >
                     {(session.participants || []).includes(user?._id) 
                       ? 'Already Booked' 
                       : (session.participants?.length || 0) >= session.maxParticipants 
                       ? 'Fully Booked' 
                       : 'Book This Session'}
                   </button>
                 )}
               </div>
             </div>
           ))
         )}
      </div>
    </div>
  );
};

export default Sessions;
