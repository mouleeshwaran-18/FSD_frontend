import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Navbar */}
      <header className="bg-slate-900 text-white px-8 py-4 flex justify-between items-center shadow-lg">
        <div className="text-2xl font-bold tracking-wider">
          <span className="text-indigo-400">DANCE</span> ACADEMY
        </div>
        <nav className="space-x-6">
          <Link to="/login" className="text-gray-300 hover:text-white font-medium transition">Log In</Link>
          <Link to="/register" className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-lg font-medium transition">Sign Up</Link>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4">
        <h1 className="text-6xl font-extrabold text-slate-900 mb-6 drop-shadow-sm">
          Master Your <span className="text-indigo-600">Moves</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mb-10 leading-relaxed">
          Welcome to the ultimate Dance Academy Management System. 
          Students can track attendance, pay fees, and explore events. 
          Instructors can manage classes and elevate their teaching experience.
        </p>
        <div className="space-x-4">
          <Link to="/register" className="bg-indigo-600 hover:bg-indigo-700 shadow-md text-white px-8 py-4 rounded-full text-lg font-bold transition transform hover:scale-105">
            Get Started Today
          </Link>
          <Link to="/login" className="bg-white hover:bg-gray-100 text-slate-900 border border-gray-200 shadow-sm px-8 py-4 rounded-full text-lg font-bold transition">
            Access Dashboard
          </Link>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="bg-slate-900 text-slate-500 text-center py-6">
        &copy; {new Date().getFullYear()} Dance Academy Management. All rights reserved.
      </footer>
    </div>
  );
}
