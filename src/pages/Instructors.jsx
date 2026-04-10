import { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';

export default function Instructors() {
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchInstructors();
  }, []);

  const [selectedInstructor, setSelectedInstructor] = useState(null);
  const [editFormData, setEditFormData] = useState({ specialty: '', contact: '' });

  const fetchInstructors = async () => {
    try {
      const { data } = await api.get('/api/instructors');
      setInstructors(data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch instructors');
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure? This will also delete the user's login account.")) return;
    try {
      await api.delete(`/api/instructors/${id}`);
      toast.success("Instructor removed successfully");
      fetchInstructors();
    } catch (error) {
      toast.error("Failed to delete instructor");
    }
  };

  const handleEditClick = (inst) => {
    setSelectedInstructor(inst);
    setEditFormData({ specialty: inst.specialty.join(', '), contact: inst.contact });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const dataToSave = { 
        ...editFormData, 
        specialty: editFormData.specialty.split(',').map(s => s.trim()) 
      };
      await api.put(`/api/instructors/${selectedInstructor._id}`, dataToSave);
      toast.success("Instructor updated");
      setSelectedInstructor(null);
      fetchInstructors();
    } catch (error) {
      toast.error("Update failed");
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Instructor Management</h2>
      </div>

      {loading ? (
        <p>Loading instructors...</p>
      ) : (
        <>
          <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="p-4 font-semibold text-gray-600">Name</th>
                <th className="p-4 font-semibold text-gray-600">Email</th>
                <th className="p-4 font-semibold text-gray-600">Specialty</th>
                <th className="p-4 font-semibold text-gray-600">Contact</th>
                <th className="p-4 font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {instructors.map((inst) => (
                <tr key={inst._id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                  <td className="p-4 text-gray-800 font-medium">{inst.user?.name}</td>
                  <td className="p-4 text-gray-600">{inst.user?.email}</td>
                  <td className="p-4 text-gray-600">{inst.specialty.join(', ')}</td>
                  <td className="p-4 text-gray-600">{inst.contact}</td>
                  <td className="p-4">
                    <button onClick={() => handleEditClick(inst)} className="text-indigo-600 hover:text-indigo-800 mr-3 font-medium">Edit</button>
                    <button onClick={() => handleDelete(inst._id)} className="text-red-500 hover:text-red-700 font-medium">Delete</button>
                  </td>
                </tr>
              ))}
              {instructors.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-4 text-center text-gray-500">No instructors found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      {selectedInstructor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Edit Instructor: {selectedInstructor.user?.name}</h3>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Specialty (comma separated)</label>
                <input 
                  type="text" 
                  value={editFormData.specialty} 
                  onChange={(e) => setEditFormData({...editFormData, specialty: e.target.value})}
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
                <button type="button" onClick={() => setSelectedInstructor(null)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">Save Changes</button>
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
