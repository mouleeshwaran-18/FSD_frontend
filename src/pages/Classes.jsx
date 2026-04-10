import { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';

export default function Classes() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', danceType: '', timings: '', room: '', instructorId: '' });
  const [instructors, setInstructors] = useState([]);
  const { user } = useContext(AuthContext);

  const [selectedClass, setSelectedClass] = useState(null);
  const [editFormData, setEditFormData] = useState({ name: '', danceType: '', timings: '', room: '' });

  const fetchClasses = async () => {
    try {
      const { data } = await api.get('/api/classes');
      setClasses(data);
    } catch (error) {
      toast.error('Failed to fetch classes');
    } finally {
      setLoading(false);
    }
  };

  const fetchInstructors = async () => {
    try {
      const { data } = await api.get('/api/instructors');
      setInstructors(data);
    } catch (error) {
      toast.error('Failed to fetch instructors');
    }
  };

  useEffect(() => {
    if (user?.token) {
      fetchClasses();
      if (user.role === 'admin') fetchInstructors();
    }
  }, [user]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this class?")) return;
    try {
      await api.delete(`/api/classes/${id}`);
      toast.success("Class removed");
      fetchClasses();
    } catch (error) {
      toast.error("Failed to delete class");
    }
  };

  const handleEditClick = (cls) => {
    setSelectedClass(cls);
    setEditFormData({ name: cls.name, danceType: cls.danceType, timings: cls.timings, room: cls.room });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/api/classes/${selectedClass._id}`, editFormData);
      toast.success("Class updated");
      setSelectedClass(null);
      fetchClasses();
    } catch (error) {
      toast.error("Update failed");
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      // If admin and hasn't provided an ID, ensure we don't send ""
      const payload = { ...formData };
      if (user?.role === 'instructor' && !payload.instructorId) {
        payload.instructorId = user._id;
      }

      await api.post('/api/classes', payload);
      toast.success('Class added successfully');
      setShowForm(false);
      setFormData({ name: '', danceType: '', timings: '', room: '', instructorId: '' });
      fetchClasses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add class');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Classes Schedule</h2>
        {(user?.role === 'admin' || user?.role === 'instructor') && (
          <button onClick={() => setShowForm(!showForm)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition">
            {showForm ? 'Cancel' : '+ Add Class'}
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="mb-8 bg-gray-50 p-6 rounded-lg border border-gray-200">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <input placeholder="Class Name" value={formData.name} required onChange={(e)=>setFormData({...formData, name: e.target.value})} className="p-2 border rounded" />
            <input placeholder="Dance Type" value={formData.danceType} required onChange={(e)=>setFormData({...formData, danceType: e.target.value})} className="p-2 border rounded" />
            
            {user?.role === 'admin' ? (
              <select 
                required 
                value={formData.instructorId}
                onChange={(e)=>setFormData({...formData, instructorId: e.target.value})}
                className="p-2 border rounded"
              >
                <option value="">Select Instructor</option>
                {instructors.map(inst => (
                  <option key={inst._id} value={inst._id}>{inst.user?.name}</option>
                ))}
              </select>
            ) : (
              <input 
                placeholder="Your ID (Auto-filled)" 
                value={user?._id}
                disabled
                className="p-2 border rounded bg-gray-100" 
              />
            )}

            <input placeholder="Timings" value={formData.timings} required onChange={(e)=>setFormData({...formData, timings: e.target.value})} className="p-2 border rounded" />
            <input placeholder="Room" value={formData.room} required onChange={(e)=>setFormData({...formData, room: e.target.value})} className="p-2 border rounded" />
          </div>
          <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded font-bold hover:bg-indigo-700">Save Class</button>
        </form>
      )}

      {loading ? (
        <p>Loading classes...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="p-4 font-semibold text-gray-600">Class Name</th>
                <th className="p-4 font-semibold text-gray-600">Dance Type</th>
                <th className="p-4 font-semibold text-gray-600">Instructor</th>
                <th className="p-4 font-semibold text-gray-600">Timings</th>
                <th className="p-4 font-semibold text-gray-600">Room</th>
                <th className="p-4 font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {classes.map((cls) => (
                <tr key={cls._id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                  <td className="p-4 text-gray-800 font-medium">{cls.name}</td>
                  <td className="p-4 text-gray-600">{cls.danceType}</td>
                  <td className="p-4 text-gray-600">{cls.instructor?.name}</td>
                  <td className="p-4 text-gray-600">{cls.timings}</td>
                  <td className="p-4 text-gray-600">{cls.room}</td>
                  <td className="p-4">
                    {(user?.role === 'admin' || user?.role === 'instructor') && (
                      <>
                        <button onClick={() => handleEditClick(cls)} className="text-indigo-600 hover:text-indigo-800 mr-3 font-medium">Edit</button>
                        <button onClick={() => handleDelete(cls._id)} className="text-red-500 hover:text-red-700 font-medium">Delete</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {classes.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-4 text-center text-gray-500">No classes found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      {selectedClass && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Edit Class: {selectedClass.name}</h3>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Class Name</label>
                <input 
                  type="text" 
                  value={editFormData.name} 
                  onChange={(e) => setEditFormData({...editFormData, name: e.target.value})}
                  className="mt-1 block w-full border rounded-md px-3 py-2" required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Dance Type</label>
                <input 
                  type="text" 
                  value={editFormData.danceType} 
                  onChange={(e) => setEditFormData({...editFormData, danceType: e.target.value})}
                  className="mt-1 block w-full border rounded-md px-3 py-2" required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Timings</label>
                <input 
                  type="text" 
                  value={editFormData.timings} 
                  onChange={(e) => setEditFormData({...editFormData, timings: e.target.value})}
                  className="mt-1 block w-full border rounded-md px-3 py-2" required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Room</label>
                <input 
                  type="text" 
                  value={editFormData.room} 
                  onChange={(e) => setEditFormData({...editFormData, room: e.target.value})}
                  className="mt-1 block w-full border rounded-md px-3 py-2" required
                />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setSelectedClass(null)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
