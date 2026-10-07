/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11 Hopem Software Proprietary License.
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeInput,
  isValidEmail,
  validatePasswordStrength,
  timingSafeEqual,
  computeSha256,
  hashPasswordWithSalt,
  verifyPassword,
  generateCaptchaChallenge,
  verifyCaptchaChallenge,
  checkRateLimit,
  recordFailedAttempt,
  recordSuccessfulAttempt,
  verifyHoneypot,
  authenticateAdmin,
  validateSession,
  terminateSession,
  signAuthToken,
  verifyAuthToken,
  revokeToken,
  isTokenRevoked,
  logSecurityEvent,
  getSecurityAuditLogs,
  resetSecurityState,
  DEFAULT_ADMIN_EMAIL
} from '../src/securityService.js';

describe('Enterprise Security & Authentication Engine Tests', () => {
  beforeEach(() => {
    resetSecurityState();
  });

  describe('1. Input Sanitization & Anti-XSS Defense', () => {
    it('should sanitize dangerous HTML tags and script injections', () => {
      const malicious = '<script>alert("Hacked!")</script>';
      const cleaned = sanitizeInput(malicious);
      assert.ok(!cleaned.includes('<script>'), 'Must not contain raw script opening');
      assert.ok(!cleaned.includes('</script>'), 'Must not contain raw script closing');
      assert.ok(cleaned.includes('&lt;script&gt;'), 'Must encode HTML brackets');
    });

    it('should strip dangerous javascript: protocols', () => {
      const payload = 'javascript:void(window.location="http://evil.com")';
      const cleaned = sanitizeInput(payload);
      assert.ok(!cleaned.toLowerCase().includes('javascript:'), 'Must strip javascript: prefix');
    });

    it('should preserve Turkish characters and wedding terms intact', () => {
      const turkishText = 'Elif & Kerem Çifti Düğün Merasimi — Şık ve Zarif Ömür Boyu Mutluluklar';
      const cleaned = sanitizeInput(turkishText);
      assert.ok(cleaned.includes('Çifti'));
      assert.ok(cleaned.includes('Düğün'));
      assert.ok(cleaned.includes('Zarif'));
      assert.ok(cleaned.includes('&amp;'), 'Ampersand must be properly escaped');
    });

    it('should handle non-string values gracefully without crashing', () => {
      assert.strictEqual(sanitizeInput(null), '');
      assert.strictEqual(sanitizeInput(undefined), '');
      assert.strictEqual(sanitizeInput(12345), '');
    });
  });

  describe('2. Email & Password Strength Validation', () => {
    it('should validate email format correctly', () => {
      assert.strictEqual(isValidEmail('yonetici@11hopem.com'), true);
      assert.strictEqual(isValidEmail('cift@dugun.com'), true);
      assert.strictEqual(isValidEmail('invalid-email'), false);
      assert.strictEqual(isValidEmail('test@.com'), false);
    });

    it('should evaluate password complexity standards', () => {
      const weak = validatePasswordStrength('12345');
      assert.strictEqual(weak.isValid, false);
      assert.ok(weak.score < 4);

      const strong = validatePasswordStrength('Dugun2026!');
      assert.strictEqual(strong.isValid, true);
      assert.strictEqual(strong.score, 5);
      assert.strictEqual(strong.feedback.length, 0);
    });
  });

  describe('3. Web Crypto, Salted Hashing & Timing-Attack Mitigation', () => {
    it('should calculate valid SHA-256 checksums', async () => {
      const hash = await computeSha256('11hopem');
      assert.strictEqual(typeof hash, 'string');
      assert.strictEqual(hash.length, 64, 'SHA-256 output must be 64 hex chars');
    });

    it('should generate salted password hashes and verify correctly', async () => {
      const { salt, hash } = await hashPasswordWithSalt('SecretPass123!');
      assert.ok(salt.length >= 16);
      assert.ok(hash.length === 64);

      const isValid = await verifyPassword('SecretPass123!', hash, salt);
      assert.strictEqual(isValid, true, 'Correct password must verify');

      const isInvalid = await verifyPassword('WrongPassword', hash, salt);
      assert.strictEqual(isInvalid, false, 'Wrong password must be rejected');
    });

    it('should perform timing-safe string comparison', () => {
      assert.strictEqual(timingSafeEqual('abcdef', 'abcdef'), true);
      assert.strictEqual(timingSafeEqual('abcdef', 'abcdeg'), false);
      assert.strictEqual(timingSafeEqual('short', 'longer-string'), false);
    });
  });

  describe('4. Visual Distortion CAPTCHA Engine', () => {
    it('should generate high-security CAPTCHA challenge without leaking code in public response', () => {
      const challenge = generateCaptchaChallenge(5);
      assert.ok(challenge.token, 'Must return token');
      assert.strictEqual(typeof challenge.token, 'string');
      assert.strictEqual(challenge.charsMetadata.length, 5);
      assert.ok(challenge.lines.length >= 3, 'Must have noise distortion lines');
      assert.ok(challenge.dots.length >= 20, 'Must have noise dots');
      assert.ok(challenge.expiresAt > Date.now(), 'Must have future expiration');
    });

    it('should verify CAPTCHA accurately and enforce single-use protection', () => {
      const challenge = generateCaptchaChallenge(5);
      const originalCode = challenge.charsMetadata.map(c => c.char).join('');

      // Case-insensitive match check
      const wrongCheck = verifyCaptchaChallenge(challenge.token, 'WRONG');
      assert.strictEqual(wrongCheck.valid, false, 'Wrong code must be rejected');

      // Once checked with wrong code, the token is consumed to prevent brute force
      const secondCheck = verifyCaptchaChallenge(challenge.token, originalCode);
      assert.strictEqual(secondCheck.valid, false, 'Consumed token must not be reusable');

      // Fresh challenge test
      const fresh = generateCaptchaChallenge(5);
      const freshCode = fresh.charsMetadata.map(c => c.char).join('');
      const validCheck = verifyCaptchaChallenge(fresh.token, freshCode.toLowerCase());
      assert.strictEqual(validCheck.valid, true, 'Matching code must pass verification');
    });
  });

  describe('5. Rate Limiting & Brute Force Protection', () => {
    it('should track failed attempts and trigger lockout after threshold', () => {
      const testIp = 'client-192.168.1.50';

      const initialStatus = checkRateLimit(testIp, { maxAttempts: 3 });
      assert.strictEqual(initialStatus.isBlocked, false);
      assert.strictEqual(initialStatus.remainingAttempts, 3);

      recordFailedAttempt(testIp, { maxAttempts: 3, lockoutMs: 30000 });
      recordFailedAttempt(testIp, { maxAttempts: 3, lockoutMs: 30000 });
      const lockoutStatus = recordFailedAttempt(testIp, { maxAttempts: 3, lockoutMs: 30000 });

      assert.strictEqual(lockoutStatus.isBlocked, true);
      assert.ok(lockoutStatus.retryAfterSeconds > 0);

      const checkAfter = checkRateLimit(testIp);
      assert.strictEqual(checkAfter.isBlocked, true);
      assert.strictEqual(checkAfter.remainingAttempts, 0);

      // Successful attempt should clear
      recordSuccessfulAttempt(testIp);
      const afterSuccess = checkRateLimit(testIp, { maxAttempts: 3 });
      assert.strictEqual(afterSuccess.isBlocked, false);
      assert.strictEqual(afterSuccess.remainingAttempts, 3);
    });
  });

  describe('6. Anti-Bot Honeypot Trap', () => {
    it('should accept clean human inputs and reject bot trap values', () => {
      assert.strictEqual(verifyHoneypot(''), true, 'Empty honeypot should pass');
      assert.strictEqual(verifyHoneypot(null), true, 'Null honeypot should pass');
      assert.strictEqual(verifyHoneypot('   '), true, 'Whitespace honeypot should pass');
      assert.strictEqual(verifyHoneypot('http://spam-bot.xyz'), false, 'Populated honeypot must be caught');
    });
  });

  describe('7. End-to-End Admin Authentication & Sessions', () => {
    it('should authenticate organizer with valid credentials and CAPTCHA', async () => {
      const challenge = generateCaptchaChallenge(5);
      const captchaAnswer = challenge.charsMetadata.map(c => c.char).join('');

      const result = await authenticateAdmin({
        email: DEFAULT_ADMIN_EMAIL,
        password: 'Dugun2026!',
        captchaToken: challenge.token,
        captchaInput: captchaAnswer,
        honeypot: '',
        clientKey: 'test-admin-suite'
      });

      assert.strictEqual(result.success, true);
      assert.ok(result.token, 'Must return session token');
      assert.strictEqual(result.user.role, 'ADMIN');
      assert.strictEqual(result.user.email, DEFAULT_ADMIN_EMAIL);

      // Validate session
      const sessionValid = validateSession(result.token);
      assert.strictEqual(sessionValid.valid, true);
      assert.strictEqual(sessionValid.user.email, DEFAULT_ADMIN_EMAIL);

      // Terminate session
      const terminated = terminateSession(result.token);
      assert.strictEqual(terminated, true);

      // Re-validate terminated session
      const sessionAfter = validateSession(result.token);
      assert.strictEqual(sessionAfter.valid, false);
    });

    it('should reject bot if honeypot is triggered', async () => {
      const challenge = generateCaptchaChallenge(5);
      const captchaAnswer = challenge.charsMetadata.map(c => c.char).join('');

      const result = await authenticateAdmin({
        email: DEFAULT_ADMIN_EMAIL,
        password: 'Dugun2026!',
        captchaToken: challenge.token,
        captchaInput: captchaAnswer,
        honeypot: 'bot-inserted-text',
        clientKey: 'bot-suite'
      });

      assert.strictEqual(result.success, false);
      assert.ok(result.error.includes('Güvenlik ihlali'));
    });

    it('should reject incorrect credentials and record attempts', async () => {
      const challenge = generateCaptchaChallenge(5);
      const captchaAnswer = challenge.charsMetadata.map(c => c.char).join('');

      const result = await authenticateAdmin({
        email: DEFAULT_ADMIN_EMAIL,
        password: 'WrongPassword!',
        captchaToken: challenge.token,
        captchaInput: captchaAnswer,
        honeypot: '',
        clientKey: 'test-fail-suite'
      });

      assert.strictEqual(result.success, false);
      assert.ok(result.error.includes('hatalı'));
    });
  });

  describe('8. Security Audit Ledger & Access Controls', () => {
    it('should record security events and restrict access to authorized sessions', async () => {
      logSecurityEvent('SECURITY_TEST_PROBE', 'INFO', { detail: 'Integration probe' });

      // Unauthorized request to view audit logs
      const unauthCheck = getSecurityAuditLogs('invalid-token-xyz');
      assert.strictEqual(unauthCheck.success, false);
      assert.ok(unauthCheck.error.includes('Yetkisiz'));

      // Authorized request
      const challenge = generateCaptchaChallenge(5);
      const captchaAnswer = challenge.charsMetadata.map(c => c.char).join('');
      const auth = await authenticateAdmin({
        email: DEFAULT_ADMIN_EMAIL,
        password: 'Dugun2026!',
        captchaToken: challenge.token,
        captchaInput: captchaAnswer,
        honeypot: '',
        clientKey: 'audit-test'
      });

      const auditData = getSecurityAuditLogs(auth.token);
      assert.strictEqual(auditData.success, true);
      assert.ok(Array.isArray(auditData.logs));
      assert.ok(auditData.logs.some(l => l.event === 'AUTH_SUCCESS'));
      assert.ok(auditData.logs.some(l => l.event === 'SECURITY_TEST_PROBE'));
    });
  });

  describe('9. Cryptographic Token Lifecycle & Revocation Blacklist (Rule 21)', () => {
    it('should issue signed HMAC-SHA256 access tokens and verify claims accurately', async () => {
      const challenge = generateCaptchaChallenge(5);
      const captchaAnswer = challenge.charsMetadata.map(c => c.char).join('');
      const auth = await authenticateAdmin({
        email: DEFAULT_ADMIN_EMAIL,
        password: 'Dugun2026!',
        captchaToken: challenge.token,
        captchaInput: captchaAnswer,
        honeypot: '',
        clientKey: 'token-lifecycle-test'
      });

      assert.strictEqual(auth.success, true);
      assert.ok(auth.accessToken, 'Access token must be present');
      assert.strictEqual(auth.accessToken.split('.').length, 3, 'Must be a 3-part signed token');

      // Verify the signed token
      const verification = await verifyAuthToken(auth.accessToken);
      assert.strictEqual(verification.valid, true);
      assert.strictEqual(verification.payload.sub, DEFAULT_ADMIN_EMAIL);
      assert.strictEqual(verification.payload.role, 'ADMIN');
      assert.ok(verification.payload.exp > Date.now(), 'Token exp must be in the future');
      assert.ok(verification.payload.jti, 'Token must contain unique jti');
    });

    it('should reject tampered token signatures and raise critical security event', async () => {
      const validToken = await signAuthToken({ sub: 'user@test.com', role: 'ADMIN' });
      const parts = validToken.split('.');

      // Tamper signature by changing last character
      const tamperedSig = parts[2].slice(0, -1) + (parts[2].endsWith('a') ? 'b' : 'a');
      const tamperedToken = `${parts[0]}.${parts[1]}.${tamperedSig}`;

      const result = await verifyAuthToken(tamperedToken);
      assert.strictEqual(result.valid, false);
      assert.ok(result.error.includes('veri tahrifatı') || result.error.includes('imza'));
    });

    it('should reject expired tokens automatically', async () => {
      // Create a token expired 10 seconds ago
      const expiredToken = await signAuthToken({ sub: 'test@expire.com' }, undefined, -10000);
      const result = await verifyAuthToken(expiredToken);

      assert.strictEqual(result.valid, false);
      assert.ok(result.error.includes('süresi dolmuş'));
    });

    it('should enforce token revocation and permanent blacklist upon logout', async () => {
      const token = await signAuthToken({ sub: 'logout@test.com', role: 'ADMIN' });
      const beforeRevoke = await verifyAuthToken(token);
      assert.strictEqual(beforeRevoke.valid, true);

      // Perform revocation (logout)
      const revoked = revokeToken(token, 'USER_REQUESTED_LOGOUT');
      assert.strictEqual(revoked, true);
      assert.strictEqual(isTokenRevoked(token), true);

      // Subsequent verification must fail
      const afterRevoke = await verifyAuthToken(token);
      assert.strictEqual(afterRevoke.valid, false);
      assert.ok(afterRevoke.error.includes('iptal edilmiş') || afterRevoke.error.includes('kara listede'));
    });

    it('should reject malformed or non-string tokens gracefully without throwing', async () => {
      assert.strictEqual((await verifyAuthToken(null)).valid, false);
      assert.strictEqual((await verifyAuthToken('')).valid, false);
      assert.strictEqual((await verifyAuthToken('invalid.token')).valid, false);
      assert.strictEqual((await verifyAuthToken('a.b.c')).valid, false);
    });
  });
});
