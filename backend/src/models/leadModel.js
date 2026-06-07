import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true
  },
  company: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true
  },
  status: {
    type: String,
    required: [true, 'Lead status is required'],
    enum: {
      values: ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'],
      message: 'Status must be: New, Contacted, Qualified, Converted, or Lost'
    },
    default: 'New'
  },
  notes: {
    type: String,
    default: '',
    trim: true
  },
  createdBy: {
    type: String,
    required: false // Optional for backward compatibility with legacy leads
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create text index for search on name, email, and company fields
leadSchema.index({ name: 'text', email: 'text', company: 'text' });

export const Lead = mongoose.model('Lead', leadSchema);
export default Lead;
