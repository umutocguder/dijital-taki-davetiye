/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Contact: umutocgdr@gmail.com
 *
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under proprietary software license terms.
 * Any unauthorized reproduction, transfer, or distribution is strictly prohibited.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_EVENT,
  TAKI_CATALOG,
  TEMPLATES,
  INITIAL_GIFTS,
  INITIAL_RSVPS,
  calculateTakiStats,
  calculateRsvpStats
} from './invitationData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

export const DATA_DIR = path.join(ROOT_DIR, 'data');
export const BACKUP_DIR = path.join(DATA_DIR, 'backups');
export const LATEST_BACKUP_PATH = path.join(BACKUP_DIR, 'taki_latest_backup.json');
export const CHECKSUM_LOG_PATH = path.join(BACKUP_DIR, 'taki_checksums.json');

export const LATEST_BACKUP_FILE = LATEST_BACKUP_PATH;
export const ROLLING_LOG_FILE = CHECKSUM_LOG_PATH;
export const MAX_BACKUP_LOG_ENTRIES = 30;

export function createTakiBackup(customEvent = null, customGifts = null, customRsvps = null) {
  const event = customEvent || DEFAULT_EVENT;
  const gifts = customGifts || INITIAL_GIFTS;
  const rsvps = customRsvps || INITIAL_RSVPS;

  const takiStats = calculateTakiStats(gifts);
  const rsvpStats = calculateRsvpStats(rsvps);

  const payload = {
    version: '1.0.0',
    app: 'Digital Gifting & Invitation Platform',
    timestamp: new Date().toISOString(),
    metadata: {
      project: 'dijital-taki-davetiye',
      standard: 'Rule 17 Autonomous Backup Standard',
      author: '11hopem <umutocgdr@gmail.com>',
      backupId: `taki-backup-${Date.now()}`
    },
    data: {
      event,
      takilar: gifts,
      rsvpList: rsvps,
      stats: takiStats,
      rsvpStats: rsvpStats,
      catalog: TAKI_CATALOG,
      templates: TEMPLATES
    },
    event,
    counts: {
      catalogItems: TAKI_CATALOG.length,
      templates: TEMPLATES.length,
      gifts: gifts.length,
      rsvps: rsvps.length
    },
    stats: {
      taki: takiStats,
      rsvp: rsvpStats
    },
    catalog: TAKI_CATALOG,
    templates: TEMPLATES,
    gifts,
    rsvps
  };

  const rawJson = JSON.stringify(payload, null, 2);

  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }

  const sha256 = crypto.createHash('sha256').update(rawJson).digest('hex');
  const dateStr = new Date().toISOString().replace(/[:.]/g, '-');
  const timestampedPath = path.join(BACKUP_DIR, `taki_backup_${dateStr}.json`);

  fs.writeFileSync(timestampedPath, rawJson, 'utf-8');
  fs.writeFileSync(LATEST_BACKUP_PATH, rawJson, 'utf-8');

  const metadata = {
    timestamp: new Date().toISOString(),
    app: payload.app,
    eventId: event.id,
    giftsCount: gifts.length,
    rsvpsCount: rsvps.length,
    sha256,
    fileSize: Buffer.byteLength(rawJson, 'utf-8'),
    backupFile: path.basename(timestampedPath),
    latestBackupFile: path.basename(LATEST_BACKUP_PATH)
  };

  let checksumLog = [];
  if (fs.existsSync(CHECKSUM_LOG_PATH)) {
    try {
      checksumLog = JSON.parse(fs.readFileSync(CHECKSUM_LOG_PATH, 'utf-8'));
      if (!Array.isArray(checksumLog)) checksumLog = [];
    } catch {
      checksumLog = [];
    }
  }

  checksumLog.push(metadata);
  if (checksumLog.length > MAX_BACKUP_LOG_ENTRIES) {
    checksumLog = checksumLog.slice(checksumLog.length - MAX_BACKUP_LOG_ENTRIES);
  }
  fs.writeFileSync(CHECKSUM_LOG_PATH, JSON.stringify(checksumLog, null, 2), 'utf-8');

  return metadata;
}

export function generateDataBackup(customEvent = null, customGifts = null, customRsvps = null) {
  const meta = createTakiBackup(customEvent, customGifts, customRsvps);
  return {
    success: true,
    snapshotFile: path.join(BACKUP_DIR, meta.backupFile),
    latestFile: LATEST_BACKUP_FILE,
    sha256: meta.sha256,
    size: meta.fileSize,
    ...meta
  };
}

export function restoreLatestBackup() {
  const raw = restoreTakiFromBackup();
  return raw.data || raw;
}

export function verifyTakiBackupIntegrity() {
  if (!fs.existsSync(LATEST_BACKUP_PATH)) return false;

  try {
    const raw = fs.readFileSync(LATEST_BACKUP_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return !!(
      parsed.app &&
      parsed.event &&
      parsed.event.brideName &&
      parsed.event.groomName &&
      Array.isArray(parsed.catalog) &&
      parsed.catalog.length > 0 &&
      Array.isArray(parsed.gifts) &&
      Array.isArray(parsed.rsvps)
    );
  } catch {
    return false;
  }
}

export function restoreTakiFromBackup() {
  if (!fs.existsSync(LATEST_BACKUP_PATH)) {
    throw new Error('Latest backup file does not exist');
  }

  const raw = fs.readFileSync(LATEST_BACKUP_PATH, 'utf-8');
  return JSON.parse(raw);
}
