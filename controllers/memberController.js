import Member from '../models/Member.js';

// @desc    Get all members
// @route   GET /api/members
// @access  Public (should be protected in production)
export const getAllMembers = async (req, res) => {
  try {
    const { status, plan, search, page = 1, limit = 10 } = req.query;
    
    // Build filter object
    const filter = {};
    if (status) filter.membershipStatus = status;
    if (plan) filter.membershipPlan = plan;
    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phoneNumber: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const members = await Member.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Member.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      count: members.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: members
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch members',
      error: error.message
    });
  }
};

// @desc    Get single member
// @route   GET /api/members/:id
// @access  Public
export const getMemberById = async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);
    
    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Member not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: member
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch member',
      error: error.message
    });
  }
};

// @desc    Create new member
// @route   POST /api/members
// @access  Public
export const createMember = async (req, res) => {
  try {
    const { fullName, email, phoneNumber, gender, membershipPlan, paymentMethod, notes } = req.body;
    
    // Check if member already exists
    const existingMember = await Member.findOne({ email });
    if (existingMember) {
      return res.status(400).json({
        success: false,
        message: 'A member with this email already exists'
      });
    }
    
    // Calculate expiry date based on plan
    const expiryDate = new Date();
    switch(membershipPlan) {
      case 'Basic':
        expiryDate.setMonth(expiryDate.getMonth() + 1);
        break;
      case 'Premium':
        expiryDate.setMonth(expiryDate.getMonth() + 6);
        break;
      case 'VIP':
        expiryDate.setFullYear(expiryDate.getFullYear() + 1);
        break;
      default:
        expiryDate.setMonth(expiryDate.getMonth() + 1);
    }
    
    const member = await Member.create({
      fullName,
      email,
      phoneNumber,
      gender,
      membershipPlan,
      paymentMethod: paymentMethod || 'Not Selected',
      notes,
      expiryDate
    });
    
    res.status(201).json({
      success: true,
      message: 'Member registered successfully!',
      data: member
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
        errors: messages
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to create member',
      error: error.message
    });
  }
};

// @desc    Update member
// @route   PUT /api/members/:id
// @access  Public (should be protected)
export const updateMember = async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);
    
    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Member not found'
      });
    }
    
    const updatedMember = await Member.findByIdAndUpdate(
      req.params.id,
      req.body,
      { 
        new: true, 
        runValidators: true 
      }
    );
    
    res.status(200).json({
      success: true,
      message: 'Member updated successfully',
      data: updatedMember
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
        errors: messages
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to update member',
      error: error.message
    });
  }
};

// @desc    Delete member
// @route   DELETE /api/members/:id
// @access  Public (should be protected)
export const deleteMember = async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);
    
    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Member not found'
      });
    }
    
    await Member.findByIdAndDelete(req.params.id);
    
    res.status(200).json({
      success: true,
      message: 'Member deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete member',
      error: error.message
    });
  }
};

// @desc    Get member statistics
// @route   GET /api/members/stats
// @access  Public
export const getMemberStats = async (req, res) => {
  try {
    const totalMembers = await Member.countDocuments();
    const activeMembers = await Member.countDocuments({ membershipStatus: 'Active' });
    const pendingMembers = await Member.countDocuments({ membershipStatus: 'Pending' });
    const expiredMembers = await Member.countDocuments({ membershipStatus: 'Expired' });
    
    const planStats = await Member.aggregate([
      {
        $group: {
          _id: '$membershipPlan',
          count: { $sum: 1 }
        }
      }
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        total: totalMembers,
        active: activeMembers,
        pending: pendingMembers,
        expired: expiredMembers,
        byPlan: planStats
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics',
      error: error.message
    });
  }
};
