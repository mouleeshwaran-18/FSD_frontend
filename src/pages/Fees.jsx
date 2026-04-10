import { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';

export default function Fees() {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ studentId: '', amount: '', dueDate: '' });
  const [students, setStudents] = useState([]);
  const [selectedFee, setSelectedFee] = useState(null);
  const [editFormData, setEditFormData] = useState({ amount: '', dueDate: '', status: '' });
  const { user } = useContext(AuthContext);

  const fetchFees = async () => {
    try {
      const { data } = await api.get('/api/fees');
      setFees(data);
    } catch (error) {
      toast.error('Failed to fetch fees');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const { data } = await api.get('/api/students');
      setStudents(data);
    } catch (error) {
      toast.error('Failed to fetch students');
    }
  };

  useEffect(() => {
    if (user?.token) {
      fetchFees();
      if (user.role === 'admin') fetchStudents();
    }
  }, [user]);

  const markAsPaid = async (id) => {
    try {
      await api.put(`/api/fees/${id}`, { status: 'paid', paymentDate: new Date() });
      toast.success("Payment recorded");
      fetchFees();
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this record?")) return;
    try {
      await api.delete(`/api/fees/${id}`);
      toast.success("Record removed");
      fetchFees();
    } catch (error) {
      toast.error("Delete failed");
    }
  };

  const handleEditClick = (fee) => {
    setSelectedFee(fee);
    setEditFormData({ 
      amount: fee.amount, 
      dueDate: fee.dueDate ? fee.dueDate.split('T')[0] : '', 
      status: fee.status 
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/api/fees/${selectedFee._id}`, editFormData);
      toast.success("Record updated");
      setSelectedFee(null);
      fetchFees();
    } catch (error) {
      toast.error("Update failed");
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/fees', formData);
      toast.success('Fee record added');
      setShowForm(false);
      fetchFees();
    } catch (err) {
      toast.error('Failed to act on fee');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Fees Management</h2>
        {user?.role === 'admin' && (
          <button onClick={() => setShowForm(!showForm)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition">
            {showForm ? 'Cancel' : '+ Add Fee'}
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="mb-8 bg-gray-50 p-6 rounded-lg border border-gray-200">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <select 
              required 
              value={formData.studentId}
              onChange={(e)=>setFormData({...formData, studentId: e.target.value})} 
              className="p-2 border rounded"
            >
              <option value="">Select Student</option>
              {students.map(s => <option key={s._id} value={s._id}>{s.user?.name}</option>)}
            </select>
            <input placeholder="Amount (e.g. 500)" type="number" required onChange={(e)=>setFormData({...formData, amount: e.target.value})} className="p-2 border rounded" />
            <input placeholder="Due Date" type="date" required onChange={(e)=>setFormData({...formData, dueDate: e.target.value})} className="p-2 border rounded col-span-2" />
          </div>
          <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded font-bold hover:bg-green-700">Save Fee</button>
        </form>
      )}

      {loading ? (
        <p>Loading fees...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="p-4 font-semibold text-gray-600">Student Name</th>
                <th className="p-4 font-semibold text-gray-600">Amount</th>
                <th className="p-4 font-semibold text-gray-600">Status</th>
                <th className="p-4 font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {fees.map((fee) => (
                <tr key={fee._id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                  <td className="p-4 text-gray-800 font-medium">{fee.student?.user?.name || fee.student}</td>
                  <td className="p-4 text-gray-600">${fee.amount}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${fee.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {fee.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-4">
                    {user?.role === 'student' && fee.status === 'unpaid' ? (
                      <button className="bg-blue-600 text-white px-3 py-1 rounded shadow hover:bg-blue-700 text-sm font-medium">Pay Now</button>
                    ) : user?.role === 'admin' ? (
                      <div className="flex items-center gap-2">
                        {fee.status !== 'paid' && (
                          <button onClick={() => markAsPaid(fee._id)} className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700">Mark Paid</button>
                        )}
                        <button onClick={() => handleEditClick(fee)} className="text-indigo-600 hover:text-indigo-800 font-medium text-sm">Edit</button>
                        <button onClick={() => handleDelete(fee._id)} className="text-red-500 hover:text-red-700 font-medium text-sm">Delete</button>
                      </div>
                    ) : null}
                  </td>
                </tr>
              ))}
              {fees.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-4 text-center text-gray-500">No fee records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      {selectedFee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Edit Fee Record</h3>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Amount</label>
                <input 
                  type="number" 
                  value={editFormData.amount} 
                  onChange={(e) => setEditFormData({...editFormData, amount: e.target.value})}
                  className="mt-1 block w-full border rounded-md px-3 py-2" required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Due Date</label>
                <input 
                  type="date" 
                  value={editFormData.dueDate} 
                  onChange={(e) => setEditFormData({...editFormData, dueDate: e.target.value})}
                  className="mt-1 block w-full border rounded-md px-3 py-2" required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <select 
                  value={editFormData.status} 
                  onChange={(e) => setEditFormData({...editFormData, status: e.target.value})}
                  className="mt-1 block w-full border rounded-md px-3 py-2"
                >
                  <option value="unpaid">Unpaid</option>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setSelectedFee(null)} className="px-4 py-2 text-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
