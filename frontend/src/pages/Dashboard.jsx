import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Users, Calendar, Award, CheckCircle } from 'lucide-react';

const Dashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [mySessions, setMySessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    
    if (user?.role === 'Admin') {
      fetchStats();
    } else if (user?.role === 'Member' || user?.role === 'Trainer') {
      fetchMySessions();
    }
  }, [user?.role, authLoading]);

  const fetchStats = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/users/stats', {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMySessions = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/sessions', {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      if (user?.role === 'Trainer') {
        setMySessions(data.filter(s => s.trainer?._id === user?._id));
      } else {
        setMySessions(data.filter(s => s.participants?.includes(user?._id)));
      }
    } catch (error) {
      console.error('Error fetching my sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async () => {
    try {
      const { data } = await axios.post('http://localhost:5000/api/payments/create-checkout-session', {}, {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      window.location.href = data.url;
    } catch (error) {
      alert('Payment failed: ' + (error.response?.data?.message || error.message));
    }
  };

  const navigateTo = (path) => {
    navigate(path);
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Please login to view dashboard.</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <header className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900">Welcome back, {user?.name}!</h1>
          <p className="text-gray-500 mt-2">Here's what's happening at the gym today.</p>
        </div>
        <div className="flex items-center space-x-4">
          <span className={`px-4 py-1.5 rounded-full text-sm font-bold tracking-wide uppercase ${
            user?.role === 'Admin' ? 'bg-red-100 text-red-700' :
            user?.role === 'Trainer' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
          }`}>
            {user?.role}
          </span>
        </div>
      </header>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {user?.role !== 'Trainer' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                <Users size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">Subscription</p>
                <p className={`text-xl font-bold ${user?.subscription?.status === 'active' ? 'text-green-600' : 'text-red-600'}`}>
                  {user?.subscription?.status === 'active' ? 'Active' : 'Inactive'}
                </p>
              </div>
            </div>
          </div>
        )}

        {user?.role === 'Trainer' && (
          <>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-green-50 rounded-xl text-green-600">
                  <Calendar size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Assigned Classes</p>
                  <p className="text-xl font-bold text-gray-900">{mySessions.length}</p>
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                  <Users size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Total Students</p>
                  <p className="text-xl font-bold text-gray-900">
                    {mySessions.reduce((acc, s) => acc + (s.participants?.length || 0), 0)}
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
        
        {user?.role === 'Admin' && stats && (
          <>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-purple-50 rounded-xl text-purple-600">
                  <CheckCircle size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Active Members</p>
                  <p className="text-xl font-bold text-gray-900">{stats.activeMembers} / {stats.totalMembers}</p>
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-orange-50 rounded-xl text-orange-600">
                  <Award size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Total Trainers</p>
                  <p className="text-xl font-bold text-gray-900">{stats.totalTrainers}</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {(user?.role === 'Member' || user?.role === 'Trainer') && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
              <Calendar className="mr-2 text-blue-600" size={24} />
              {user?.role === 'Trainer' ? 'My Teaching Schedule' : 'My Workout Schedule'}
            </h2>
            {mySessions.length > 0 ? (
              <div className="space-y-4">
                {mySessions.map(session => (
                  <div key={session._id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center hover:shadow-md transition">
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg">{session.title}</h3>
                      <p className="text-gray-500 text-sm">
                        {new Date(session.date).toLocaleDateString()} at {new Date(session.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      {user?.role === 'Trainer' && (
                        <p className="text-xs text-blue-600 font-medium mt-1">
                          {session.participants?.length || 0} students enrolled
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg">
                        {session.duration} min
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white p-10 rounded-2xl shadow-sm border border-dashed border-gray-300 text-center">
                <p className="text-gray-500 mb-4">
                  {user?.role === 'Trainer' ? "You don't have any classes assigned yet." : "You haven't booked any sessions yet."}
                </p>
                <button 
                  onClick={() => navigateTo('/sessions')}
                  className="text-blue-600 font-bold hover:underline"
                >
                  {user?.role === 'Trainer' ? 'View all sessions →' : 'Browse sessions →'}
                </button>
              </div>
            )}
          </div>

          <div className="space-y-6">
            {user?.role === 'Member' && (
              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-3xl text-white shadow-xl h-fit">
                <h3 className="text-xl font-bold mb-4">Membership Plan</h3>
                <p className="text-blue-100 mb-8 leading-relaxed">Get unlimited access to all gym facilities and workout sessions.</p>
                <div className="text-3xl font-bold mb-8">$50<span className="text-lg font-normal text-blue-200">/month</span></div>
                {user?.subscription?.status === 'active' ? (
                  <div className="flex items-center space-x-2 bg-white/20 p-3 rounded-xl">
                    <CheckCircle size={20} />
                    <span className="font-semibold">Subscription Active</span>
                  </div>
                ) : (
                  <button
                    onClick={handleSubscribe}
                    className="w-full bg-white text-blue-600 font-bold py-3 rounded-xl hover:bg-blue-50 transition shadow-lg"
                  >
                    Upgrade Now
                  </button>
                )}
              </div>
            )}

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center">
                <Award className="mr-2 text-orange-500" size={20} />
                Gym Updates
              </h3>
              <div className="space-y-4">
                <div className="border-l-4 border-blue-500 pl-4 py-1">
                  <p className="text-sm font-bold text-gray-900">New Equipment Arrived!</p>
                  <p className="text-xs text-gray-500">Check out the new cardio zone in the basement.</p>
                </div>
                <div className="border-l-4 border-green-500 pl-4 py-1">
                  <p className="text-sm font-bold text-gray-900">Weekend Special Class</p>
                  <p className="text-xs text-gray-500">Zumba workshop this Sunday at 10 AM.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {user?.role === 'Admin' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Quick Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button 
                onClick={() => navigateTo('/admin/users')}
                className="p-4 bg-gray-50 rounded-xl text-left hover:bg-gray-100 transition group border border-transparent hover:border-blue-200"
              >
                <p className="font-bold text-gray-900 group-hover:text-blue-600 transition">Manage Users</p>
                <p className="text-sm text-gray-500">View and update gym members</p>
              </button>
              <button 
                onClick={() => navigateTo('/sessions')}
                className="p-4 bg-gray-50 rounded-xl text-left hover:bg-gray-100 transition group border border-transparent hover:border-blue-200"
              >
                <p className="font-bold text-gray-900 group-hover:text-blue-600 transition">Schedule Session</p>
                <p className="text-sm text-gray-500">Create new workout classes</p>
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-fit">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center">
              <Award className="mr-2 text-orange-500" size={20} />
              Gym Updates
            </h3>
            <div className="space-y-4">
              <div className="border-l-4 border-blue-500 pl-4 py-1">
                <p className="text-sm font-bold text-gray-900">System Maintenance</p>
                <p className="text-xs text-gray-500">Database backup scheduled for tonight at 2 AM.</p>
              </div>
              <div className="border-l-4 border-purple-500 pl-4 py-1">
                <p className="text-sm font-bold text-gray-900">New Trainer Onboarded</p>
                <p className="text-xs text-gray-500">Welcome Mike to the strength training team.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
