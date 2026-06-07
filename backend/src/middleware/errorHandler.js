// Global Error Handling Middleware
export const errorHandler = (err, req, res, next) => {
  console.error('💥 Error caught by middleware:', err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // Handle Mongoose Validation/Cast Errors
  if (err.name === 'ValidationError') {
    const fields = Object.keys(err.errors).reduce((acc, field) => {
      acc[field] = err.errors[field].message;
      return acc;
    }, {});
    
    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      message: 'Please resolve validation issues',
      fields
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: 'Invalid Identifier',
      message: `Invalid format for field: ${err.path}`
    });
  }

  // Handle MongoDB Duplicate Key Error (e.g. unique email constraint)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const displayMsg = field === 'email' 
      ? 'A lead with this email already exists.' 
      : `A lead with this ${field} already exists.`;
    return res.status(400).json({
      success: false,
      error: 'Duplicate Key Error',
      message: displayMsg,
      fields: {
        [field]: displayMsg
      }
    });
  }

  // Standard response format for other errors
  res.status(statusCode).json({
    success: false,
    error: err.error || 'Server Error',
    message
  });
};
