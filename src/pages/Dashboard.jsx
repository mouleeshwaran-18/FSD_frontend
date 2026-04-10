import { useEffect, useState, useContext } from 'react';
import api from '../services/api';
import { Users, BookOpen, UserCheck, TrendingUp, CalendarDays, CreditCard, CalendarCheck } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';

export default function Dashboard() {
  const [stats, setStats] = useState({ students: 0, instructors: 0, classes: 0 });
  const [pending, setPending] = useState([]);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/api/dashboard/stats');
        setStats(data);

        if (user?.role === 'admin') {
          const res = await api.get('/api/admin/pending-instructors');
          setPending(res.data);
        }
      } catch (error) {
        toast.error('Failed to load dashboard data');
      }
    };
    if (user?.token) fetchStats();
  }, [user]);

  const handleApproval = async (id, action) => {
    try {
      if (action === 'approve') {
        await api.put(`/api/admin/approve-instructor/${id}`, {});
        toast.success("Instructor Approved!");
      } else {
        await api.delete(`/api/admin/reject-instructor/${id}`);
        toast.info("Instructor Rejected!");
      }
      setPending(pending.filter(p => p._id !== id));
      // Refresh stats to update instructor count
      const { data } = await api.get('/api/dashboard/stats');
      setStats(data);
    } catch (error) { 
      console.error(error);
      toast.error(error.response?.data?.message || "Action failed"); 
    }
  };

  const getStatCards = () => {
    if (user?.role === 'admin') {
      return [
        { title: 'Total Students', value: stats.students, icon: <Users size={32} className="text-blue-500" />, bg: 'bg-blue-100' },
        { title: 'Instructors', value: stats.instructors, icon: <UserCheck size={32} className="text-green-500" />, bg: 'bg-green-100' },
        { title: 'Active Classes', value: stats.classes, icon: <BookOpen size={32} className="text-purple-500" />, bg: 'bg-purple-100' },
        { title: 'Revenue (Monthly)', value: '$12,450', icon: <TrendingUp size={32} className="text-orange-500" />, bg: 'bg-orange-100' },
      ];
    } else if (user?.role === 'instructor') {
      return [
        { title: 'My Classes', value: stats.classes, icon: <BookOpen size={32} className="text-blue-500" />, bg: 'bg-blue-100' },
        { title: 'Total Students', value: stats.students, icon: <Users size={32} className="text-green-500" />, bg: 'bg-green-100' },
        { title: 'Upcoming Events', value: '3', icon: <CalendarDays size={32} className="text-purple-500" />, bg: 'bg-purple-100' },
      ];
    } else {
      // Student
      return [
        { title: 'Enrolled Classes', value: stats.classes, icon: <BookOpen size={32} className="text-blue-500" />, bg: 'bg-blue-100' },
        { title: 'Pending Fees', value: stats.pendingFees, icon: <CreditCard size={32} className="text-red-500" />, bg: 'bg-red-100' },
        { title: 'Attendance Logged', value: stats.attendanceRecords, icon: <CalendarCheck size={32} className="text-green-500" />, bg: 'bg-green-100' },
      ];
    }
  };

  const statCards = getStatCards();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition">
            <div>
              <p className="text-sm font-medium text-gray-500">{card.title}</p>
              <h3 className="text-3xl font-bold text-gray-800 mt-1">{card.value}</h3>
            </div>
            <div className={`p-4 rounded-full ${card.bg} flex-shrink-0`}>
              {card.icon}
            </div>
          </div>
        ))}
      </div>

      {user?.role === 'admin' && pending.length > 0 && (
        <div className="bg-red-50 border border-red-200 p-6 rounded-2xl shadow-sm mt-8">
          <h3 className="text-xl font-bold text-red-800 mb-4">Pending Instructor Approvals</h3>
          <ul className="space-y-4">
            {pending.map(p => (
              <li key={p._id} className="flex justify-between items-center bg-white p-4 rounded shadow-sm">
                <div>
                  <p className="font-bold text-gray-800">{p.name}</p>
                  <p className="text-sm text-gray-500">{p.email}</p>
                </div>
                <div className="space-x-3">
                  <button onClick={() => handleApproval(p._id, 'approve')} className="bg-green-500 text-white px-4 py-2 rounded font-medium hover:bg-green-600">Approve</button>
                  <button onClick={() => handleApproval(p._id, 'reject')} className="bg-red-500 text-white px-4 py-2 rounded font-medium hover:bg-red-600">Reject</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mt-8">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Recent Activity</h3>
        <p className="text-gray-500">Dashboard functionality will go here, such as recent enrollments or upcoming classes.</p>
      </div>
    </div>
  );
}
