/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11 Hopem Software Proprietary License.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  generateDataBackup,
  restoreLatestBackup,
  BACKUP_DIR,
  LATEST_BACKUP_FILE,
  ROLLING_LOG_FILE,
  MAX_BACKUP_LOG_ENTRIES,
} from '../src/backupService.js';

describe('Rule 17 Autonomous Backup Engine Tests', () => {
  it('should generate a valid timestamped JSON backup snapshot', () => {
    const result = generateDataBackup();

    assert.strictEqual(result.success, true);
    assert.ok(result.snapshotFile, 'Snapshot file path must be provided');
    assert.ok(fs.existsSync(result.snapshotFile), 'Snapshot file must exist on disk');

    const content = JSON.parse(fs.readFileSync(result.snapshotFile, 'utf-8'));
    assert.strictEqual(content.metadata.project, 'dijital-taki-davetiye');
    assert.strictEqual(content.metadata.standard, 'Rule 17 Autonomous Backup Standard');
    assert.strictEqual(content.metadata.author, '11hopem <umutocgdr@gmail.com>');
    assert.ok(Array.isArray(content.data.takilar), 'Gifts array must be present');
    assert.ok(Array.isArray(content.data.rsvpList), 'RSVP list array must be present');
    assert.ok(content.data.stats, 'Gifts stats must be present');
    assert.ok(content.data.rsvpStats, 'RSVP stats must be present');
  });

  it('should create and maintain latest stable pointer (taki_latest_backup.json)', () => {
    generateDataBackup();

    assert.ok(fs.existsSync(LATEST_BACKUP_FILE), 'Latest backup file pointer must exist');
    const latestContent = JSON.parse(fs.readFileSync(LATEST_BACKUP_FILE, 'utf-8'));

    assert.strictEqual(latestContent.metadata.project, 'dijital-taki-davetiye');
    assert.ok(latestContent.metadata.backupId.startsWith('taki-backup-'));
  });

  it('should calculate valid SHA-256 checksum and log in rolling registry', () => {
    const result = generateDataBackup();

    assert.ok(result.sha256, 'SHA-256 hash must be returned');
    assert.strictEqual(result.sha256.length, 64, 'SHA-256 hex string must be 64 characters long');

    // Verify hash against file content
    const rawContent = fs.readFileSync(result.snapshotFile);
    const computedHash = crypto.createHash('sha256').update(rawContent).digest('hex');
    assert.strictEqual(result.sha256, computedHash, 'Checksum must match actual file hash');

    // Check rolling log file
    assert.ok(fs.existsSync(ROLLING_LOG_FILE), 'Rolling log file must exist');
    const logs = JSON.parse(fs.readFileSync(ROLLING_LOG_FILE, 'utf-8'));
    assert.ok(Array.isArray(logs), 'Rolling logs must be an array');
    assert.ok(logs.length >= 1, 'Rolling logs must contain at least 1 entry');
    assert.ok(logs.length <= MAX_BACKUP_LOG_ENTRIES, `Logs cannot exceed ${MAX_BACKUP_LOG_ENTRIES}`);

    const lastEntry = logs[logs.length - 1];
    assert.strictEqual(lastEntry.sha256, result.sha256);
  });

  it('should restore latest backup reliably without data corruption', () => {
    generateDataBackup();

    const restoredData = restoreLatestBackup();
    assert.ok(restoredData, 'Restored data must not be null');
    assert.ok(Array.isArray(restoredData.takilar), 'Restored data must contain gifts array');
    assert.ok(Array.isArray(restoredData.rsvpList), 'Restored data must contain rsvpList');
    assert.ok(restoredData.stats.totalGifts > 0, 'Restored gifts count must be greater than zero');
  });
});
