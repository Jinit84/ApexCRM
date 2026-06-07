import getRepository from '../repositories/leadRepository.js';

// Helper to catch async errors and pass them to error handling middleware
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// @desc    Create new lead
// @route   POST /api/leads
// @access  Public
export const createLead = asyncHandler(async (req, res) => {
  const repo = getRepository();
  const leadData = {
    name: req.body.name,
    email: req.body.email,
    phone: req.body.phone,
    company: req.body.company,
    status: req.body.status || 'New',
    notes: req.body.notes || '',
    createdBy: req.user.id || req.user._id
  };

  const newLead = await repo.create(leadData);

  res.status(201).json({
    success: true,
    message: 'Lead created successfully',
    data: newLead
  });
});

// @desc    Get all leads (with search, filter, sort, and pagination)
// @route   GET /api/leads
// @access  Public
export const getAllLeads = asyncHandler(async (req, res) => {
  const repo = getRepository();
  const { 
    search = '', 
    status = '', 
    sortBy = 'createdAt', 
    order = 'desc', 
    page = 1, 
    limit = 10,
    startDate = '',
    endDate = ''
  } = req.query;

  const result = await repo.findAll({
    search,
    status,
    sortBy,
    order,
    page: parseInt(page, 10),
    limit: parseInt(limit, 10),
    startDate,
    endDate,
    userId: req.user.id || req.user._id
  });

  res.status(200).json({
    success: true,
    ...result
  });
});

// @desc    Get lead by ID
// @route   GET /api/leads/:id
// @access  Public
export const getLeadById = asyncHandler(async (req, res) => {
  const repo = getRepository();
  const lead = await repo.findById(req.params.id, req.user.id || req.user._id);

  res.status(200).json({
    success: true,
    data: lead
  });
});

// @desc    Update lead details
// @route   PUT /api/leads/:id
// @access  Public
export const updateLead = asyncHandler(async (req, res) => {
  const repo = getRepository();
  const updatedLead = await repo.update(req.params.id, req.body, req.user.id || req.user._id);

  res.status(200).json({
    success: true,
    message: 'Lead updated successfully',
    data: updatedLead
  });
});

// @desc    Delete lead
// @route   DELETE /api/leads/:id
// @access  Public
export const deleteLead = asyncHandler(async (req, res) => {
  const repo = getRepository();
  const deletedLead = await repo.delete(req.params.id, req.user.id || req.user._id);

  res.status(200).json({
    success: true,
    message: 'Lead deleted successfully',
    data: deletedLead
  });
});

// @desc    Get lead statistics
// @route   GET /api/leads/dashboard/stats
// @access  Public
export const getLeadStats = asyncHandler(async (req, res) => {
  const repo = getRepository();
  const stats = await repo.getStats(req.user.id || req.user._id);

  res.status(200).json({
    success: true,
    data: stats
  });
});
