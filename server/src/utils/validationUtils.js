const ALLOWED_TYPES = ['lost', 'found'];
const ALLOWED_CATEGORIES = [
  'Electronics',
  'Documents',
  'Keys',
  'Bags',
  'Pets',
  'Clothing',
  'Other'
];
const ALLOWED_STATUSES = ['open', 'claimed', 'resolved'];
const ALLOWED_CLAIM_STATUSES = ['pending', 'approved', 'rejected', 'returned'];

function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

function sanitizeText(value, maxLength = 500) {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim().slice(0, maxLength);
}

function validateItemPayload(data) {
  const errors = [];

  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Invalid request body'] };
  }

  const title = sanitizeText(data.title, 120);
  if (title.length < 3) {
    errors.push('Title must be at least 3 characters long');
  }

  if (!ALLOWED_TYPES.includes(data.type)) {
    errors.push('Type must be either lost or found');
  }

  if (!ALLOWED_CATEGORIES.includes(data.category)) {
    errors.push('Category is not valid');
  }

  const location = sanitizeText(data.location, 150);
  if (location.length < 2) {
    errors.push('Location is required');
  }

  const description = sanitizeText(data.description, 1000);
  if (description.length < 10) {
    errors.push('Description must be at least 10 characters long');
  }

  if (data.status && !ALLOWED_STATUSES.includes(data.status)) {
    errors.push('Status must be open, claimed, or resolved');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

function validateClaimPayload(data) {
  const errors = [];
  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Invalid claim body'] };
  }

  const proofDetails = sanitizeText(data.proofDetails, 800);
  if (proofDetails.length < 10) {
    errors.push('Please provide at least 10 characters describing proof of ownership');
  }

  const contactInfo = sanitizeText(data.contactInfo, 150);
  if (contactInfo.length < 5) {
    errors.push('Contact details are required');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

function validatePostPayload(data) {
  const errors = [];
  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Invalid post body'] };
  }

  const title = sanitizeText(data.title, 140);
  if (title.length < 3) {
    errors.push('Post title must be at least 3 characters long');
  }

  const content = sanitizeText(data.content, 1200);
  if (content.length < 5) {
    errors.push('Post content must be at least 5 characters long');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

module.exports = {
  ALLOWED_TYPES,
  ALLOWED_CATEGORIES,
  ALLOWED_STATUSES,
  ALLOWED_CLAIM_STATUSES,
  isValidEmail,
  sanitizeText,
  validateItemPayload,
  validateClaimPayload,
  validatePostPayload
};
