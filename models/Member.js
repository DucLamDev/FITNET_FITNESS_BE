import mongoose from 'mongoose';

const memberSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
  },
  phoneNumber: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
    match: [/^[0-9]{10,15}$/, 'Please provide a valid phone number']
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    required: [true, 'Gender is required']
  },
  membershipPlan: {
    type: String,
    enum: ['Basic', 'Premium', 'VIP'],
    required: [true, 'Membership plan is required']
  },
  paymentMethod: {
    type: String,
    enum: ['Cash', 'Credit Card', 'Debit Card', 'Bank Transfer', 'E-Wallet', 'Not Selected'],
    default: 'Not Selected'
  },
  membershipStatus: {
    type: String,
    enum: ['Active', 'Inactive', 'Pending', 'Expired'],
    default: 'Pending'
  },
  joinDate: {
    type: Date,
    default: Date.now
  },
  expiryDate: {
    type: Date,
    default: function() {
      // Default to 1 month from join date
      const date = new Date();
      date.setMonth(date.getMonth() + 1);
      return date;
    }
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  }
}, {
  timestamps: true
});

// Index for faster searches
memberSchema.index({ email: 1, fullName: 1, membershipStatus: 1 });

const Member = mongoose.model('Member', memberSchema);

export default Member;
