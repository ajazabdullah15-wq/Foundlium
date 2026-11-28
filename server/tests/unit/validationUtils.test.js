const {
  isValidEmail,
  sanitizeText,
  validateItemPayload,
  validateClaimPayload,
  validatePostPayload
} = require('../../src/utils/validationUtils');

describe('validationUtils (Unit Tests)', () => {
  test('isValidEmail accepts valid addresses and rejects malformed input', () => {
    expect(isValidEmail('ajazabdullah15@gmail.com')).toBe(true);
    expect(isValidEmail('invalid-email')).toBe(false);
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail(null)).toBe(false);
  });

  test('sanitizeText strips angle brackets, trims whitespace, and enforces length limit', () => {
    expect(sanitizeText('  <script>alert(1)</script>Wallet  ', 50)).toBe('scriptalert(1)/scriptWallet');
    expect(sanitizeText('abcdef', 4)).toBe('abcd');
    expect(sanitizeText(12345)).toBe('');
  });

  test('validateItemPayload accepts a complete lost item payload', () => {
    const result = validateItemPayload({
      title: 'Black Leather Wallet',
      type: 'lost',
      category: 'Documents',
      location: 'Main Library',
      description: 'Lost near study desk 4 containing student ID card.'
    });
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  test('validateItemPayload rejects short title, invalid type, and short description', () => {
    const result = validateItemPayload({
      title: 'Hi',
      type: 'stolen',
      category: 'InvalidCat',
      location: 'A',
      description: 'Short'
    });
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(4);
  });

  test('validateClaimPayload validates proof details and contact info', () => {
    expect(
      validateClaimPayload({
        proofDetails: 'Engraved initials M.A. on the silver clasp',
        contactInfo: 'ajazabdullah15@gmail.com'
      }).valid
    ).toBe(true);

    expect(
      validateClaimPayload({
        proofDetails: 'Mine',
        contactInfo: '12'
      }).valid
    ).toBe(false);
  });

  test('validatePostPayload validates title and content length', () => {
    expect(
      validatePostPayload({
        title: 'Keys left at reception',
        content: 'Found keys near north gate and handed them in.'
      }).valid
    ).toBe(true);

    expect(validatePostPayload({ title: 'A', content: 'Hi' }).valid).toBe(false);
  });
});
