/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11 Hopem Software Proprietary License.
 */

/**
 * Firebase Metrics & Telemetry Service (Rule 18)
 * Project: Digital Gifting & Invitation Platform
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

/**
 * Converts standard JavaScript object into Firestore REST API field map.
 * @param {object} obj
 * @returns {object} Firestore REST fields structure
 */
export function toFirestoreFields(obj) {
  const fields = {};
  if (!obj || typeof obj !== 'object') return fields;

  for (const [key, val] of Object.entries(obj)) {
    if (val === undefined || val === null) {
      fields[key] = { nullValue: null };
    } else if (typeof val === 'boolean') {
      fields[key] = { booleanValue: val };
    } else if (typeof val === 'number') {
      if (Number.isInteger(val)) {
        fields[key] = { integerValue: String(val) };
      } else {
        fields[key] = { doubleValue: val };
      }
    } else if (typeof val === 'string') {
      fields[key] = { stringValue: val.substring(0, 500) };
    } else if (typeof val === 'object') {
      try {
        fields[key] = { stringValue: JSON.stringify(val).substring(0, 500) };
      } catch {
        fields[key] = { stringValue: '[Complex Object]' };
      }
    }
  }
  return fields;
}

/**
 * Sends a validated log document to Cloud Firestore REST API.
 * Non-blocking, zero external SDK dependencies.
 * @param {string} collectionName
 * @param {object} payload
 * @param {object} config
 * @returns {Promise<boolean>}
 */
export async function sendToFirestoreRest(collectionName, payload, config = FIREBASE_CONFIG) {
  if (!config?.projectId || !config?.apiKey) return false;
  if (typeof fetch !== 'function') return false;

  const url = `https://firestore.googleapis.com/v1/projects/${config.projectId}/databases/(default)/documents/${collectionName}?key=${config.apiKey}`;
  const fields = toFirestoreFields(payload);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields }),
      keepalive: true
    });
    return response.ok;
  } catch (err) {
    // Non-blocking network fallback
    return false;
  }
}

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

  /**
   * Tracks an event, queues in local storage and streams to Firestore collection.
   * @param {string} eventName
   * @param {object} params
   * @param {string} collectionName
   * @returns {object} enrichedPayload
   */
  trackEvent(eventName, params = {}, collectionName = 'telemetry_logs') {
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

    // Asynchronously dispatch to Cloud Firestore REST
    sendToFirestoreRest(collectionName, enrichedPayload, this.config).catch(() => {
      // Non-blocking
    });

    // Log to console in development
    if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
      console.log(`[Firebase Metrics] ${eventName}:`, enrichedPayload);
    }

    return enrichedPayload;
  }

  /**
   * Dispatches security audit log to Firestore security_audit_logs collection.
   * @param {string} event
   * @param {string} severity
   * @param {object} details
   */
  trackSecurityAudit(event, severity = 'INFO', details = {}) {
    return this.trackEvent(event, {
      severity,
      ...details
    }, 'security_audit_logs');
  }

  /**
   * Dispatches visitor access log to Firestore visitor_logs collection.
   * @param {string} event
   * @param {object} details
   */
  trackVisitor(event, details = {}) {
    return this.trackEvent(event, {
      ...details
    }, 'visitor_logs');
  }

  /**
   * Dispatches app runtime log to Firestore app_logs collection.
   * @param {string} logLevel
   * @param {string} message
   * @param {object} details
   */
  trackAppLog(logLevel = 'INFO', message = '', details = {}) {
    return this.trackEvent(`APP_${logLevel.toUpperCase()}`, {
      logLevel,
      message,
      ...details
    }, 'app_logs');
  }

  // Pre-configured conversion and engagement metrics
  trackPageView(pageTitle = (typeof document !== 'undefined' ? document.title : '')) {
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
