/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11 Hopem Software Proprietary License.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  FIREBASE_CONFIG,
  FirebaseMetricsTracker,
  toFirestoreFields,
  sendToFirestoreRest
} from '../src/firebaseMetrics.js';

describe('Rule 18 Firebase Metrics & Telemetry Tests', () => {
  it('should have valid Firebase project configuration for 11hopem Software Cloud', () => {
    assert.strictEqual(FIREBASE_CONFIG.projectId, 'hopem-software-cloud');
    assert.strictEqual(FIREBASE_CONFIG.projectNumber, '691994382715');
    assert.strictEqual(FIREBASE_CONFIG.appId, '1:691994382715:web:e2124c561fffcadb232dde');
    assert.ok(FIREBASE_CONFIG.apiKey.startsWith('AIzaSy'));
  });

  it('should initialize gracefully in non-browser Node.js runtime', () => {
    const tracker = new FirebaseMetricsTracker();
    const result = tracker.init();
    assert.strictEqual(result, true);
    assert.strictEqual(tracker.initialized, true);
  });

  it('should convert JavaScript objects to Firestore REST field format accurately', () => {
    const payload = {
      event: 'user_action',
      count: 42,
      price: 199.99,
      isVerified: true,
      notes: null
    };

    const fields = toFirestoreFields(payload);
    assert.deepStrictEqual(fields.event, { stringValue: 'user_action' });
    assert.deepStrictEqual(fields.count, { integerValue: '42' });
    assert.deepStrictEqual(fields.price, { doubleValue: 199.99 });
    assert.deepStrictEqual(fields.isVerified, { booleanValue: true });
    assert.deepStrictEqual(fields.notes, { nullValue: null });
  });

  it('should record page view events with expected metadata', () => {
    const tracker = new FirebaseMetricsTracker();
    const event = tracker.trackPageView('Digital Wedding & Invitation');

    assert.strictEqual(event.event, 'page_view');
    assert.strictEqual(event.page_title, 'Digital Wedding & Invitation');
    assert.strictEqual(event.projectId, 'hopem-software-cloud');
    assert.ok(event.timestamp);
  });

  it('should record wax seal envelope opening interaction', () => {
    const tracker = new FirebaseMetricsTracker();
    const event = tracker.trackWaxSealOpened();

    assert.strictEqual(event.event, 'wax_seal_opened');
    assert.strictEqual(event.interaction, 'envelope_unsealed');
  });

  it('should record taki catalog selection events', () => {
    const tracker = new FirebaseMetricsTracker();
    const event = tracker.trackTakiCatalogSelected('ceyrek-altin', 'Quarter Gold', 5350);

    assert.strictEqual(event.event, 'taki_catalog_selected');
    assert.strictEqual(event.item_id, 'ceyrek-altin');
    assert.strictEqual(event.value, 5350);
    assert.strictEqual(event.currency, 'TRY');
  });

  it('should record taki gift sent conversion events', () => {
    const tracker = new FirebaseMetricsTracker();
    const event = tracker.trackTakiGiftSent('tam-altin', 'Full Gold', 21400, false, true);

    assert.strictEqual(event.event, 'taki_gift_sent');
    assert.strictEqual(event.item_id, 'tam-altin');
    assert.strictEqual(event.value, 21400);
    assert.strictEqual(event.is_private, false);
    assert.strictEqual(event.has_message, true);
  });

  it('should record RSVP submission events with attendance and guest counts', () => {
    const tracker = new FirebaseMetricsTracker();
    const event = tracker.trackRsvpSubmitted('attending', 3, 1, 'vegetarian');

    assert.strictEqual(event.event, 'rsvp_submitted');
    assert.strictEqual(event.rsvp_status, 'attending');
    assert.strictEqual(event.guest_count, 3);
    assert.strictEqual(event.children_count, 1);
    assert.strictEqual(event.dietary_choice, 'vegetarian');
  });

  it('should record personalized link generation and WhatsApp share clicks', () => {
    const tracker = new FirebaseMetricsTracker();
    const linkEvent = tracker.trackPersonalizedLinkGenerated('Dr. Selim Yilmaz');
    const shareEvent = tracker.trackWhatsAppShare('personalized_invite');

    assert.strictEqual(linkEvent.event, 'personalized_link_generated');
    assert.ok(linkEvent.guest_name_length > 0);

    assert.strictEqual(shareEvent.event, 'whatsapp_share_clicked');
    assert.strictEqual(shareEvent.channel, 'whatsapp');
    assert.strictEqual(shareEvent.recipient_type, 'personalized_invite');
  });

  it('should record invitation template switches in design studio', () => {
    const tracker = new FirebaseMetricsTracker();
    const event = tracker.trackTemplateChanged('royal-velvet', 'Royal Velvet');

    assert.strictEqual(event.event, 'invitation_template_changed');
    assert.strictEqual(event.template_id, 'royal-velvet');
  });

  it('should record security audit logs and visitor logs', () => {
    const tracker = new FirebaseMetricsTracker();
    const secEvent = tracker.trackSecurityAudit('CAPTCHA_VERIFIED', 'INFO', { ip: '127.0.0.1' });
    const visEvent = tracker.trackVisitor('VISITOR_PAGE_ENTER', { section: 'hero' });
    const appEvent = tracker.trackAppLog('WARN', 'Slow network detected');

    assert.strictEqual(secEvent.event, 'CAPTCHA_VERIFIED');
    assert.strictEqual(secEvent.severity, 'INFO');
    assert.strictEqual(visEvent.event, 'VISITOR_PAGE_ENTER');
    assert.strictEqual(visEvent.section, 'hero');
    assert.strictEqual(appEvent.event, 'APP_WARN');
    assert.strictEqual(appEvent.logLevel, 'WARN');
  });

  it('should maintain rolling queue and allow retrieving recent events', () => {
    const tracker = new FirebaseMetricsTracker();
    tracker.trackEvent('test_event_1');
    tracker.trackEvent('test_event_2');

    const recent = tracker.getRecentEvents(5);
    assert.ok(recent.length >= 2);
    assert.strictEqual(recent[recent.length - 1].event, 'test_event_2');
  });

  it('should return false gracefully if fetch is unavailable or config is invalid', async () => {
    const result = await sendToFirestoreRest('telemetry_logs', { event: 'test' }, null);
    assert.strictEqual(result, false);
  });
});
