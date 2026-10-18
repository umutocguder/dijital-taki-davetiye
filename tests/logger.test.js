/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { TelemetryLogger, scrubSensitiveData, toFirestoreFields } from '../src/telemetry/logger.js';
import { FIREBASE_ECOSYSTEM_CONFIG } from '../src/telemetry/firebaseConfig.js';

test('FIREBASE_ECOSYSTEM_CONFIG targets umutocgdr@gmail.com and hopem-software-cloud', () => {
  assert.equal(FIREBASE_ECOSYSTEM_CONFIG.account, 'umutocgdr@gmail.com');
  assert.equal(FIREBASE_ECOSYSTEM_CONFIG.projectId, 'hopem-software-cloud');
});

test('scrubSensitiveData redacts sensitive keys, TCKN and credit card numbers', () => {
  const sensitivePayload = {
    username: 'weddingguest',
    password: 'supersecretpassword123',
    token: 'jwt-token-xyz',
    userTckn: '12345678901',
    payment: {
      creditCard: '4543 1234 5678 9012',
      cvv: '123',
      description: 'Gold gift sent by guest with TCKN 23456789012'
    }
  };

  const scrubbed = scrubSensitiveData(sensitivePayload);
  assert.equal(scrubbed.username, 'weddingguest');
  assert.equal(scrubbed.password, '***REDACTED***');
  assert.equal(scrubbed.token, '***REDACTED***');
  assert.equal(scrubbed.payment.cvv, '***REDACTED***');
  assert.equal(scrubbed.payment.creditCard, '***REDACTED***');
  assert.equal(scrubbed.payment.description.includes('***TCKN_REDACTED***'), true);
});

test('toFirestoreFields correctly maps JavaScript types to Firestore REST types', () => {
  const sample = {
    title: 'Digital Gold Gift Sent',
    grams: 2.5,
    giftCount: 1,
    verified: true,
    deletedReason: null,
    metadata: { denomination: 'Ceyrek' }
  };

  const fields = toFirestoreFields(sample);
  assert.equal(fields.title.stringValue, 'Digital Gold Gift Sent');
  assert.equal(fields.grams.doubleValue, 2.5);
  assert.equal(fields.giftCount.integerValue, '1');
  assert.equal(fields.verified.booleanValue, true);
  assert.equal(fields.deletedReason.nullValue, null);
  assert.ok(fields.metadata.stringValue.includes('Ceyrek'));
});

test('TelemetryLogger handles multi-level logging and buffer rolling', () => {
  const logger = new TelemetryLogger({ appName: 'taki-test' });

  const infoLog = logger.info('Invitation opened', { guestId: 'gst-101' });
  assert.equal(infoLog.level, 'INFO');
  assert.equal(infoLog.targetCollection, 'app_logs');

  const secLog = logger.security('Admin login attempt', { ip: '127.0.0.1' });
  assert.equal(secLog.level, 'SECURITY');
  assert.equal(secLog.targetCollection, 'security_audit_logs');

  const crashLog = logger.crash('Wax seal animation failed');
  assert.equal(crashLog.level, 'CRASH');
  assert.equal(crashLog.targetCollection, 'crash_logs');

  const teleLog = logger.telemetry('wax_seal_opened', { durationMs: 450 });
  assert.equal(teleLog.level, 'TELEMETRY');
  assert.equal(teleLog.targetCollection, 'telemetry_logs');

  const visLog = logger.visitor('invitation_view', { source: 'whatsapp' });
  assert.equal(visLog.level, 'VISITOR');
  assert.equal(visLog.targetCollection, 'visitor_logs');

  const perfLog = logger.performance('template_switch_time', 25);
  assert.equal(perfLog.level, 'PERF');

  assert.equal(logger.inMemoryBuffer.length, 6);
  assert.equal(logger.getRecentLogs(3).length, 3);

  logger.clearLogs();
  assert.equal(logger.inMemoryBuffer.length, 0);
});
