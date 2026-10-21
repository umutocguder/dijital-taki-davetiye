/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

describe('Site DOM, Branding, SEO & Legal Compliance Tests', () => {
  const indexPath = path.join(rootDir, 'index.html');
  const indexHtml = fs.readFileSync(indexPath, 'utf-8');

  it('should have valid HTML5 markup with Turkish language attribute', () => {
    assert.ok(indexHtml.includes('<!DOCTYPE html>'), 'Must have standard HTML5 DOCTYPE');
    assert.ok(indexHtml.includes('<html lang="tr">'), 'Language must be Turkish (tr)');
  });

  it('should include required brand assets and favicons according to Rule 13 & 16', () => {
    // Check favicon links in head
    assert.ok(indexHtml.includes('rel="icon"'), 'Favicon link must exist');
    assert.ok(indexHtml.includes('favicon.svg'), 'Vector SVG favicon must be referenced');
    assert.ok(indexHtml.includes('favicon.ico'), 'Fallback ICO favicon must be referenced');
    assert.ok(indexHtml.includes('apple-touch-icon'), 'Apple touch icon must exist');

    // Check physical asset files exist
    assert.ok(fs.existsSync(path.join(rootDir, 'favicon.svg')), 'Root favicon.svg must exist');
    assert.ok(fs.existsSync(path.join(rootDir, 'favicon.ico')), 'Root favicon.ico must exist');
    assert.ok(fs.existsSync(path.join(rootDir, 'public', 'favicon.svg')), 'public/favicon.svg must exist');
    assert.ok(fs.existsSync(path.join(rootDir, 'public', 'favicon.ico')), 'public/favicon.ico must exist');
    assert.ok(fs.existsSync(path.join(rootDir, 'assets', 'logo.svg')), 'assets/logo.svg must exist');
  });

  it('should satisfy full SEO and Social Sharing standard (Rule 16)', () => {
    assert.ok(indexHtml.includes('<title>'), 'Meta title must exist');
    assert.ok(indexHtml.includes('name="description"'), 'Meta description must exist');
    assert.ok(indexHtml.includes('name="keywords"'), 'Meta keywords must exist');
    assert.ok(indexHtml.includes('name="author" content="11Hopem"'), 'Author must be 11hopem');
    assert.ok(indexHtml.includes('rel="canonical"'), 'Canonical link must exist');

    // OpenGraph
    assert.ok(indexHtml.includes('property="og:title"'), 'OG title must exist');
    assert.ok(indexHtml.includes('property="og:description"'), 'OG description must exist');
    assert.ok(indexHtml.includes('property="og:url"'), 'OG URL must exist');
    assert.ok(indexHtml.includes('property="og:image"'), 'OG image must exist');

    // Twitter card
    assert.ok(indexHtml.includes('name="twitter:card"'), 'Twitter card must exist');

    // Structured Data JSON-LD
    assert.ok(indexHtml.includes('application/ld+json'), 'Schema.org JSON-LD must be present');
    assert.ok(indexHtml.includes('"@type": "Event"'), 'JSON-LD Event schema must be configured');
  });

  it('should satisfy Rule 9 Created by 11hopem attribution and legal compliance', () => {
    assert.ok(indexHtml.toLowerCase().includes('created by 11hopem'), 'Rule 9 attribution must be present');
    assert.ok(indexHtml.includes('11Hopem'), 'Corporate name must be present');
    assert.ok(indexHtml.includes('KVKK Aydınlatma Metni'), 'KVKK privacy notice must be linked');
    assert.ok(indexHtml.includes('Çerez Politikası'), 'Cookie policy must be linked');
  });

  it('should feature complete wedding & gifting interactive sections', () => {
    // Envelope & Wax Seal interactive opener
    assert.ok(indexHtml.includes('wax-seal'), 'Interactive wax seal must exist');
    assert.ok(indexHtml.includes('envelope-wrapper'), 'Envelope container must exist');

    // Live invitation studio
    assert.ok(indexHtml.includes('id="designer-section"'), 'Invitation studio section must exist');
    assert.ok(indexHtml.includes('id="inputBrideName"'), 'Bride name input must exist');
    assert.ok(indexHtml.includes('id="inputGroomName"'), 'Groom name input must exist');

    // Online Takı Merasimi
    assert.ok(indexHtml.includes('id="taki-section"'), 'Takı section must exist');
    assert.ok(indexHtml.includes('id="takiModal"'), 'Takı gifting modal must exist');
    assert.ok(indexHtml.includes('id="takiCatalogGrid"'), 'Gold gifting options must exist');
    assert.ok(indexHtml.includes('id="giftsStream"'), 'Live gifting stream must exist');

    // RSVP / LCV Form
    assert.ok(indexHtml.includes('id="rsvp-section"'), 'LCV section must exist');
    assert.ok(indexHtml.includes('id="rsvpForm"'), 'RSVP interactive form must exist');
    assert.ok(indexHtml.includes('value="attending"'), 'RSVP status options must exist');

    // Personalized invite link builder
    assert.ok(indexHtml.includes('id="share-section"'), 'Personalized invite section must exist');
    assert.ok(indexHtml.includes('id="generateLinkBtn"'), 'Generate invite link button must exist');
    assert.ok(indexHtml.includes('id="whatsappShareBtn"'), 'WhatsApp direct share button must exist');
  });

  it('should have web standards files (robots.txt, sitemap.xml, vercel.json)', () => {
    assert.ok(fs.existsSync(path.join(rootDir, 'robots.txt')), 'robots.txt must exist');
    assert.ok(fs.existsSync(path.join(rootDir, 'sitemap.xml')), 'sitemap.xml must exist');
    assert.ok(fs.existsSync(path.join(rootDir, 'vercel.json')), 'vercel.json must exist');

    const vercelConfig = JSON.parse(fs.readFileSync(path.join(rootDir, 'vercel.json'), 'utf-8'));
    assert.strictEqual(vercelConfig.name, 'dijital-taki-davetiye');
    assert.ok(vercelConfig.headers.length > 0, 'Security headers must be present');
    const headerKeys = vercelConfig.headers[0].headers.map(h => h.key);
    assert.ok(headerKeys.includes('Content-Security-Policy'), 'CSP header must be present in vercel.json');
    assert.ok(headerKeys.includes('Strict-Transport-Security'), 'HSTS header must be present in vercel.json');
  });

  it('should feature enterprise security, login modal, visual CAPTCHA, honeypots and CSP headers', () => {
    // Navigation items
    assert.ok(indexHtml.includes('id="navLoginBtn"'), 'Login button must exist in navbar');
    assert.ok(indexHtml.includes('id="navAdminDashboardBtn"'), 'Admin dashboard button must exist');

    // Login modal and CAPTCHA
    assert.ok(indexHtml.includes('id="loginModal"'), 'Login modal must exist');
    assert.ok(indexHtml.includes('id="adminLoginForm"'), 'Login form must exist');
    assert.ok(indexHtml.includes('id="loginCaptchaCanvas"'), 'Canvas CAPTCHA must exist');
    assert.ok(indexHtml.includes('id="captchaRefreshBtn"'), 'CAPTCHA refresh button must exist');
    assert.ok(indexHtml.includes('id="captchaInput"'), 'CAPTCHA input must exist');

    // Honeypot anti-bot traps
    assert.ok(indexHtml.includes('id="loginHoneypot"'), 'Login honeypot trap must exist');
    assert.ok(indexHtml.includes('id="rsvpHoneypot"'), 'RSVP honeypot trap must exist');
    assert.ok(indexHtml.includes('id="takiHoneypot"'), 'Takı gifting honeypot trap must exist');

    // Admin dashboard & audit logs
    assert.ok(indexHtml.includes('id="adminDashboardModal"'), 'Admin dashboard modal must exist');
    assert.ok(indexHtml.includes('id="adminVaultTable"'), 'Admin vault table must exist');
    assert.ok(indexHtml.includes('id="adminRsvpTable"'), 'Admin RSVP table must exist');
    assert.ok(indexHtml.includes('id="adminAuditTable"'), 'Admin audit log table must exist');
    assert.ok(indexHtml.includes('id="adminExportBackupBtn"'), 'Secure backup export button must exist');

    // CSP meta tag
    assert.ok(indexHtml.includes('http-equiv="Content-Security-Policy"'), 'CSP meta tag must exist in HTML head');
  });

  it('should satisfy 11wedding modern branding, theme toggle and luxury sections', () => {
    assert.ok(indexHtml.includes('11wedding'), '11wedding brand name must be present in HTML');
    assert.ok(indexHtml.includes('id="themeToggleBtn"'), 'Theme switcher toggle button must exist');
    assert.ok(indexHtml.includes('id="features-section"'), 'Why 11wedding features section must exist');
    assert.ok(indexHtml.includes('Mutlu Çiftlerimiz'), 'Testimonials section must exist');
  });
});
