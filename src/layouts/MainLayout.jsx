import { useContext } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, Users, BookOpen, CreditCard, CalendarCheck, CalendarDays, LogOut } from 'lucide-react';

export default function MainLayout() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  let menuItems = [
    { title: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} />, roles: ['admin', 'instructor', 'student'] },
    { title: 'Students', path: '/dashboard/students', icon: <Users size={20} />, roles: ['admin'] },
    { title: 'Instructors', path: '/dashboard/instructors', icon: <Users size={20} />, roles: ['admin'] },
    { title: 'Classes', path: '/dashboard/classes', icon: <BookOpen size={20} />, roles: ['admin', 'instructor', 'student'] },
    { title: 'Fees', path: '/dashboard/fees', icon: <CreditCard size={20} />, roles: ['admin', 'student'] },
    { title: 'Attendance', path: '/dashboard/attendance', icon: <CalendarCheck size={20} />, roles: ['admin', 'instructor', 'student'] },
    { title: 'Events', path: '/dashboard/events', icon: <CalendarDays size={20} />, roles: ['admin', 'student', 'instructor'] },
  ];

  menuItems = menuItems.filter(item => item.roles.includes(user?.role || 'student'));

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-6 text-xl font-bold border-b border-slate-700 tracking-wider">
          <span className="text-indigo-400">DANCE</span> ACADEMY
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2">
          {menuItems.map((item) => (
            <Link 
              key={item.title} 
              to={item.path} 
              className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-slate-800 transition text-gray-300 hover:text-white"
            >
              {item.icon}
              <span className="font-medium">{item.title}</span>
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-700">
          <button 
            onClick={handleLogout}
            className="flex items-center space-x-3 w-full px-4 py-3 rounded-lg hover:bg-red-600 transition text-gray-300 hover:text-white"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="bg-white shadow-sm px-8 py-4 flex justify-between items-center z-10 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-800">Welcome, {user?.name}</h1>
          <div className="flex items-center space-x-4">
            <div className="h-10 w-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <div className="flex-1 overflow-y-auto p-8 bg-gray-50">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
