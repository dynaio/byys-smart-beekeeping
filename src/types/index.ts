// BYYS — Shared domain types.
// All Firestore documents use Timestamp (firebase.firestore.Timestamp) for dates.

import type { Timestamp } from "firebase/firestore";

export type UserRole = "admin" | "beekeeper";
export type UserStatus = "pending" | "active" | "suspended" | "rejected";
export type PreferredLanguage = "en" | "fr" | "ar";

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  phone?: string;
  organization?: string;
  country?: string;
  preferredLanguage?: PreferredLanguage;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type DraftPublished = "draft" | "published";

export interface ContentSection {
  id: string;
  pageSlug: string;
  heading: string;
  body: string;
  imageUrl?: string;
  imageAlt?: string;
  order: number;
  published: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Page {
  id: string;
  slug: string;
  title: string;
  description: string;
  published: boolean;
  order: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
  published: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type ContactMessageStatus = "NEW" | "READ" | "ARCHIVED";

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  organization?: string;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  internalNotes?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type SubscriberStatus = "SUBSCRIBED" | "UNSUBSCRIBED";

export interface NewsletterSubscriber {
  id: string;
  email: string;
  status: SubscriberStatus;
  source?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface SiteSettings {
  id: string; // "main"
  siteName: string;
  logoUrl: string;
  contactEmail: string;
  socialLinks: {
    twitter?: string;
    linkedin?: string;
    github?: string;
    instagram?: string;
  };
  defaultLanguage: PreferredLanguage;
  seoTitle: string;
  seoDescription: string;
  footerText: string;
  updatedAt?: Timestamp;
}

export interface MediaAsset {
  id: string;
  url: string;
  alt: string;
  filename: string;
  contentType?: string;
  size?: number;
  category?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type AuditAction =
  | "USER_APPROVED"
  | "USER_REJECTED"
  | "USER_SUSPENDED"
  | "USER_REACTIVATED"
  | "USER_UPDATED"
  | "USER_ROLE_CHANGED"
  | "PAGE_CREATED"
  | "PAGE_UPDATED"
  | "PAGE_PUBLISHED"
  | "PAGE_DELETED"
  | "FAQ_CREATED"
  | "FAQ_UPDATED"
  | "FAQ_DELETED"
  | "MESSAGE_ARCHIVED"
  | "MESSAGE_READ"
  | "MESSAGE_DELETED"
  | "SETTINGS_UPDATED"
  | "MEDIA_CREATED"
  | "MEDIA_UPDATED"
  | "MEDIA_DELETED";

export interface AuditLog {
  id: string;
  actorUid: string;
  actorEmail?: string;
  action: AuditAction;
  target?: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
  createdAt?: Timestamp;
}

// Beekeeper domain types

export interface Apiary {
  id: string;
  ownerId: string;
  name: string;
  description?: string;
  location?: string;
  country?: string;
  latitude?: number | null;
  longitude?: number | null;
  notes?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type HiveType =
  | "LANGSTROTH"
  | "TOP_BAR"
  | "WARRE"
  | "DADANT"
  | "FLOW_HIVE"
  | "OTHER";

export type HiveStatus = "ACTIVE" | "INACTIVE" | "MAINTENANCE" | "LOST";

export interface Hive {
  id: string;
  ownerId: string;
  apiaryId: string;
  name: string;
  description?: string;
  type: HiveType;
  status: HiveStatus;
  installationDate?: Timestamp | null;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type SensorMetric =
  | "temperature_internal"
  | "temperature_external"
  | "humidity_internal"
  | "humidity_external"
  | "weight"
  | "battery_level"
  | "entrance_activity"
  | "acoustic_index";

export interface SensorReading {
  id: string;
  ownerId: string;
  hiveId: string;
  deviceId: string;
  metric: SensorMetric;
  value: number;
  unit: string;
  timestamp: Timestamp;
}

export type AlertType =
  | "TEMPERATURE_ANOMALY"
  | "HUMIDITY_ANOMALY"
  | "WEIGHT_ANOMALY"
  | "BATTERY_WARNING"
  | "DEVICE_OFFLINE"
  | "MANUAL";

export type AlertSeverity = "INFO" | "WARNING" | "CRITICAL";

export interface Alert {
  id: string;
  ownerId: string;
  hiveId: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  description?: string;
  read: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}
