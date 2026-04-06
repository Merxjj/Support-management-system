const mongoose = require('mongoose');

const TicketSchema = new mongoose.Schema({
    ticket_id: {
        type: String,
        required: true,
        unique: true
    },
    asset_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Asset',
        required: true
    },
    issue_category: {
        type: String,
        required: true
    },
    assigned_technician: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['Pending', 'In-Repair', 'Resolved', 'Billed'],
        default: 'Pending'
    },
    parts_cost: {
        type: Number,
        default: 0,
        min: 0
    },
    service_fee: {
        type: Number
    },
    total_cost: {
        type: Number
    }
}, { timestamps: true });

// Task 3 & 4: SLA and Cost Logic
TicketSchema.pre('save', function(next) {
    if (this.issue_category === 'Server Down' || this.issue_category === 'Security') {
        this.service_fee = 1000;
    } else {
        this.service_fee = 500;
    }
    this.total_cost = this.service_fee + (this.parts_cost || 0);
    next();
});

// For updates, we also need to recalculate if category or parts_cost changes
TicketSchema.pre('findOneAndUpdate', function(next) {
    const update = this.getUpdate();
    if (update.issue_category || update.parts_cost !== undefined) {
        // Complex to do inside pre-update without fetching the doc, 
        // usually better handled in the controller or using a hook that fetches.
        // We'll handle refined logic in the controller for updates to be safe.
    }
    next();
});

module.exports = mongoose.model('Ticket', TicketSchema);
