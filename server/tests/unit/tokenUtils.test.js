const { signToken, verifyToken } = require('../../src/utils/tokenUtils');

describe('tokenUtils (Unit Tests)', () => {
  test('signToken and verifyToken round-trip user claims accurately', () => {
    const payload = { id: 'user123', name: 'Muhammad Abdullah Ajaz', role: 'member' };
    const token = signToken(payload, '1h');
    const decoded = verifyToken(token);

    expect(decoded.id).toBe('user123');
    expect(decoded.name).toBe('Muhammad Abdullah Ajaz');
    expect(decoded.role).toBe('member');
  });

  test('verifyToken throws an error for tampered tokens', () => {
    expect(() => verifyToken('invalid.jwt.token')).toThrow();
  });
});
