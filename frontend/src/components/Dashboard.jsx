import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = () => {
    const [tickets, setTickets] = useState([]);
    const [analytics, setAnalytics] = useState({});
    const [search, setSearch] = useState("");
    const [formData, setFormData] = useState({
        ticket_id: '', asset_name: '', issue_category: 'Hardware',
        assigned_technician: '', parts_cost: 0, status: 'Pending'
    });

    const fetchData = async () => {
        const [ticketRes, analyticsRes] = await Promise.all([
            axios.get(`/api/tickets?search=${search}`),
            axios.get('/api/analytics')
        ]);
        setTickets(ticketRes.data);
        setAnalytics(analyticsRes.data);
    };

    useEffect(() => { fetchData(); }, [search]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/tickets', formData);
            fetchData();
        } catch (err) { alert(err.response?.data?.error || "Error"); }
    };

    const updateStatus = async (id, status) => {
        try {
            await axios.put(`/api/tickets/${id}`, { status });
            fetchData();
        } catch (err) { alert(err.response?.data?.error || "Error"); }
    };

    const deleteTicket = async (id) => {
        try {
            await axios.delete(`/api/tickets/${id}`);
            fetchData();
        } catch (err) { alert(err.response?.data?.error || "Error"); }
    };

    return (
        <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
            <h1>Resource Support System (MERN)</h1>

            <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
                <div><strong>Open:</strong> {analytics.totalOpen || 0}</div>
                <div><strong>Revenue:</strong> ₹{analytics.totalRevenue || 0}</div>
                <div><strong>Critical:</strong> {analytics.criticalCount || 0}</div>
                <div><strong>Top Asset:</strong> {analytics.mostServicedAsset || '-'}</div>
            </div>

            <form onSubmit={handleSubmit} style={{ marginBottom: '20px', border: '1px solid #ccc', padding: '15px' }}>
                <h3>Add New Ticket</h3>
                <input placeholder="Ticket ID (e.g. TKT-001)" onChange={e=>setFormData({...formData, ticket_id: e.target.value})} />
                <input placeholder="Asset Name" onChange={e=>setFormData({...formData, asset_name: e.target.value})} />
                <select onChange={e=>setFormData({...formData, issue_category: e.target.value})}>
                    <option value="Hardware">Hardware</option>
                    <option value="Software">Software</option>
                    <option value="Server Down">Server Down</option>
                    <option value="Security">Security</option>
                </select>
                <input placeholder="Technician" onChange={e=>setFormData({...formData, assigned_technician: e.target.value})} />
                <input type="number" placeholder="Parts Cost" onChange={e=>setFormData({...formData, parts_cost: e.target.value})} />
                <button type="submit">Create Ticket</button>
            </form>

            <input placeholder="Search asset or tech..." value={search} onChange={e=>setSearch(e.target.value)} style={{ marginBottom: '10px' }} />

            <table border="1" cellPadding="5" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr style={{ background: '#eee' }}>
                        <th>ID</th>
                        <th>Asset</th>
                        <th>Category</th>
                        <th>Tech</th>
                        <th>Status</th>
                        <th>Cost</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {tickets.map(t => (
                        <tr key={t.id}>
                            <td>{t.ticket_id}</td>
                            <td>{t.asset?.asset_name} {analytics.maintenanceWarnings?.includes(t.asset_id) && <span style={{color:'red'}}>(!)</span>}</td>
                            <td>{t.issue_category}</td>
                            <td>{t.assigned_technician}</td>
                            <td>{t.status}</td>
                            <td>₹{t.total_cost}</td>
                            <td>
                                <button onClick={() => updateStatus(t.id, 'In-Repair')}>Repair</button>
                                <button onClick={() => updateStatus(t.id, 'Resolved')}>Resolve</button>
                                <button onClick={() => updateStatus(t.id, 'Billed')}>Bill</button>
                                <button onClick={() => deleteTicket(t.id)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Dashboard;
