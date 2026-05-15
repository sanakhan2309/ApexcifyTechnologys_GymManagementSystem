import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Dumbbell, Utensils, Download, Eye, Plus } from 'lucide-react';

const Plans = () => {
  const [plans, setPlans] = useState([]);
  const [members, setMembers] = useState([]);
  const [debugInfo, setDebugInfo] = useState({ status: 'idle', count: 0, error: null });
  const [filterMember, setFilterMember] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newPlan, setNewPlan] = useState({ title: '', content: '', type: 'Workout', category: 'General Fitness', memberId: '' });
  const { user } = useAuth();

  const categories = [
    {
      id: 1,
      title: 'Weight Loss',
      description: 'Focus on high-intensity cardio and calorie deficit meal plans.',
      type: 'Workout & Diet',
      slug: 'Weight Loss',
      icon: <Utensils className="text-orange-500" size={24} />,
      bgColor: 'bg-orange-50'
    },
    {
      id: 2,
      title: 'Muscle Gain',
      description: 'Strength training with focus on progressive overload and protein-rich diet.',
      type: 'Workout',
      slug: 'Muscle Gain',
      icon: <Dumbbell className="text-blue-500" size={24} />,
      bgColor: 'bg-blue-50'
    },
    {
      id: 3,
      title: 'Keto Diet',
      description: 'Low-carb, high-fat nutritional plan for metabolic health and fat loss.',
      type: 'Diet',
      slug: 'Keto Diet',
      icon: <Utensils className="text-green-500" size={24} />,
      bgColor: 'bg-green-50'
    }
  ];

  useEffect(() => {
    if (user) {
      fetchPlans();
      if (user.role === 'Trainer' || user.role === 'Admin') {
        fetchMembers();
      }
    }
  }, [user]);

  const fetchPlans = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/plans', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setPlans(data);
    } catch (error) {
      console.error('Error fetching plans:', error);
    }
  };

  const fetchMembers = async () => {
    setDebugInfo({ status: 'loading', count: 0, error: null });
    try {
      console.log('Fetching members for Trainer:', user.name);
      const { data } = await axios.get('http://localhost:5000/api/users', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      
      const onlyMembers = data.filter(u => u.role === 'Member');
      setMembers(onlyMembers);
      setDebugInfo({ status: 'success', count: onlyMembers.length, error: null });
      console.log('Members found:', onlyMembers.length);
    } catch (error) {
      const errMsg = error.response?.data?.message || error.message;
      setDebugInfo({ status: 'error', count: 0, error: errMsg });
      console.error('FETCH ERROR:', error.response || error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/plans', newPlan, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      alert('Plan created successfully!');
      setNewPlan({ title: '', content: '', type: 'Workout', category: 'General Fitness', memberId: '' });
      setShowAddForm(false);
      fetchPlans();
    } catch (error) {
      alert('Failed to create plan: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDownload = (title) => {
    alert(`Downloading ${title} PDF... (Mock action)`);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900">Workout & Diet Plans</h1>
          <p className="text-gray-500 mt-2">Personalized guides to reach your fitness goals.</p>
          {debugInfo.status === 'error' && (
            <p className="text-red-500 text-xs mt-1 font-bold">Error: {debugInfo.error}</p>
          )}
          {debugInfo.status === 'success' && (
            <p className="text-green-600 text-xs mt-1 font-bold">Status: {debugInfo.count} members loaded successfully.</p>
          )}
        </div>
        {user.role === 'Trainer' && (
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700 transition flex items-center space-x-2"
          >
            <Plus size={20} />
            <span>Create New Plan</span>
          </button>
        )}
      </div>

      {/* Featured Categories */}
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Explore Categories</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {categories.map((cat) => (
          <div 
            key={cat.id} 
            onClick={() => {
              if (user.role === 'Trainer') {
                setNewPlan({ ...newPlan, category: cat.slug, title: `${cat.title} Plan` });
                setShowAddForm(true);
                window.scrollTo({ top: 200, behavior: 'smooth' });
              }
            }}
            className={`${cat.bgColor} p-6 rounded-2xl border border-gray-100 shadow-sm transition-transform hover:scale-105 cursor-pointer group`}
          >
            <div className="mb-4">{cat.icon}</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">{cat.title}</h3>
            <p className="text-gray-600 text-sm mb-4 leading-relaxed">{cat.description}</p>
            <div className="flex items-center justify-between">
              <span className="bg-white/50 px-3 py-1 rounded-lg text-sm font-semibold text-gray-700">{cat.type}</span>
              {user.role === 'Trainer' && (
                <span className="text-blue-600 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                  Apply Template +
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {user.role === 'Trainer' && showAddForm && (
        <form onSubmit={handleSubmit} className="mb-12 bg-white p-8 rounded-2xl shadow-lg border border-gray-100 max-w-2xl animate-in fade-in slide-in-from-top-4 duration-300">
          <h2 className="text-2xl font-semibold mb-6 text-gray-800">Assign New Plan</h2>
          <div className="grid grid-cols-1 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Plan Title</label>
              <input
                type="text"
                placeholder="e.g. 30 Day Shred"
                value={newPlan.title}
                onChange={(e) => setNewPlan({ ...newPlan, title: e.target.value })}
                className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  value={newPlan.type}
                  onChange={(e) => setNewPlan({ ...newPlan, type: e.target.value })}
                  className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="Workout">Workout Plan</option>
                  <option value="Diet">Diet Plan</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={newPlan.category}
                  onChange={(e) => setNewPlan({ ...newPlan, category: e.target.value })}
                  className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="General Fitness">General Fitness</option>
                  <option value="Weight Loss">Weight Loss</option>
                  <option value="Muscle Gain">Muscle Gain</option>
                  <option value="Keto Diet">Keto Diet</option>
                </select>
              </div>
              <div className="col-span-2">
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium text-gray-700">Select Member</label>
                  <button 
                    type="button" 
                    onClick={fetchMembers}
                    className="text-[10px] text-blue-600 font-bold hover:underline"
                  >
                    Refresh List ({members.length} found)
                  </button>
                </div>
                <select
                  value={newPlan.memberId}
                  onChange={(e) => setNewPlan({ ...newPlan, memberId: e.target.value })}
                  className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                >
                  <option value="">{members.length === 0 ? 'No members available' : 'Choose a member'}</option>
                  {members.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Instructions / Details</label>
              <textarea
                placeholder="Describe exercises, reps, or dietary requirements..."
                value={newPlan.content}
                onChange={(e) => setNewPlan({ ...newPlan, content: e.target.value })}
                className="w-full p-2.5 border border-gray-300 rounded-lg h-32 text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>
            <div className="flex space-x-3">
              <button type="submit" className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition">
                Create & Assign Plan
              </button>
              <button type="button" onClick={() => setShowAddForm(false)} className="px-6 py-3 border border-gray-300 rounded-xl text-gray-600 hover:bg-gray-50 transition">
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {user.role === 'Member' ? 'My Assigned Plans' : 'Active Member Plans'}
        </h2>
        {user.role === 'Trainer' && (
          <div className="flex items-center space-x-3">
            <label className="text-sm font-medium text-gray-500">Filter by Member:</label>
            <select
              value={filterMember}
              onChange={(e) => setFilterMember(e.target.value)}
              className="p-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Members</option>
              {members.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
            </select>
          </div>
        )}
      </div>
      
      {plans.filter(p => !filterMember || p.member?._id === filterMember).length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {plans.filter(p => !filterMember || p.member?._id === filterMember).map((plan) => (
            <div key={plan._id} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group">
              <div className={`absolute top-0 right-0 w-2 h-full ${plan.type === 'Workout' ? 'bg-orange-500' : 'bg-green-500'}`}></div>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="flex space-x-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      plan.type === 'Workout' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'
                    }`}>
                      {plan.type}
                    </span>
                    {plan.category && (
                      <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-100 text-blue-700">
                        {plan.category}
                      </span>
                    )}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mt-3">{plan.title}</h3>
                </div>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => handleDownload(plan.title)}
                    className="p-2 bg-gray-50 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition"
                    title="Download PDF"
                  >
                    <Download size={20} />
                  </button>
                  <button 
                    className="p-2 bg-gray-50 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition"
                    title="View Full Details"
                  >
                    <Eye size={20} />
                  </button>
                </div>
              </div>
              <p className="text-gray-700 whitespace-pre-wrap mb-8 leading-relaxed line-clamp-4">{plan.content}</p>
              <div className="flex items-center justify-between text-sm text-gray-500 pt-6 border-t border-gray-50">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                    {plan.trainer?.name?.charAt(0)}
                  </div>
                  <p>Coach <span className="font-bold text-gray-800">{plan.trainer?.name}</span></p>
                </div>
                <p>{new Date(plan.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white p-16 rounded-2xl border border-dashed border-gray-300 text-center">
          <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
            <Utensils size={32} />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">No plans found</h3>
          <p className="text-gray-500">
            {user.role === 'Member' 
              ? "Your trainer hasn't assigned any plans to you yet." 
              : "You haven't created any plans yet. Click the button above to start."}
          </p>
        </div>
      )}
    </div>
  );
};

export default Plans;
