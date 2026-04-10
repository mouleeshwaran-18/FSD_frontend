import { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';

export default function Attendance() {
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ classId: '', date: '', presentStudents: [] });
  const [classes, setClasses] = useState([]);
  const [enrolledStudents, setEnrolledStudents] = useState([]);
  const { user } = useContext(AuthContext);

  const fetchAttendance = async () => {
    try {
      const { data } = await api.get('/api/attendance');
      setAttendanceRecords(data);
    } catch (error) {
      toast.error('Failed to fetch attendance');
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      const { data } = await api.get('/api/classes');
      setClasses(data);
    } catch (error) {
      toast.error('Failed to fetch classes');
    }
  };

  useEffect(() => {
    if (user?.token) {
      fetchAttendance();
      fetchClasses();
    }
  }, [user]);

  const handleClassChange = (classId) => {
    const selected = classes.find(c => c._id === classId);
    setFormData({ ...formData, classId, presentStudents: [] });
    setEnrolledStudents(selected?.students || []);
  };

  const toggleStudent = (studentId) => {
    const current = formData.presentStudents;
    if (current.includes(studentId)) {
      setFormData({ ...formData, presentStudents: current.filter(id => id !== studentId) });
    } else {
      setFormData({ ...formData, presentStudents: [...current, studentId] });
    }
  };

  const selectAll = () => {
    setFormData({ ...formData, presentStudents: enrolledStudents.map(s => s._id) });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (formData.presentStudents.length === 0) {
      return toast.warning('Please select at least one student');
    }
    try {
      await api.post('/api/attendance', formData);
      toast.success('Attendance marked successfully');
      setShowForm(false);
      fetchAttendance();
    } catch (err) {
      toast.error('Failed to mark attendance');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this record?")) return;
    try {
      await api.delete(`/api/attendance/${id}`);
      toast.success("Record deleted");
      fetchAttendance();
    } catch (error) {
      toast.error("Failed to delete record");
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Attendance Tracking</h2>
        {(user?.role === 'admin' || user?.role === 'instructor') && (
          <button onClick={() => setShowForm(!showForm)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition">
            {showForm ? 'Cancel' : '+ Mark Attendance'}
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="mb-8 bg-gray-50 p-6 rounded-lg border border-gray-200">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <select 
              required 
              value={formData.classId}
              onChange={(e) => handleClassChange(e.target.value)} 
              className="p-2 border rounded"
            >
              <option value="">Select Class</option>
              {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <input type="date" required value={formData.date} onChange={(e)=>setFormData({...formData, date: e.target.value})} className="p-2 border rounded" />
          </div>

          {enrolledStudents.length > 0 && (
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-semibold text-gray-700">Enrolled Students:</h4>
                <button type="button" onClick={selectAll} className="text-sm text-indigo-600 hover:underline">Select All</button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {enrolledStudents.map(student => (
                  <label key={student._id} className="flex items-center p-2 bg-white border rounded hover:border-indigo-300 cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="mr-2"
                      checked={formData.presentStudents.includes(student._id)}
                      onChange={() => toggleStudent(student._id)}
                    />
                    <span className="text-sm text-gray-700">{student.user?.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2 text-gray-600">Cancel</button>
            <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded font-bold hover:bg-indigo-700">Submit Attendance</button>
          </div>
        </form>
      )}

      {loading ? (
        <p>Loading attendance...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="p-4 font-semibold text-gray-600">Class Name</th>
                <th className="p-4 font-semibold text-gray-600">Date</th>
                <th className="p-4 font-semibold text-gray-600">Present Count</th>
                <th className="p-4 font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {attendanceRecords.map((record) => (
                <tr key={record._id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                  <td className="p-4 text-gray-800 font-medium">{record.classRef?.name || record.classRef}</td>
                  <td className="p-4 text-gray-600">{new Date(record.date).toLocaleDateString()}</td>
                  <td className="p-4 text-gray-600">{record.presentStudents?.length || 0} Students</td>
                  <td className="p-4">
                    <button onClick={() => handleDelete(record._id)} className="text-red-500 hover:text-red-700 font-medium">Delete</button>
                  </td>
                </tr>
              ))}
              {attendanceRecords.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-4 text-center text-gray-500">No attendance records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
