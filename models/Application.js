const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    grantType: {
        type: String,
        required: true
    },
    grantId: String,
    status: {
        type: String,
        enum: ['pending', 'under_review', 'interview_scheduled', 'final_decision', 'approved', 'rejected'],
        default: 'pending'
    },
    stage: {
        type: String,
        default: 'application_submitted'
    },
    fundingAmount: Number,
    submissionDate: {
        type: Date,
        default: Date.now
    },
    lastUpdated: {
        type: Date,
        default: Date.now
    },
    details: mongoose.Schema.Types.Mixed
});

module.exports = mongoose.model('Application', applicationSchema);
