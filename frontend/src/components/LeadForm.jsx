import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const TYPO_DOMAINS = {
  'gamil.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'yahooo.com': 'yahoo.com',
  'hotnail.com': 'hotmail.com'
};

export const LeadForm = ({ lead = null, onClose, onSave, isSubmitting = false }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    status: 'New',
    notes: ''
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [emailSuggestion, setEmailSuggestion] = useState(null);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  // If a lead is passed, populate it for Editing mode
  useEffect(() => {
    if (lead) {
      setFormData({
        name: lead.name || '',
        email: lead.email || '',
        phone: lead.phone || '',
        company: lead.company || '',
        status: lead.status || 'New',
        notes: lead.notes || ''
      });
    } else {
      setFormData({
        name: '',
        email: '',
        phone: '',
        company: '',
        status: 'New',
        notes: ''
      });
    }
    setErrors({});
    setTouched({});
    setEmailSuggestion(null);
    setSubmitAttempted(false);
  }, [lead]);

  // Typos detector helper
  const getEmailSuggestion = (emailVal) => {
    const trimmed = emailVal.trim();
    const parts = trimmed.split('@');
    if (parts.length === 2) {
      const [local, domain] = parts;
      const cleanDomain = domain.toLowerCase();
      if (TYPO_DOMAINS[cleanDomain]) {
        return `${local}@${TYPO_DOMAINS[cleanDomain]}`;
      }
    }
    return null;
  };

  // Real-time field validator
  const validateField = (name, value) => {
    let error = '';
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const e164Regex = /^\+[1-9]\d{6,14}$/;

    if (name === 'name') {
      if (!value.trim()) error = 'Name is required.';
    } else if (name === 'email') {
      const trimmed = value.trim();
      if (!trimmed) {
        error = 'Email is required.';
      } else if (trimmed.length > 254) {
        error = 'Email address cannot exceed 254 characters.';
      } else if (!emailRegex.test(trimmed)) {
        error = 'Please enter a valid email address.';
      }
    } else if (name === 'phone') {
      const cleaned = value.trim().replace(/[\s\-()]/g, '');
      if (!value.trim()) {
        error = 'Phone number is required.';
      } else if (!e164Regex.test(cleaned)) {
        error = 'Please enter a valid phone number in E.164 format starting with + (e.g. +15550199000).';
      }
    } else if (name === 'company') {
      if (!value.trim()) error = 'Company name is required.';
    }

    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Validate field in real time
    const fieldErr = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: fieldErr }));

    // Check for domain typos in real time
    if (name === 'email') {
      const suggestion = getEmailSuggestion(value);
      setEmailSuggestion(suggestion);
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const fieldErr = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: fieldErr }));
  };

  const handleApplySuggestion = (e) => {
    e.preventDefault();
    if (emailSuggestion) {
      setFormData((prev) => ({ ...prev, email: emailSuggestion }));
      // Re-run validation
      const fieldErr = validateField('email', emailSuggestion);
      setErrors((prev) => ({ ...prev, email: fieldErr }));
      setEmailSuggestion(null);
    }
  };

  const showError = (name) => {
    return errors[name] && (touched[name] || submitAttempted) ? errors[name] : '';
  };

  // Compute disabled button state in real-time
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const e164Regex = /^\+[1-9]\d{6,14}$/;

  const isFormValid =
    formData.name.trim().length > 0 &&
    formData.email.trim().length > 0 &&
    formData.email.trim().length <= 254 &&
    emailRegex.test(formData.email.trim()) &&
    formData.phone.trim().length > 0 &&
    e164Regex.test(formData.phone.trim().replace(/[\s\-()]/g, '')) &&
    formData.company.trim().length > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitAttempted(true);

    // Validate all fields
    const nameErr = validateField('name', formData.name);
    const emailErr = validateField('email', formData.email);
    const phoneErr = validateField('phone', formData.phone);
    const companyErr = validateField('company', formData.company);

    const hasErrors = nameErr || emailErr || phoneErr || companyErr;
    if (hasErrors) {
      setErrors({
        name: nameErr,
        email: emailErr,
        phone: phoneErr,
        company: companyErr
      });
      return;
    }

    // Normalize phone number to strict E.164 format
    const cleanedPhone = formData.phone.trim().replace(/[\s\-()]/g, '');
    const cleanData = { 
      ...formData, 
      email: formData.email.trim(), // Server will lowercase
      phone: cleanedPhone 
    };

    try {
      await onSave(cleanData);
    } catch (errResponse) {
      // Capture backend validation errors and map to UI fields
      if (errResponse && errResponse.fields) {
        setErrors(errResponse.fields);
        // Mark fields with errors as touched so they display
        const errFields = Object.keys(errResponse.fields);
        const nextTouched = { ...touched };
        errFields.forEach(f => { nextTouched[f] = true; });
        setTouched(nextTouched);
      } else {
        setErrors({ form: errResponse.message || 'An unexpected error occurred.' });
      }
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="drawer-container" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h2 className="drawer-title">
            {lead ? 'Edit Lead Details' : 'Add New Lead'}
          </h2>
          <button className="btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="drawer-body">
          {errors.form && (
            <div className="field-error" style={{ marginBottom: '16px', padding: '10px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '6px' }}>
              {errors.form}
            </div>
          )}

          {/* Name Field */}
          <div className="form-group">
            <label htmlFor="name">Full Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="e.g. Jane Doe"
              className={`input-custom ${showError('name') ? 'error' : ''}`}
              disabled={isSubmitting}
            />
            {showError('name') && <div className="field-error">{showError('name')}</div>}
          </div>

          {/* Email Field */}
          <div className="form-group">
            <label htmlFor="email">Email Address *</label>
            <input
              type="text"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="e.g. jane.doe@acme.com"
              className={`input-custom ${showError('email') ? 'error' : ''}`}
              disabled={isSubmitting}
            />
            {/* Real-time domain typo suggestions */}
            {emailSuggestion && (
              <div style={{ fontSize: '13px', marginTop: '6px', color: 'rgb(245, 158, 11)', fontWeight: 500 }}>
                Did you mean{' '}
                <a 
                  href="#" 
                  onClick={handleApplySuggestion}
                  style={{ color: 'var(--primary-accent)', textDecoration: 'underline', cursor: 'pointer', fontWeight: 600 }}
                >
                  {emailSuggestion}
                </a>
                ?
              </div>
            )}
            {showError('email') && <div className="field-error">{showError('email')}</div>}
          </div>

          {/* Phone Field */}
          <div className="form-group">
            <label htmlFor="phone">Phone Number *</label>
            <input
              type="text"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="e.g. +1 (555) 019-9000"
              className={`input-custom ${showError('phone') ? 'error' : ''}`}
              disabled={isSubmitting}
            />
            {showError('phone') && <div className="field-error">{showError('phone')}</div>}
          </div>

          {/* Company Field */}
          <div className="form-group">
            <label htmlFor="company">Company Name *</label>
            <input
              type="text"
              id="company"
              name="company"
              value={formData.company}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="e.g. Acme Corporation"
              className={`input-custom ${showError('company') ? 'error' : ''}`}
              disabled={isSubmitting}
            />
            {showError('company') && <div className="field-error">{showError('company')}</div>}
          </div>

          {/* Status Dropdown */}
          <div className="form-group">
            <label htmlFor="status">Lead Status</label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="select-custom"
              style={{ width: '100%' }}
              disabled={isSubmitting}
            >
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Qualified">Qualified</option>
              <option value="Converted">Converted</option>
              <option value="Lost">Lost</option>
            </select>
          </div>

          {/* Notes Field */}
          <div className="form-group">
            <label htmlFor="notes">Notes & Additional Details</label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Record details about follow-ups, negotiations, etc..."
              className="input-custom textarea-custom"
              disabled={isSubmitting}
            />
          </div>
        </form>

        <div className="drawer-footer">
          <button className="btn btn-secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" onClick={handleSubmit} disabled={!isFormValid || isSubmitting}>
            {isSubmitting ? 'Saving...' : lead ? 'Save Changes' : 'Create Lead'}
          </button>
        </div>
      </div>
    </div>
  );
};
export default LeadForm;
