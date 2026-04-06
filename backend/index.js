const express = require('express');
const cors = require('cors');
const connectDB = require('./db');
const Asset = require('./models/Asset');
const Ticket = require('./models/Ticket');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json());

connectDB();

app.get('/api/analytics', async (req, res) => {
    try {
        const totalOpen = await Ticket.countDocuments({ status: { $ne: 'Billed' } });
        const billedStats = await Ticket.aggregate([
            { $match: { status: 'Billed' } },
            { $group: { _id: null, totalRevenue: { $sum: '$total_cost' } } }
        ]);
        const criticalCount = await Ticket.countDocuments({ issue_category: { $in: ['Server Down', 'Security'] } });
        const assetStats = await Ticket.aggregate([{ $group: { _id: '$asset_id', count: { $sum: 1 } } }, { $sort: { count: -1 } }]);
        
        let mostServicedAsset = 'None';
        const maintenanceWarnings = [];
        if (assetStats.length > 0) {
            const topAsset = await Asset.findById(assetStats[0]._id);
            mostServicedAsset = topAsset ? topAsset.asset_name : 'Unknown';
            assetStats.forEach(stat => { if (stat.count > 3) maintenanceWarnings.push(stat._id.toString()); });
        }
        res.json({ totalOpen, totalRevenue: billedStats[0]?.totalRevenue || 0, criticalCount, mostServicedAsset, maintenanceWarnings });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/tickets', async (req, res) => {
    try {
        const tickets = await Ticket.find().populate('asset_id').sort({ createdAt: -1 });
        const filtered = req.query.search ? tickets.filter(t => 
            t.assigned_technician.toLowerCase().includes(req.query.search.toLowerCase()) || 
            (t.asset_id && t.asset_id.asset_name.toLowerCase().includes(req.query.search.toLowerCase()))
        ) : tickets;
        res.json(filtered.map(t => ({ ...t.toObject(), id: t._id, asset: t.asset_id })));
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/tickets', async (req, res) => {
    try {
        const { ticket_id, asset_name, issue_category, assigned_technician, parts_cost } = req.body;
        let asset = await Asset.findOne({ asset_name }) || await Asset.create({ asset_name, asset_type: 'General' });
        const ticket = new Ticket({ ticket_id, asset_id: asset._id, issue_category, assigned_technician, parts_cost: parts_cost ? parseFloat(parts_cost) : 0 });
        await ticket.save();
        res.status(201).json(ticket);
    } catch (err) { res.status(400).json({ error: err.message }); }
});

app.put('/api/tickets/:id', async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id);
        if (!ticket || ticket.status === 'Billed') return res.status(403).json({ error: 'Ticket is Billed/Read-only' });
        Object.assign(ticket, req.body);
        await ticket.save();
        res.json(ticket);
    } catch (err) { res.status(400).json({ error: err.message }); }
});

app.delete('/api/tickets/:id', async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id);
        if (!ticket || ticket.status === 'Billed') return res.status(403).json({ error: 'Cannot delete billed tickets' });
        await Ticket.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.listen(3000, () => console.log(`MERN Server on 3000`));
