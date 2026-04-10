import { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';

export default function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchStudents();
  }, []);

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [editFormData, setEditFormData] = useState({ age: '', contact: '' });
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [classes, setClasses] = useState([]);
  const [enrollClassId, setEnrollClassId] = useState('');

  const fetchStudents = async () => {
    try {
      const { data } = await api.get('/api/students');
      setStudents(data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch students');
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
    if (user?.token) fetchClasses();
  }, [user]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure? This will also delete the user's login account.")) return;
    try {
      await api.delete(`/api/students/${id}`);
      toast.success("Student removed successfully");
      fetchStudents();
    } catch (error) {
      toast.error("Failed to delete student");
    }
  };

  const handleEditClick = (student) => {
    setSelectedStudent(student);
    setEditFormData({ age: student.age, contact: student.contact });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/api/students/${selectedStudent._id}`, editFormData);
      toast.success("Student updated");
      setSelectedStudent(null);
      fetchStudents();
    } catch (error) {
      toast.error("Update failed");
    }
  };

  const handleEnrollClick = (student) => {
    setSelectedStudent(student);
    setShowEnrollModal(true);
  };

  const handleEnrollSubmit = async (e) => {
    e.preventDefault();
    if (!enrollClassId) return toast.warning('Please select a class');
    try {
      await api.post(`/api/students/${selectedStudent._id}/enroll`, { classId: enrollClassId });
      toast.success("Student enrolled successfully");
      setShowEnrollModal(false);
      setEnrollClassId('');
      fetchStudents();
    } catch (error) {
      toast.error(error.response?.data?.message || "Enrollment failed");
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Student Management</h2>
      </div>

      {loading ? (
        <p>Loading students...</p>
      ) : (
        <>
          <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="p-4 font-semibold text-gray-600">Name</th>
                <th className="p-4 font-semibold text-gray-600">Email</th>
                <th className="p-4 font-semibold text-gray-600">Age</th>
                <th className="p-4 font-semibold text-gray-600">Contact</th>
                <th className="p-4 font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student._id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                  <td className="p-4 text-gray-800 font-medium">{student.user?.name}</td>
                  <td className="p-4 text-gray-600">{student.user?.email}</td>
                  <td className="p-4 text-gray-600">{student.age}</td>
                  <td className="p-4 text-gray-600">{student.contact}</td>
                  <td className="p-4">
                    <button onClick={() => handleEnrollClick(student)} className="text-green-600 hover:text-green-800 mr-3 font-medium">Enroll</button>
                    <button onClick={() => handleEditClick(student)} className="text-indigo-600 hover:text-indigo-800 mr-3 font-medium">Edit</button>
                    <button onClick={() => handleDelete(student._id)} className="text-red-500 hover:text-red-700 font-medium">Delete</button>
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-4 text-center text-gray-500">No students found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      {selectedStudent && !showEnrollModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-md">
            <h3 className="text-xl font-bold mb-4">Edit Student: {selectedStudent.user?.name}</h3>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Age</label>
                <input 
                  type="number" 
                  value={editFormData.age} 
                  onChange={(e) => setEditFormData({...editFormData, age: e.target.value})}
                  className="mt-1 block w-full border rounded-md px-3 py-2" required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Contact</label>
                <input 
                  type="text" 
                  value={editFormData.contact} 
                  onChange={(e) => setEditFormData({...editFormData, contact: e.target.value})}
                  className="mt-1 block w-full border rounded-md px-3 py-2" required
                />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setSelectedStudent(null)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEnrollModal && selectedStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Enroll {selectedStudent.user?.name} in a Class</h3>
            <form onSubmit={handleEnrollSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Select Class</label>
                <select 
                  value={enrollClassId} 
                  onChange={(e) => setEnrollClassId(e.target.value)}
                  className="mt-1 block w-full border rounded-md px-3 py-2" required
                >
                  <option value="">Choose a class...</option>
                  {classes.map(c => (
                    <option key={c._id} value={c._id}>{c.name} ({c.danceType})</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => { setShowEnrollModal(false); setSelectedStudent(null); }} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">Confirm Enrollment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
      )}
    </div>
  );
}
