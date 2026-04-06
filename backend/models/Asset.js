const mongoose = require('mongoose');

const AssetSchema = new mongoose.Schema({
    asset_name: {
        type: String,
        required: true,
        unique: true
    },
    asset_type: {
        type: String,
        required: true,
        default: 'General'
    }
}, { timestamps: true });

module.exports = mongoose.model('Asset', AssetSchema);
