// Lead Input Validation Middleware

const VALID_STATUSES = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'];
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const E164_REGEX = /^\+[1-9]\d{6,14}$/; // Strict E.164 format: + followed by 7-15 digits

export const validateLead = (req, res, next) => {
  const { name, email, phone, company, status, notes } = req.body;
  const errors = {};
  const isUpdate = req.method === 'PUT' || req.method === 'PATCH';

  // For Creation, required fields must exist.
  // For Updates, we only validate the fields if they are provided.

  // Name validation
  if (!isUpdate && (!name || typeof name !== 'string' || !name.trim())) {
    errors.name = 'Name is required.';
  } else if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
    errors.name = 'Name must be a non-empty string.';
  }

  // Email validation
  if (!isUpdate && (!email || typeof email !== 'string' || !email.trim())) {
    errors.email = 'Email is required.';
  } else if (email !== undefined) {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = 'Email is required.';
    } else if (trimmedEmail.length > 254) {
      errors.email = 'Email address cannot exceed 254 characters.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }
  }

  // Phone validation & E.164 normalization
  if (!isUpdate && (!phone || typeof phone !== 'string' || !phone.trim())) {
    errors.phone = 'Phone number is required.';
  } else if (phone !== undefined) {
    if (typeof phone !== 'string' || !phone.trim()) {
      errors.phone = 'Phone number must be a non-empty string.';
    } else {
      // Normalize: strip out spaces, dashes, and parentheses, keeping the leading +
      const cleanedPhone = phone.trim().replace(/[\s\-()]/g, '');
      if (!E164_REGEX.test(cleanedPhone)) {
        errors.phone = 'Please provide a valid phone number in E.164 format (e.g. +15550199000).';
      } else {
        req.body.phone = cleanedPhone; // Persist normalized E.164 form
      }
    }
  }

  // Company Name validation
  if (!isUpdate && (!company || typeof company !== 'string' || !company.trim())) {
    errors.company = 'Company name is required.';
  } else if (company !== undefined && (typeof company !== 'string' || !company.trim())) {
    errors.company = 'Company name must be a non-empty string.';
  }

  // Status validation
  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    errors.status = `Status must be one of: ${VALID_STATUSES.join(', ')}`;
  }

  // Notes validation (if provided, must be string)
  if (notes !== undefined && typeof notes !== 'string') {
    errors.notes = 'Notes must be a string.';
  }

  // If errors, send 400 response
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      message: 'Please correct the input parameters',
      fields: errors
    });
  }

  // Sanitize body fields if they were valid
  if (req.body.name) req.body.name = req.body.name.trim();
  if (req.body.email) req.body.email = req.body.email.trim();
  if (req.body.phone) req.body.phone = req.body.phone.trim();
  if (req.body.company) req.body.company = req.body.company.trim();
  if (req.body.notes) req.body.notes = req.body.notes.trim();

  next();
};
