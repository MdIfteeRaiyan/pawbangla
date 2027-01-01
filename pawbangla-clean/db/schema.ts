import { index, integer, primaryKey, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const adoptions = sqliteTable(
  "adoptions",
  {
    id: text("id").primaryKey(),
    ownerId: text("owner_id").notNull(),
    caretakerName: text("caretaker_name").notNull(),
    petName: text("pet_name").notNull(),
    species: text("species").notNull(),
    age: text("age").notNull().default(""),
    area: text("area").notNull(),
    details: text("details").notNull(),
    whatsapp: text("whatsapp"),
    photoKey: text("photo_key").notNull(),
    photoType: text("photo_type").notNull(),
    status: text("status").notNull().default("pending"),
    createdAt: integer("created_at").notNull(),
    approvedAt: integer("approved_at"),
    reviewedBy: text("reviewed_by"),
  },
  (table) => [
    index("adoptions_status_created_idx").on(table.status, table.createdAt),
    index("adoptions_owner_created_idx").on(table.ownerId, table.createdAt),
  ],
);

export const communityPosts = sqliteTable(
  "community_posts",
  {
    id: text("id").primaryKey(),
    ownerId: text("owner_id").notNull(),
    petName: text("pet_name").notNull(),
    caption: text("caption").notNull(),
    photoKey: text("photo_key").notNull(),
    photoType: text("photo_type").notNull(),
    status: text("status").notNull().default("pending"),
    createdAt: integer("created_at").notNull(),
    approvedAt: integer("approved_at"),
    reviewedBy: text("reviewed_by"),
  },
  (table) => [index("community_posts_status_created_idx").on(table.status, table.createdAt)],
);

export const postLikes = sqliteTable(
  "post_likes",
  {
    targetType: text("target_type", { enum: ["adoption", "community"] }).notNull(),
    targetId: text("target_id").notNull(),
    userId: text("user_id").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.targetType, table.targetId, table.userId] }),
    uniqueIndex("post_likes_unique_idx").on(table.targetType, table.targetId, table.userId),
    index("post_likes_target_idx").on(table.targetType, table.targetId, table.createdAt),
  ],
);

export const pawbanglaAccounts = sqliteTable(
  "pawbangla_accounts",
  {
    userId: text("user_id").primaryKey(),
    email: text("email").notNull(),
    displayName: text("display_name").notNull(),
    division: text("division").notNull(),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [index("pawbangla_accounts_created_idx").on(table.createdAt)],
);

export const catAlerts = sqliteTable("cat_alerts", {
  id: text("id").primaryKey(), ownerId: text("owner_id").notNull(),
  reportType: text("report_type", { enum: ["lost", "found", "injured"] }).notNull(),
  species: text("species").notNull().default("Cat"), catDescription: text("cat_description").notNull(),
  eventTime: text("event_time").notNull(), location: text("location").notNull(),
  landmark: text("landmark").notNull().default(""), latitude: real("latitude"),
  longitude: real("longitude"), details: text("details").notNull(),
  contactPhone: text("contact_phone").notNull(), photoKey: text("photo_key"), photoType: text("photo_type"),
  status: text("status").notNull().default("pending"), createdAt: integer("created_at").notNull(),
  approvedAt: integer("approved_at"), reviewedBy: text("reviewed_by"), resolvedAt: integer("resolved_at"),
}, table => [index("cat_alerts_status_created_idx").on(table.status, table.createdAt)]);

export const catAlertSubscribers = sqliteTable("cat_alert_subscribers", {
  ownerId: text("owner_id").primaryKey(), email: text("email").notNull(),
  subscribedAt: integer("subscribed_at").notNull(), unsubscribeToken: text("unsubscribe_token"),
});

export const catAlertEmailQueue = sqliteTable("cat_alert_email_queue", {
  alertId: text("alert_id").notNull(), recipient: text("recipient").notNull(),
  status: text("status").notNull().default("pending"), attempts: integer("attempts").notNull().default(0),
  createdAt: integer("created_at").notNull(), sentAt: integer("sent_at"), lastError: text("last_error"),
}, table => [primaryKey({ columns: [table.alertId, table.recipient] })]);

export const userReports = sqliteTable("user_reports", {
  id: text("id").primaryKey(), reporterId: text("reporter_id").notNull(),
  targetType: text("target_type", { enum: ["adoption", "community", "cat-sos", "directory"] }).notNull(),
  targetId: text("target_id").notNull(), targetLabel: text("target_label").notNull(), reason: text("reason").notNull(),
  details: text("details").notNull().default(""), status: text("status").notNull().default("pending"),
  createdAt: integer("created_at").notNull(), updatedAt: integer("updated_at").notNull(),
  reviewerId: text("reviewer_id"), resolutionNote: text("resolution_note").notNull().default(""),
}, table => [index("user_reports_status_created_idx").on(table.status, table.createdAt),
  index("user_reports_target_idx").on(table.targetType, table.targetId, table.status),
  index("user_reports_reporter_created_idx").on(table.reporterId, table.createdAt)]);

export const directoryListingOverrides = sqliteTable("directory_listing_overrides", {
  listingId: text("listing_id").primaryKey(), phone: text("phone").notNull().default(""),
  phoneDisplay: text("phone_display").notNull().default(""), address: text("address").notNull(),
  division: text("division").notNull(), coverage: text("coverage").notNull(),
  serviceType: text("service_type").notNull(), sourceUrl: text("source_url").notNull(),
  sourceLabel: text("source_label").notNull(), mapsUrl: text("maps_url").notNull(),
  lastCheckedDate: text("last_checked_date").notNull(), verificationStatus: text("verification_status").notNull(),
  active: integer("active").notNull().default(1), updatedAt: integer("updated_at").notNull(),
  updatedBy: text("updated_by").notNull(), changeNote: text("change_note").notNull().default(""),
}, table => [index("directory_listing_overrides_active_idx").on(table.active)]);

export const identityChecks = sqliteTable("identity_checks", {
  userId: text("user_id").primaryKey(), fullName: text("full_name").notNull(), email: text("email").notNull(),
  status: text("status").notNull().default("pending"), requestedAt: integer("requested_at").notNull(),
  reviewedAt: integer("reviewed_at"), reviewerId: text("reviewer_id"),
  reviewNote: text("review_note").notNull().default(""),
}, table => [index("identity_checks_status_requested_idx").on(table.status, table.requestedAt)]);

export const reviewerNotificationQueue = sqliteTable("reviewer_notification_queue", {
  id: text("id").primaryKey(), eventType: text("event_type").notNull(), itemId: text("item_id").notNull(),
  recipient: text("recipient").notNull(), status: text("status").notNull().default("pending"),
  attempts: integer("attempts").notNull().default(0), createdAt: integer("created_at").notNull(),
  sentAt: integer("sent_at"), lastError: text("last_error"),
}, table => [uniqueIndex("reviewer_notification_queue_event_item_recipient_unique").on(table.eventType, table.itemId, table.recipient),
  index("reviewer_notification_queue_status_idx").on(table.status, table.createdAt)]);

export const moderationEvents = sqliteTable("moderation_events", {
  id: text("id").primaryKey(), targetType: text("target_type").notNull(),
  targetId: text("target_id").notNull(), actorId: text("actor_id").notNull(),
  fromStatus: text("from_status").notNull(), toStatus: text("to_status").notNull(),
  reason: text("reason").notNull(), createdAt: integer("created_at").notNull(),
}, table => [index("moderation_events_target_idx").on(table.targetType, table.targetId, table.createdAt)]);

export const accountDeletions = sqliteTable("account_deletions", {
  userId: text("user_id").primaryKey(), status: text("status").notNull(),
  requestedAt: integer("requested_at").notNull(), completedAt: integer("completed_at"),
});
