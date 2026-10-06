/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Contact: umutocgdr@gmail.com
 *
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under proprietary software license terms.
 * Any unauthorized reproduction, transfer, or distribution is strictly prohibited.
 */

import { createTakiBackup, verifyTakiBackupIntegrity } from '../src/backupService.js';

try {
  const metadata = createTakiBackup();
  const isIntact = verifyTakiBackupIntegrity();

  if (!isIntact) {
    console.error('[Backup Error]: Taki & Davetiye data backup integrity check failed!');
    process.exit(1);
  }

  console.log(`[Backup Success]: ${metadata.app} backup generated successfully.`);
  console.log(`  File: ${metadata.latestBackupFile}`);
  console.log(`  SHA-256: ${metadata.sha256}`);
  console.log(`  Size: ${metadata.fileSize} bytes`);
} catch (err) {
  console.error('[Backup Error]:', err);
  process.exit(1);
}
