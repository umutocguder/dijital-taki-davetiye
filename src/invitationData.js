/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Contact: umutocgdr@gmail.com
 *
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under proprietary software license terms.
 * Any unauthorized reproduction, transfer, or distribution is strictly prohibited.
 */

export const TAKI_CATALOG = [
  {
    id: "gram-altin",
    name: "Gram Altın (24K)",
    goldGrams: 1.0,
    estimatedPrice: 3250,
    badge: "Popüler",
    icon: "🪙"
  },
  {
    id: "ceyrek-altin",
    name: "Çeyrek Altın",
    goldGrams: 1.75,
    estimatedPrice: 5350,
    badge: "Geleneksel",
    icon: "🥇"
  },
  {
    id: "yarim-altin",
    name: "Yarım Altın",
    goldGrams: 3.5,
    estimatedPrice: 10700,
    badge: "Seçkin",
    icon: "👑"
  },
  {
    id: "tam-altin",
    name: "Tam Altın (Ziynet)",
    goldGrams: 7.0,
    estimatedPrice: 21400,
    badge: "Özel",
    icon: "✨"
  },
  {
    id: "ata-altin",
    name: "Cumhuriyet / Ata Altını",
    goldGrams: 7.21,
    estimatedPrice: 22100,
    badge: "Asil",
    icon: "🏛️"
  },
  {
    id: "bilezik-22k",
    name: "22 Ayar Burma Bilezik",
    goldGrams: 15.0,
    estimatedPrice: 46500,
    badge: "Lüks",
    icon: "💍"
  },
  {
    id: "nakit-hediye",
    name: "Özel Tutar / Nakit Takı",
    goldGrams: 0,
    estimatedPrice: 1000,
    badge: "Esnek",
    icon: "💳"
  }
];

export const TEMPLATES = [
  {
    id: "gold-foil",
    name: "Altın Varak (Gold Foil)",
    themeClass: "theme-gold-foil",
    bgColor: "#1a0815",
    accentColor: "#f6d365",
    fontFamily: "'Playfair Display', serif"
  },
  {
    id: "royal-velvet",
    name: "Kraliyet Kadifesi (Royal Velvet)",
    themeClass: "theme-royal-velvet",
    bgColor: "#4a0e17",
    accentColor: "#ffd1dc",
    fontFamily: "'Great Vibes', cursive"
  },
  {
    id: "boho-floral",
    name: "Bohem Botanik (Floral Garden)",
    themeClass: "theme-boho-floral",
    bgColor: "#0f231a",
    accentColor: "#a8e6cf",
    fontFamily: "'Playfair Display', serif"
  },
  {
    id: "modern-minimal",
    name: "Modern Gece Siyahı (Minimalist)",
    themeClass: "theme-modern-minimal",
    bgColor: "#09090b",
    accentColor: "#ffffff",
    fontFamily: "'Inter', sans-serif"
  }
];

export const DEFAULT_EVENT = {
  id: "dugun-2026-elif-kerem",
  brideName: "Elif",
  groomName: "Kerem",
  eventType: "Düğün Merasimi",
  date: "2026-10-24",
  time: "19:00",
  venueName: "Grand Pera Balo Salonu",
  city: "İstanbul",
  address: "İstiklal Caddesi No: 142, Beyoğlu / İstanbul",
  mapUrl: "https://maps.google.com",
  selectedTemplate: "gold-foil",
  invitationText: "Hayatımızın en özel gününde, birbirimize 'Evet' derken siz değerli dostlarımızı aramızda görmekten büyük onur ve mutluluk duyarız.",
  iban: "TR92 0006 2000 0001 2345 6789 01",
  bankName: "Garanti BBVA",
  accountHolder: "Elif & Kerem Evlilik Hesabı"
};

export const INITIAL_GIFTS = [
  {
    id: "GIFT-1001",
    senderName: "Ahmet & Melis Yılmaz",
    itemId: "tam-altin",
    itemName: "Tam Altın (Ziynet)",
    amount: 21400,
    goldGrams: 7.0,
    message: "Bir ömür boyu mutluluklar dileriz, sevginiz daim olsun!",
    isPrivate: false,
    date: "2026-10-06T15:20:00Z"
  },
  {
    id: "GIFT-1002",
    senderName: "Zeynep Demir",
    itemId: "ceyrek-altin",
    itemName: "Çeyrek Altın",
    amount: 5350,
    goldGrams: 1.75,
    message: "Canım Elif ve Kerem, harika bir yuvanız olsun!",
    isPrivate: false,
    date: "2026-10-06T16:45:00Z"
  },
  {
    id: "GIFT-1003",
    senderName: "Gizli Bir Dost",
    itemId: "bilezik-22k",
    itemName: "22 Ayar Burma Bilezik",
    amount: 46500,
    goldGrams: 15.0,
    message: "Tebrik ederiz, sonsuz mutluluklar.",
    isPrivate: true,
    date: "2026-10-06T17:10:00Z"
  }
];

export const INITIAL_RSVPS = [
  {
    id: "RSVP-1001",
    guestName: "Volkan Öçgüder",
    status: "attending",
    guestCount: 2,
    childrenCount: 0,
    dietary: "standard",
    note: "Orada olacağız, sabırsızlıkla bekliyoruz!",
    date: "2026-10-06T14:10:00Z"
  },
  {
    id: "RSVP-1002",
    guestName: "Selin & Can Aksoy",
    status: "attending",
    guestCount: 2,
    childrenCount: 1,
    dietary: "vegetarian",
    note: "Küçük kızımızla geliyoruz.",
    date: "2026-10-06T15:30:00Z"
  },
  {
    id: "RSVP-1003",
    guestName: "Murat Çelik",
    status: "declined",
    guestCount: 0,
    childrenCount: 0,
    dietary: "standard",
    note: "Şehir dışındayım maalesef, kalbim sizinle!",
    date: "2026-10-06T16:00:00Z"
  }
];

export function calculateTakiStats(gifts = INITIAL_GIFTS) {
  let totalCash = 0;
  let totalGoldGrams = 0;

  for (const gift of gifts) {
    totalCash += gift.amount || 0;
    totalGoldGrams += gift.goldGrams || 0;
  }

  const roundedGrams = parseFloat(totalGoldGrams.toFixed(2));
  return {
    totalCount: gifts.length,
    totalGifts: gifts.length,
    totalCash,
    totalValueTRY: totalCash,
    totalGoldGrams: roundedGrams,
    formattedTotalTRY: `${totalCash.toLocaleString('tr-TR')} ₺`
  };
}

export function calculateRsvpStats(rsvps = INITIAL_RSVPS) {
  let attendingCount = 0;
  let declinedCount = 0;
  let totalGuests = 0;
  let totalChildren = 0;

  for (const r of rsvps) {
    if (r.status === 'attending') {
      attendingCount++;
      totalGuests += (r.guestCount || 1);
      totalChildren += (r.childrenCount || 0);
    } else {
      declinedCount++;
    }
  }

  return {
    totalResponses: rsvps.length,
    attendingCount,
    declinedCount,
    totalGuests,
    totalAttendingGuests: totalGuests,
    totalChildren
  };
}

export function generatePersonalizedInviteUrl(baseUrl, guestName, guestCount = 1) {
  const cleanBase = baseUrl ? baseUrl.replace(/\/+$/, '') : 'https://dijital-taki-davetiye.vercel.app';
  if (!guestName) return cleanBase;
  const countParam = guestCount > 1 ? `&guests=${encodeURIComponent(guestCount)}` : '';
  return `${cleanBase}/?guest=${encodeURIComponent(guestName.trim())}${countParam}`;
}

export const GOLD_CATALOG = TAKI_CATALOG.map((item) => ({
  ...item,
  priceTRY: item.estimatedPrice,
  weightGrams: item.goldGrams,
}));
export const INVITATION_TEMPLATES = TEMPLATES;
export const mockTakilar = INITIAL_GIFTS;
export const mockRsvpList = INITIAL_RSVPS;

export function addTakiGift(list, newGift) {
  const item = TAKI_CATALOG.find((c) => c.id === newGift.item || c.id === newGift.itemId) || {
    id: newGift.item || 'nakit-hediye',
    name: 'Özel Takı',
    estimatedPrice: newGift.amount || 1000,
    goldGrams: 0
  };

  const giftObj = {
    id: `GIFT-${Date.now()}`,
    senderName: newGift.sender || newGift.senderName || 'Misafir',
    itemId: item.id,
    itemName: item.name,
    amount: newGift.amount || item.estimatedPrice || 1000,
    goldGrams: item.goldGrams || 0,
    message: newGift.message || '',
    isPrivate: !!newGift.isPrivate,
    date: newGift.date || new Date().toISOString()
  };

  return [...list, giftObj];
}

export function addRsvpResponse(list, newResponse) {
  const rsvpObj = {
    id: `RSVP-${Date.now()}`,
    guestName: newResponse.name || newResponse.guestName || 'Misafir',
    status: newResponse.status || 'attending',
    guestCount: parseInt(newResponse.guestCount || 1, 10),
    childrenCount: parseInt(newResponse.childrenCount || 0, 10),
    dietary: newResponse.dietary || 'standard',
    note: newResponse.note || '',
    date: newResponse.date || new Date().toISOString()
  };

  return [...list, rsvpObj];
}


