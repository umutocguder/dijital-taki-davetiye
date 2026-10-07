/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11 Hopem Software Proprietary License.
 */

/**
 * Firebase Metrics & Telemetry Service (Rule 18)
 * Project: Dijital Takı & Davetiye Platformu
 * Cloud: hopem-software-cloud (691994382715)
 */

export const FIREBASE_CONFIG = {
  projectId: "hopem-software-cloud",
  appId: "1:691994382715:web:e2124c561fffcadb232dde",
  storageBucket: "hopem-software-cloud.firebasestorage.app",
  apiKey: "AIzaSyDJSfun5o2TfsM7LCswtb78dPARITGJTxs",
  authDomain: "hopem-software-cloud.firebaseapp.com",
  messagingSenderId: "691994382715",
  projectNumber: "691994382715"
};

const TELEMETRY_STORAGE_KEY = 'taki_telemetry_events';

export class FirebaseMetricsTracker {
  constructor(config = FIREBASE_CONFIG) {
    this.config = config;
    this.initialized = false;
    this.eventQueue = [];
    this.loadPersistedEvents();
  }

  loadPersistedEvents() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = localStorage.getItem(TELEMETRY_STORAGE_KEY);
        if (stored) {
          this.eventQueue = JSON.parse(stored);
          if (!Array.isArray(this.eventQueue)) this.eventQueue = [];
        }
      }
    } catch {
      this.eventQueue = [];
    }
  }

  persistEvents() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        // Keep last 100 events to prevent quota overflow
        const trimmed = this.eventQueue.slice(-100);
        localStorage.setItem(TELEMETRY_STORAGE_KEY, JSON.stringify(trimmed));
      }
    } catch {
      // Non-blocking
    }
  }

  init() {
    try {
      this.initialized = true;
      this.trackEvent('app_initialized', {
        appName: 'dijital-taki-davetiye',
        platform: 'web',
        timestamp: new Date().toISOString()
      });
      this.measureWebVitals();
      return true;
    } catch (err) {
      console.warn('[Firebase Metrics] Non-blocking init fallback:', err);
      return false;
    }
  }

  trackEvent(eventName, params = {}) {
    const enrichedPayload = {
      event: eventName,
      timestamp: new Date().toISOString(),
      url: typeof window !== 'undefined' ? window.location.href : '',
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
      projectId: this.config.projectId,
      appId: this.config.appId,
      ...params
    };

    // Store in local buffer
    this.eventQueue.push(enrichedPayload);
    this.persistEvents();

    // Log to console in development
    if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
      console.log(`[Firebase Metrics] ${eventName}:`, enrichedPayload);
    }

    return enrichedPayload;
  }

  // Pre-configured conversion and engagement metrics
  trackPageView(pageTitle = document.title) {
    return this.trackEvent('page_view', {
      page_title: pageTitle,
      page_location: typeof window !== 'undefined' ? window.location.href : ''
    });
  }

  trackWaxSealOpened() {
    return this.trackEvent('wax_seal_opened', {
      interaction: 'envelope_unsealed'
    });
  }

  trackTakiCatalogSelected(itemId, itemName, priceTRY) {
    return this.trackEvent('taki_catalog_selected', {
      item_id: itemId,
      item_name: itemName,
      value: priceTRY,
      currency: 'TRY'
    });
  }

  trackTakiGiftSent(itemId, itemName, amount, isPrivate, hasMessage) {
    return this.trackEvent('taki_gift_sent', {
      item_id: itemId,
      item_name: itemName,
      value: amount,
      currency: 'TRY',
      is_private: !!isPrivate,
      has_message: !!hasMessage
    });
  }

  trackRsvpSubmitted(status, guestCount, childrenCount, dietary) {
    return this.trackEvent('rsvp_submitted', {
      rsvp_status: status,
      guest_count: guestCount,
      children_count: childrenCount,
      dietary_choice: dietary
    });
  }

  trackPersonalizedLinkGenerated(guestName) {
    return this.trackEvent('personalized_link_generated', {
      guest_name_length: guestName ? guestName.length : 0
    });
  }

  trackWhatsAppShare(recipientType = 'guest') {
    return this.trackEvent('whatsapp_share_clicked', {
      channel: 'whatsapp',
      recipient_type: recipientType
    });
  }

  trackTemplateChanged(templateId, templateName) {
    return this.trackEvent('invitation_template_changed', {
      template_id: templateId,
      template_name: templateName
    });
  }

  measureWebVitals() {
    if (typeof window === 'undefined' || !window.performance) return;

    try {
      window.addEventListener('load', () => {
        setTimeout(() => {
          const perfEntries = performance.getEntriesByType('navigation');
          if (perfEntries && perfEntries.length > 0) {
            const nav = perfEntries[0];
            this.trackEvent('web_vitals_summary', {
              dom_interactive_ms: Math.round(nav.domInteractive),
              load_complete_ms: Math.round(nav.loadEventEnd),
              ttfb_ms: Math.round(nav.responseStart - nav.requestStart)
            });
          }
        }, 100);
      });
    } catch {
      // Non-blocking
    }
  }

  getRecentEvents(limit = 20) {
    return this.eventQueue.slice(-limit);
  }
}

export const metricsTracker = new FirebaseMetricsTracker();
