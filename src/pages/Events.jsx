import { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: '', date: '', location: '', description: '' });
  const { user } = useContext(AuthContext);

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [editFormData, setEditFormData] = useState({ title: '', date: '', location: '', description: '' });

  const fetchEvents = async () => {
    try {
      const { data } = await api.get('/api/events');
      setEvents(data);
    } catch (error) {
      toast.error('Failed to fetch events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.token) fetchEvents();
  }, [user]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      await api.delete(`/api/events/${id}`);
      toast.success("Event removed successfully");
      fetchEvents();
    } catch (error) {
      toast.error("Failed to delete event");
    }
  };

  const handleEditClick = (evt) => {
    setSelectedEvent(evt);
    setEditFormData({ 
      title: evt.title, 
      date: new Date(evt.date).toISOString().split('T')[0], 
      location: evt.location, 
      description: evt.description 
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/api/events/${selectedEvent._id}`, editFormData);
      toast.success("Event updated");
      setSelectedEvent(null);
      fetchEvents();
    } catch (error) {
      toast.error("Update failed");
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/events', formData);
      toast.success('Event created successfully');
      setShowForm(false);
      const { data } = await api.get('/api/events');
      setEvents(data);
    } catch (err) {
      toast.error('Failed to create event');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Events & Competitions</h2>
        {user?.role === 'admin' && (
          <button onClick={() => setShowForm(!showForm)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition">
            {showForm ? 'Cancel' : '+ Create Event'}
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="mb-8 bg-gray-50 p-6 rounded-lg border border-gray-200">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <input placeholder="Event Title" required onChange={(e)=>setFormData({...formData, title: e.target.value})} className="p-2 border rounded" />
            <input type="date" required onChange={(e)=>setFormData({...formData, date: e.target.value})} className="p-2 border rounded" />
            <input placeholder="Location" required onChange={(e)=>setFormData({...formData, location: e.target.value})} className="p-2 border rounded" />
            <input placeholder="Description" required onChange={(e)=>setFormData({...formData, description: e.target.value})} className="p-2 border rounded" />
          </div>
          <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded font-bold hover:bg-green-700">Save Event</button>
        </form>
      )}

      {loading ? (
        <p>Loading events...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="p-4 font-semibold text-gray-600">Event Title</th>
                <th className="p-4 font-semibold text-gray-600">Date</th>
                <th className="p-4 font-semibold text-gray-600">Location</th>
                <th className="p-4 font-semibold text-gray-600">Participants</th>
                <th className="p-4 font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((evt) => (
                <tr key={evt._id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                  <td className="p-4 text-gray-800 font-medium">{evt.title}</td>
                  <td className="p-4 text-gray-600">{new Date(evt.date).toLocaleDateString()}</td>
                  <td className="p-4 text-gray-600">{evt.location}</td>
                  <td className="p-4 text-gray-600">{evt.participants?.length || 0} enrolled</td>
                  <td className="p-4">
                    {user?.role === 'admin' && (
                      <>
                        <button onClick={() => handleEditClick(evt)} className="text-indigo-600 hover:text-indigo-800 mr-3 font-medium">Edit</button>
                        <button onClick={() => handleDelete(evt._id)} className="text-red-500 hover:text-red-700 font-medium">Delete</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {events.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-4 text-center text-gray-500">No events found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      {selectedEvent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Edit Event</h3>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Title</label>
                <input 
                  type="text" 
                  value={editFormData.title} 
                  onChange={(e) => setEditFormData({...editFormData, title: e.target.value})}
                  className="mt-1 block w-full border rounded-md px-3 py-2" required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Date</label>
                <input 
                  type="date" 
                  value={editFormData.date} 
                  onChange={(e) => setEditFormData({...editFormData, date: e.target.value})}
                  className="mt-1 block w-full border rounded-md px-3 py-2" required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Location</label>
                <input 
                  type="text" 
                  value={editFormData.location} 
                  onChange={(e) => setEditFormData({...editFormData, location: e.target.value})}
                  className="mt-1 block w-full border rounded-md px-3 py-2" required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea 
                  value={editFormData.description} 
                  onChange={(e) => setEditFormData({...editFormData, description: e.target.value})}
                  className="mt-1 block w-full border rounded-md px-3 py-2" required
                />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setSelectedEvent(null)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
