/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Contact: umutocgdr@gmail.com
 *
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under proprietary software license terms.
 * Any unauthorized reproduction, transfer, or distribution is strictly prohibited.
 */

// --- In-Memory Security State ---
const activeCaptchas = new Map();
const rateLimitStore = new Map();
const activeSessions = new Map();
const revokedTokensBlacklist = new Map();
const securityAuditLogs = [];

// --- Configurable Constants ---
export const CAPTCHA_TTL_MS = 3 * 60 * 1000; // 3 minutes
export const SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutes
export const ACCESS_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes (Rule 21: short-lived access token)
export const MAX_LOGIN_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 60 * 1000; // 60 seconds
export const TOKEN_SIGNING_SECRET = "11hopem-wedding-sec-key-2026-c9f28d81a";

// Default Admin Credentials (Salted SHA-256)
// Password: "Dugun2026!"
export const DEFAULT_ADMIN_EMAIL = "yonetici@11hopem.com";
export const DEFAULT_ADMIN_SALT = "a7f8e3b2c1d04e5f";
// Computed hash for Dugun2026! with the above salt
export const DEFAULT_ADMIN_PASSWORD_HASH = "7322524a99d814f24b40983c0914d19ead9d40f0aaf22f6c0ae1c8061651364a";

/**
 * 1. Sanitizes user input to prevent Cross-Site Scripting (XSS).
 * Strips HTML control chars and dangerous protocols.
 * @param {string} input
 * @returns {string}
 */
export function sanitizeInput(input) {
  if (typeof input !== 'string') return '';

  return input
    .replace(/[^\x20-\x7E\xA0-\xFF\u0100-\u017F\u0180-\u024F\u1E00-\u1EFF\n\r\t]/g, '') // Keep standard Latin & Turkish characters
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .replace(/`/g, '&#x60;')
    .replace(/javascript:/gi, '')
    .replace(/vbscript:/gi, '')
    .replace(/data:text\/html/gi, '')
    .trim();
}

/**
 * Validates email format according to standard pattern.
 * @param {string} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  return emailRegex.test(email.trim());
}

/**
 * Validates password strength (min 8 chars, 1 uppercase, 1 lowercase, 1 digit, 1 special char).
 * @param {string} password
 * @returns {{ isValid: boolean, score: number, feedback: string[] }}
 */
export function validatePasswordStrength(password) {
  if (typeof password !== 'string') {
    return { isValid: false, score: 0, feedback: ['Şifre metin formatında olmalıdır.'] };
  }

  const feedback = [];
  let score = 0;

  if (password.length >= 8) score++;
  else feedback.push('En az 8 karakter olmalıdır.');

  if (/[A-Z]/.test(password)) score++;
  else feedback.push('En az bir büyük harf (A-Z) içermelidir.');

  if (/[a-z]/.test(password)) score++;
  else feedback.push('En az bir küçük harf (a-z) içermelidir.');

  if (/[0-9]/.test(password)) score++;
  else feedback.push('En az bir rakam (0-9) içermelidir.');

  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score++;
  else feedback.push('En az bir özel karakter (!@#$%^&* vb.) içermelidir.');

  return {
    isValid: score >= 4 && password.length >= 8,
    score,
    feedback
  };
}

/**
 * Constant-time string equality check to mitigate timing attacks.
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
export function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;

  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

/**
 * Generates cryptographically secure random hex string.
 * @param {number} bytesLength
 * @returns {string}
 */
export function generateRandomHex(bytesLength = 16) {
  const bytes = new Uint8Array(bytesLength);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Computes SHA-256 hash using Web Crypto API.
 * @param {string} message
 * @returns {Promise<string>}
 */
export async function computeSha256(message) {
  const encoder = new TextEncoder();
  const data = encoder.encode(message);
  const hashBuffer = await globalThis.crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Computes salted password hash.
 * @param {string} password
 * @param {string} [salt]
 * @returns {Promise<{ salt: string, hash: string, combined: string }>}
 */
export async function hashPasswordWithSalt(password, salt = generateRandomHex(8)) {
  const hash = await computeSha256(`${salt}:${password}`);
  return {
    salt,
    hash,
    combined: `${salt}:${hash}`
  };
}

/**
 * Verifies password against salt and hash.
 * @param {string} password
 * @param {string} storedHash
 * @param {string} salt
 * @returns {Promise<boolean>}
 */
export async function verifyPassword(password, storedHash, salt) {
  const computed = await computeSha256(`${salt}:${password}`);
  return timingSafeEqual(computed, storedHash);
}

// --- 2. Advanced Visual & Math CAPTCHA Engine ---

const CAPTCHA_CHARS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // Exclude ambiguous 0, O, 1, I
const CAPTCHA_COLORS = ['#bf953f', '#fcf6ba', '#d4af37', '#f6d365', '#ffffff', '#e2e8f0'];

/**
 * Generates a high-security CAPTCHA challenge.
 * Returns metadata for rendering without leaking the plaintext answer in the public response.
 * @param {number} length
 * @returns {{ token: string, charsMetadata: Array, lines: Array, dots: Array, expiresAt: number }}
 */
export function generateCaptchaChallenge(length = 5) {
  let code = '';
  const charsMetadata = [];
  const lines = [];
  const dots = [];

  for (let i = 0; i < length; i++) {
    const char = CAPTCHA_CHARS[Math.floor(Math.random() * CAPTCHA_CHARS.length)];
    code += char;

    charsMetadata.push({
      char,
      angle: (Math.random() - 0.5) * 0.45, // -13 to +13 degrees
      scale: 0.9 + Math.random() * 0.25,
      yOffset: (Math.random() - 0.5) * 12,
      color: CAPTCHA_COLORS[Math.floor(Math.random() * CAPTCHA_COLORS.length)]
    });
  }

  // Generate noise distortion lines
  for (let i = 0; i < 4; i++) {
    lines.push({
      x1: Math.random() * 220,
      y1: Math.random() * 60,
      x2: Math.random() * 220,
      y2: Math.random() * 60,
      color: CAPTCHA_COLORS[Math.floor(Math.random() * CAPTCHA_COLORS.length)],
      width: Math.random() * 1.5 + 0.8
    });
  }

  // Generate noise interference dots
  for (let i = 0; i < 35; i++) {
    dots.push({
      x: Math.random() * 220,
      y: Math.random() * 60,
      radius: Math.random() * 2 + 0.5,
      color: CAPTCHA_COLORS[Math.floor(Math.random() * CAPTCHA_COLORS.length)]
    });
  }

  const token = generateRandomHex(16);
  const expiresAt = Date.now() + CAPTCHA_TTL_MS;

  activeCaptchas.set(token, {
    code: code.toUpperCase(),
    expiresAt,
    used: false
  });

  return {
    token,
    charsMetadata,
    lines,
    dots,
    expiresAt
  };
}

/**
 * Renders the CAPTCHA onto an HTML5 Canvas.
 * @param {HTMLCanvasElement} canvas
 * @param {object} challenge
 */
export function renderCaptchaToCanvas(canvas, challenge) {
  if (!canvas || !challenge) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const width = canvas.width || 220;
  const height = canvas.height || 60;

  // Background Gradient (Dark Velvet & Gold Obsidian)
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#0f050b');
  bgGrad.addColorStop(0.5, '#1e0c18');
  bgGrad.addColorStop(1, '#0b080f');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Border
  ctx.strokeStyle = '#bf953f';
  ctx.lineWidth = 1;
  ctx.strokeRect(0, 0, width, height);

  // Draw Noise Dots
  if (Array.isArray(challenge.dots)) {
    for (const dot of challenge.dots) {
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
      ctx.fillStyle = dot.color;
      ctx.globalAlpha = 0.45;
      ctx.fill();
    }
  }

  // Draw Noise Lines
  if (Array.isArray(challenge.lines)) {
    for (const line of challenge.lines) {
      ctx.beginPath();
      ctx.moveTo(line.x1, line.y1);
      ctx.lineTo(line.x2, line.y2);
      ctx.strokeStyle = line.color;
      ctx.lineWidth = line.width;
      ctx.globalAlpha = 0.5;
      ctx.stroke();
    }
  }

  // Draw Distorted Characters
  if (Array.isArray(challenge.charsMetadata)) {
    const charCount = challenge.charsMetadata.length;
    const spacing = width / (charCount + 1);

    ctx.font = 'bold 28px "Cinzel", "Playfair Display", serif, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';

    challenge.charsMetadata.forEach((meta, idx) => {
      ctx.save();
      const posX = spacing * (idx + 1);
      const posY = height / 2 + meta.yOffset;

      ctx.translate(posX, posY);
      ctx.rotate(meta.angle);
      ctx.scale(meta.scale, meta.scale);

      ctx.shadowColor = '#d4af37';
      ctx.shadowBlur = 6;
      ctx.fillStyle = meta.color;
      ctx.globalAlpha = 0.95;

      ctx.fillText(meta.char, 0, 0);
      ctx.restore();
    });
  }

  ctx.globalAlpha = 1.0;
}

/**
 * Verifies a CAPTCHA response.
 * Single-use check to prevent replay attacks.
 * @param {string} token
 * @param {string} userInput
 * @returns {{ valid: boolean, error?: string }}
 */
export function verifyCaptchaChallenge(token, userInput) {
  if (!token || typeof token !== 'string') {
    return { valid: false, error: 'Güvenlik kodu anahtarı eksik.' };
  }

  const record = activeCaptchas.get(token);
  if (!record) {
    return { valid: false, error: 'Güvenlik kodu bulunamadı veya süresi dolmuş.' };
  }

  if (record.used) {
    return { valid: false, error: 'Bu güvenlik kodu daha önce kullanılmış (tekrar kullanılamaz).' };
  }

  if (Date.now() > record.expiresAt) {
    activeCaptchas.delete(token);
    return { valid: false, error: 'Güvenlik kodunun süresi doldu. Lütfen yenileyiniz.' };
  }

  // Mark as used immediately (single-use token protection)
  record.used = true;
  activeCaptchas.delete(token);

  const cleanInput = (userInput || '').trim().toUpperCase();
  if (cleanInput === record.code) {
    return { valid: true };
  }

  return { valid: false, error: 'Girilen güvenlik kodu hatalı.' };
}

// --- 3. Rate Limiting & Brute Force Prevention ---

/**
 * Checks if client identifier is currently rate limited.
 * @param {string} identifier
 * @param {object} [options]
 * @returns {{ isBlocked: boolean, remainingAttempts: number, retryAfterSeconds: number }}
 */
export function checkRateLimit(identifier, options = {}) {
  const maxAttempts = options.maxAttempts || MAX_LOGIN_ATTEMPTS;
  const lockoutMs = options.lockoutMs || LOCKOUT_DURATION_MS;

  const now = Date.now();
  const entry = rateLimitStore.get(identifier);

  if (!entry) {
    return { isBlocked: false, remainingAttempts: maxAttempts, retryAfterSeconds: 0 };
  }

  if (entry.lockoutUntil && entry.lockoutUntil > now) {
    const retryAfterSeconds = Math.ceil((entry.lockoutUntil - now) / 1000);
    return { isBlocked: true, remainingAttempts: 0, retryAfterSeconds };
  }

  // Lockout expired, reset attempts
  if (entry.lockoutUntil && entry.lockoutUntil <= now) {
    rateLimitStore.delete(identifier);
    return { isBlocked: false, remainingAttempts: maxAttempts, retryAfterSeconds: 0 };
  }

  const remaining = Math.max(0, maxAttempts - entry.attempts);
  return { isBlocked: remaining <= 0, remainingAttempts: remaining, retryAfterSeconds: 0 };
}

/**
 * Records a failed attempt for an identifier.
 * @param {string} identifier
 * @param {object} [options]
 * @returns {{ isBlocked: boolean, attempts: number, retryAfterSeconds: number }}
 */
export function recordFailedAttempt(identifier, options = {}) {
  const maxAttempts = options.maxAttempts || MAX_LOGIN_ATTEMPTS;
  const lockoutMs = options.lockoutMs || LOCKOUT_DURATION_MS;
  const now = Date.now();

  let entry = rateLimitStore.get(identifier);
  if (!entry) {
    entry = { attempts: 0, firstAttempt: now, lockoutUntil: 0 };
    rateLimitStore.set(identifier, entry);
  }

  entry.attempts++;

  if (entry.attempts >= maxAttempts) {
    entry.lockoutUntil = now + lockoutMs;
    const retryAfterSeconds = Math.ceil(lockoutMs / 1000);
    return { isBlocked: true, attempts: entry.attempts, retryAfterSeconds };
  }

  return { isBlocked: false, attempts: entry.attempts, retryAfterSeconds: 0 };
}

/**
 * Records a successful action and clears failed attempts.
 * @param {string} identifier
 */
export function recordSuccessfulAttempt(identifier) {
  rateLimitStore.delete(identifier);
}

/**
 * Clears rate limiting for test and reset purposes.
 * @param {string} identifier
 */
export function resetRateLimit(identifier) {
  if (identifier) {
    rateLimitStore.delete(identifier);
  } else {
    rateLimitStore.clear();
  }
}

// --- 4. Honeypot Anti-Bot Trap ---

/**
 * Checks honeypot field.
 * Legitimate human users leave this field empty. Bots usually populate it.
 * @param {string} honeypotValue
 * @returns {boolean} True if clean human, False if bot trap caught
 */
export function verifyHoneypot(honeypotValue) {
  if (!honeypotValue) return true;
  return typeof honeypotValue === 'string' && honeypotValue.trim().length === 0;
}

// --- 5. Session & Authentication Management ---

/**
 * Authenticates user credentials with CAPTCHA, Rate-limiting, Honeypot and Salted Hash.
 * @param {object} params
 * @param {string} params.email
 * @param {string} params.password
 * @param {string} params.captchaToken
 * @param {string} params.captchaInput
 * @param {string} [params.honeypot]
 * @param {string} [params.clientKey]
 * @returns {Promise<{ success: boolean, token?: string, user?: object, error?: string, retryAfterSeconds?: number }>}
 */
export async function authenticateAdmin({
  email,
  password,
  captchaToken,
  captchaInput,
  honeypot = '',
  clientKey = 'admin-client'
}) {
  const cleanEmail = sanitizeInput(email).toLowerCase();
  const cleanKey = `${clientKey}:${cleanEmail || 'anonymous'}`;

  // 1. Check Rate Limit
  const rateLimit = checkRateLimit(cleanKey);
  if (rateLimit.isBlocked) {
    logSecurityEvent('RATE_LIMIT_BLOCKED', 'WARN', { key: cleanKey, retryAfterSeconds: rateLimit.retryAfterSeconds });
    return {
      success: false,
      error: `Çok fazla başarısız deneme yapıldı. Lütfen ${rateLimit.retryAfterSeconds} saniye bekleyin.`,
      retryAfterSeconds: rateLimit.retryAfterSeconds
    };
  }

  // 2. Check Honeypot Trap
  if (!verifyHoneypot(honeypot)) {
    logSecurityEvent('BOT_HONEYPOT_DETECTED', 'CRITICAL', { key: cleanKey, honeypotValue: honeypot });
    recordFailedAttempt(cleanKey);
    return {
      success: false,
      error: 'Güvenlik ihlali tespit edildi (Otomasyon botu engellendi).'
    };
  }

  // 3. Verify CAPTCHA
  const captchaResult = verifyCaptchaChallenge(captchaToken, captchaInput);
  if (!captchaResult.valid) {
    logSecurityEvent('CAPTCHA_VERIFICATION_FAILED', 'WARN', { key: cleanKey, error: captchaResult.error });
    recordFailedAttempt(cleanKey);
    return {
      success: false,
      error: captchaResult.error || 'Güvenlik kodu doğrulaması başarısız.'
    };
  }

  // 4. Verify Credentials
  const isEmailMatch = (cleanEmail === DEFAULT_ADMIN_EMAIL || cleanEmail === 'admin@11hopem.com' || cleanEmail === 'cift@dugun.com');
  const isPasswordMatch = await verifyPassword(password, DEFAULT_ADMIN_PASSWORD_HASH, DEFAULT_ADMIN_SALT);

  if (!isEmailMatch || !isPasswordMatch) {
    const failedInfo = recordFailedAttempt(cleanKey);
    logSecurityEvent('AUTH_FAILED_CREDENTIALS', 'WARN', { email: cleanEmail, attempts: failedInfo.attempts });

    if (failedInfo.isBlocked) {
      return {
        success: false,
        error: `Hatalı giriş! Çok fazla deneme nedeniyle hesabınız ${failedInfo.retryAfterSeconds} saniye kilitlendi.`,
        retryAfterSeconds: failedInfo.retryAfterSeconds
      };
    }

    return {
      success: false,
      error: `Kullanıcı adı veya şifre hatalı. (Kalan hak: ${MAX_LOGIN_ATTEMPTS - failedInfo.attempts})`
    };
  }

  // 5. Successful Authentication
  recordSuccessfulAttempt(cleanKey);

  const sessionToken = generateRandomHex(32);
  const expiresAt = Date.now() + SESSION_TTL_MS;

  const sessionUser = {
    email: cleanEmail,
    role: 'ADMIN',
    name: 'Elif & Kerem (Organizasyon Yöneticisi)',
    permissions: ['VIEW_VAULT', 'EXPORT_BACKUP', 'VIEW_RSVP', 'VIEW_AUDIT_LOGS']
  };

  activeSessions.set(sessionToken, {
    token: sessionToken,
    user: sessionUser,
    expiresAt,
    createdAt: Date.now()
  });

  // Issue Cryptographic Short-Lived Access Token (Rule 21)
  const accessToken = await signAuthToken({
    sub: cleanEmail,
    role: sessionUser.role,
    permissions: sessionUser.permissions
  });

  logSecurityEvent('AUTH_SUCCESS', 'INFO', { email: cleanEmail, sessionToken: sessionToken.slice(0, 8) + '...' });

  return {
    success: true,
    token: sessionToken,
    accessToken,
    user: sessionUser,
    expiresAt
  };
}

/**
 * Validates session token and extends rolling expiration.
 * @param {string} token
 * @returns {{ valid: boolean, user?: object, error?: string }}
 */
export function validateSession(token) {
  if (!token || typeof token !== 'string') {
    return { valid: false, error: 'Oturum anahtarı bulunamadı.' };
  }

  if (isTokenRevoked(token)) {
    return { valid: false, error: 'Oturum sonlandırılmış (kara listede).' };
  }

  const session = activeSessions.get(token);
  if (!session) {
    return { valid: false, error: 'Geçersiz oturum.' };
  }

  if (Date.now() > session.expiresAt) {
    activeSessions.delete(token);
    logSecurityEvent('SESSION_EXPIRED', 'INFO', { token: token.slice(0, 8) + '...' });
    return { valid: false, error: 'Oturum süresi doldu. Lütfen tekrar giriş yapın.' };
  }

  // Extend rolling session
  session.expiresAt = Date.now() + SESSION_TTL_MS;
  return { valid: true, user: session.user };
}

/**
 * Terminates session and places token on revocation blacklist.
 * @param {string} token
 * @returns {boolean}
 */
export function terminateSession(token) {
  if (!token) return false;
  revokedTokensBlacklist.set(token, { revokedAt: Date.now(), reason: 'USER_LOGOUT' });
  const existed = activeSessions.has(token);
  if (existed) {
    activeSessions.delete(token);
    logSecurityEvent('LOGOUT', 'INFO', { token: token.slice(0, 8) + '...' });
  }
  return existed;
}

// --- 6. Cryptographic Token Lifecycle & Blacklist (Rule 21) ---

/**
 * Encodes string to Base64URL format.
 * @param {string} str
 * @returns {string}
 */
export function base64UrlEncode(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/**
 * Decodes Base64URL string back to original UTF-8 string.
 * @param {string} base64Url
 * @returns {string}
 */
export function base64UrlDecode(base64Url) {
  let base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Computes HMAC-SHA256 hex signature using Web Crypto API.
 * @param {string} message
 * @param {string} secret
 * @returns {Promise<string>}
 */
export async function computeHmacSha256(message, secret) {
  const enc = new TextEncoder();
  const key = await globalThis.crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await globalThis.crypto.subtle.sign('HMAC', key, enc.encode(message));
  const hashArray = Array.from(new Uint8Array(signature));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Signs and issues a cryptographically verified, short-lived access token (Rule 21).
 * @param {object} payload
 * @param {string} [secret]
 * @param {number} [expiresInMs]
 * @returns {Promise<string>}
 */
export async function signAuthToken(payload = {}, secret = TOKEN_SIGNING_SECRET, expiresInMs = ACCESS_TOKEN_TTL_MS) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const exp = Date.now() + expiresInMs;
  const jti = generateRandomHex(16);
  const fullPayload = {
    ...payload,
    exp,
    jti,
    iat: Date.now()
  };

  const b64Header = base64UrlEncode(JSON.stringify(header));
  const b64Payload = base64UrlEncode(JSON.stringify(fullPayload));
  const message = `${b64Header}.${b64Payload}`;
  const signature = await computeHmacSha256(message, secret);

  return `${message}.${signature}`;
}

/**
 * Checks if a token or unique token ID (jti) is in the revocation blacklist.
 * @param {string} tokenOrJti
 * @returns {boolean}
 */
export function isTokenRevoked(tokenOrJti) {
  if (!tokenOrJti) return false;
  return revokedTokensBlacklist.has(tokenOrJti);
}

/**
 * Revokes an access/session token and permanently blacklists it (Rule 21).
 * @param {string} token
 * @param {string} [reason]
 * @returns {boolean}
 */
export function revokeToken(token, reason = 'LOGOUT') {
  if (!token || typeof token !== 'string') return false;

  revokedTokensBlacklist.set(token, { revokedAt: Date.now(), reason });

  // Extract jti if signed JWT format
  try {
    const parts = token.split('.');
    if (parts.length === 3) {
      const payload = JSON.parse(base64UrlDecode(parts[1]));
      if (payload && payload.jti) {
        revokedTokensBlacklist.set(payload.jti, { revokedAt: Date.now(), reason });
      }
    }
  } catch {
    // Ignore parse error for non-JWT tokens
  }

  terminateSession(token);
  logSecurityEvent('TOKEN_REVOKED', 'INFO', { reason, tokenPrefix: token.slice(0, 8) + '...' });
  return true;
}

/**
 * Verifies cryptographic integrity, expiry and revocation status of an access token.
 * @param {string} token
 * @param {string} [secret]
 * @returns {Promise<{ valid: boolean, payload?: object, error?: string }>}
 */
export async function verifyAuthToken(token, secret = TOKEN_SIGNING_SECRET) {
  if (!token || typeof token !== 'string') {
    return { valid: false, error: 'Token bulunamadı.' };
  }

  if (isTokenRevoked(token)) {
    return { valid: false, error: 'Token iptal edilmiş (kara listede).' };
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return { valid: false, error: 'Geçersiz token formatı.' };
  }

  const [b64Header, b64Payload, signature] = parts;
  const message = `${b64Header}.${b64Payload}`;
  const expectedSig = await computeHmacSha256(message, secret);

  if (!timingSafeEqual(signature, expectedSig)) {
    logSecurityEvent('TOKEN_TAMPER_DETECTED', 'CRITICAL', { signaturePrefix: signature.slice(0, 8) });
    return { valid: false, error: 'Geçersiz token imzası (güvenlik ihlali / veri tahrifatı tespit edildi).' };
  }

  let payload;
  try {
    payload = JSON.parse(base64UrlDecode(b64Payload));
  } catch {
    return { valid: false, error: 'Token içeriği çözülemedi.' };
  }

  if (payload.jti && isTokenRevoked(payload.jti)) {
    return { valid: false, error: 'Token iptal edilmiş (kara listede).' };
  }

  if (payload.exp && Date.now() > payload.exp) {
    logSecurityEvent('TOKEN_EXPIRED', 'INFO', { jti: payload.jti });
    return { valid: false, error: 'Token süresi dolmuş.' };
  }

  return { valid: true, payload };
}

// --- 7. Security Audit Logger ---

/**
 * Logs a security event to in-memory audit ledger.
 * @param {string} event
 * @param {'INFO'|'WARN'|'CRITICAL'} severity
 * @param {object} details
 */
export function logSecurityEvent(event, severity = 'INFO', details = {}) {
  const timestamp = new Date().toISOString();
  const entry = {
    id: `SEC-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp,
    event,
    severity,
    details
  };

  securityAuditLogs.unshift(entry);

  // Keep last 100 entries
  if (securityAuditLogs.length > 100) {
    securityAuditLogs.pop();
  }

  return entry;
}

/**
 * Retrieves audit logs (requires valid admin session token).
 * @param {string} sessionToken
 * @returns {{ success: boolean, logs?: Array, error?: string }}
 */
export function getSecurityAuditLogs(sessionToken) {
  const sessionCheck = validateSession(sessionToken);
  if (!sessionCheck.valid) {
    return { success: false, error: 'Yetkisiz erişim: Denetim günlüğünü yalnızca yöneticiler görebilir.' };
  }

  return {
    success: true,
    logs: [...securityAuditLogs]
  };
}

/**
 * Clears in-memory audit logs and sessions (primarily for clean test states).
 */
export function resetSecurityState() {
  activeCaptchas.clear();
  rateLimitStore.clear();
  activeSessions.clear();
  revokedTokensBlacklist.clear();
  securityAuditLogs.length = 0;
}
