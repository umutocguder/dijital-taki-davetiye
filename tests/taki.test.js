/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11 Hopem Software Proprietary License.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  GOLD_CATALOG,
  INVITATION_TEMPLATES,
  mockTakilar,
  mockRsvpList,
  calculateTakiStats,
  calculateRsvpStats,
  generatePersonalizedInviteUrl,
  addTakiGift,
  addRsvpResponse,
} from '../src/invitationData.js';

describe('Gold Catalog & Invitation Data Tests', () => {
  it('should have complete gold gifting catalog with all denominations', () => {
    assert.ok(GOLD_CATALOG.length >= 7, 'Gold catalog should include at least 7 items');
    const catalogIds = GOLD_CATALOG.map((item) => item.id);
    assert.ok(catalogIds.some((id) => id.includes('gram')), 'Should include Gram Gold');
    assert.ok(catalogIds.some((id) => id.includes('ceyrek')), 'Should include Quarter Gold');
    assert.ok(catalogIds.some((id) => id.includes('yarim')), 'Should include Half Gold');
    assert.ok(catalogIds.some((id) => id.includes('tam')), 'Should include Full Gold');
    assert.ok(catalogIds.some((id) => id.includes('ata')), 'Should include Ata Coin');
    assert.ok(catalogIds.some((id) => id.includes('bilezik')), 'Should include Gold Bracelet');
    assert.ok(catalogIds.some((id) => id.includes('nakit')), 'Should include Cash Gift');

    // Verify all prices and weights are positive numbers
    for (const item of GOLD_CATALOG) {
      assert.strictEqual(typeof item.id, 'string');
      assert.strictEqual(typeof item.name, 'string');
      assert.ok(item.priceTRY > 0, `${item.id} price must be greater than 0`);
      assert.ok(item.weightGrams >= 0, `${item.id} weight must be non-negative`);
    }
  });

  it('should have luxury invitation templates defined', () => {
    assert.ok(INVITATION_TEMPLATES.length >= 4, 'Should provide at least 4 invitation templates');
    const templateIds = INVITATION_TEMPLATES.map((t) => t.id);
    assert.ok(templateIds.includes('gold-foil'));
    assert.ok(templateIds.includes('royal-velvet'));
    assert.ok(templateIds.includes('boho-floral'));
    assert.ok(templateIds.includes('modern-minimal'));
  });

  it('should calculate initial gift statistics accurately', () => {
    const stats = calculateTakiStats(mockTakilar);
    assert.strictEqual(typeof stats.totalGifts, 'number');
    assert.ok(stats.totalGifts > 0, 'Total gifts should be greater than zero');
    assert.ok(stats.totalValueTRY > 0, 'Total TRY value should be greater than zero');
    assert.ok(stats.totalGoldGrams > 0, 'Total gold grams should be greater than zero');
    assert.strictEqual(typeof stats.formattedTotalTRY, 'string');
    assert.ok(stats.formattedTotalTRY.includes('₺'), 'Formatted TRY value must contain currency symbol');
  });

  it('should calculate initial RSVP statistics accurately', () => {
    const rsvpStats = calculateRsvpStats(mockRsvpList);
    assert.strictEqual(typeof rsvpStats.totalResponses, 'number');
    assert.strictEqual(typeof rsvpStats.attendingCount, 'number');
    assert.strictEqual(typeof rsvpStats.declinedCount, 'number');
    assert.strictEqual(typeof rsvpStats.totalAttendingGuests, 'number');
    assert.ok(rsvpStats.totalResponses >= 3, 'Should have at least 3 mock responses');
    assert.ok(rsvpStats.attendingCount > 0, 'Attending count should be positive');
    assert.ok(rsvpStats.totalAttendingGuests >= rsvpStats.attendingCount, 'Total guests must be >= attending responses');
    assert.strictEqual(
      rsvpStats.totalResponses,
      rsvpStats.attendingCount + rsvpStats.declinedCount,
      'Total responses must equal attending + declined'
    );
  });

  it('should generate personalized invitation URLs with proper encoding', () => {
    const baseUrl = 'https://dijital-taki-davetiye.vercel.app';
    const guestName = 'Ayse & Mehmet Celik';
    const url = generatePersonalizedInviteUrl(baseUrl, guestName, 2);

    assert.ok(url.startsWith(baseUrl));
    assert.ok(url.includes('guest='));
    assert.ok(url.includes('guests=2'));
    // Verify URL encoded correctly
    const parsed = new URL(url);
    assert.strictEqual(parsed.searchParams.get('guest'), guestName);
    assert.strictEqual(parsed.searchParams.get('guests'), '2');
  });

  it('should add a new wedding gift and update live statistics dynamically', () => {
    const testList = [...mockTakilar];
    const initialStats = calculateTakiStats(testList);

    const newGift = {
      sender: 'Test Guest',
      item: 'ata-altin',
      message: 'Best wishes for a lifetime of happiness!',
      date: '2026-10-06 14:00',
    };

    const updatedList = addTakiGift(testList, newGift);
    assert.strictEqual(updatedList.length, testList.length + 1);

    const updatedStats = calculateTakiStats(updatedList);
    const ataItem = GOLD_CATALOG.find((g) => g.id === 'ata-altin');
    assert.strictEqual(updatedStats.totalGifts, initialStats.totalGifts + 1);
    assert.strictEqual(updatedStats.totalValueTRY, initialStats.totalValueTRY + ataItem.priceTRY);
    assert.strictEqual(updatedStats.totalGoldGrams, initialStats.totalGoldGrams + ataItem.weightGrams);
  });

  it('should record an RSVP response and update attendance statistics', () => {
    const testRsvpList = [...mockRsvpList];
    const initialStats = calculateRsvpStats(testRsvpList);

    const newResponse = {
      name: 'Dr. Selim Yilmaz',
      phone: '+90 532 999 88 77',
      status: 'attending',
      guestCount: 3,
      note: 'See you at the wedding!',
    };

    const updatedList = addRsvpResponse(testRsvpList, newResponse);
    assert.strictEqual(updatedList.length, testRsvpList.length + 1);

    const updatedStats = calculateRsvpStats(updatedList);
    assert.strictEqual(updatedStats.totalResponses, initialStats.totalResponses + 1);
    assert.strictEqual(updatedStats.attendingCount, initialStats.attendingCount + 1);
    assert.strictEqual(updatedStats.totalAttendingGuests, initialStats.totalAttendingGuests + 3);
  });
});
