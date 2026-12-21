/**
 * Email string or `{ email, name? }` for Mailtrap `Address` fields (from, to, cc, bcc).
 */
export type MailtrapAddressParam = string | { email: string; name?: string };

/**
 * Values that can appear inside `template_variables`. Mirrors the Mailtrap SDK's
 * `TemplateValue` (string | number | boolean | nested array/object), without depending
 * on SDK internals.
 */
export type TemplateVariableValue =
  | string
  | number
  | boolean
  | TemplateVariableValue[]
  | { [key: string]: TemplateVariableValue };

/**
 * Request interface for sending transactional emails.
 *
 * The Mailtrap Send Email API accepts two mutually exclusive request shapes:
 *
 *  - **Inline content**: `subject` + (`text` or `html`), with optional `category`.
 *  - **Template**: `template_uuid` (and optional `template_variables`); per the API,
 *    `subject`, `text`, `html`, and `category` must NOT be sent in this case.
 *
 * Mutual exclusion is enforced at runtime in the handler.
 */
export interface SendMailToolRequest {
  from?: MailtrapAddressParam;
  to?: MailtrapAddressParam | MailtrapAddressParam[];
  subject?: string;
  text?: string;
  html?: string;
  cc?: MailtrapAddressParam[];
  bcc?: MailtrapAddressParam[];
  category?: string;
  template_uuid?: string;
  template_variables?: Record<string, TemplateVariableValue>;
}

/**
 * Shared base for batch sends. Either inline (`subject` + `text`/`html`) or
 * template (`template_uuid` + `template_variables?`) — mutually exclusive,
 * enforced at runtime in the handler.
 */
export interface BatchSendEmailBase {
  from?: MailtrapAddressParam;
  subject?: string;
  text?: string;
  html?: string;
  category?: string;
  template_uuid?: string;
  template_variables?: Record<string, TemplateVariableValue>;
  custom_variables?: Record<string, string>;
  reply_to?: MailtrapAddressParam;
  headers?: Record<string, string>;
}

/**
 * Per-recipient override in a batch send. At least one of `to`/`cc`/`bcc`
 * must contain a recipient (validated at runtime); any other field overrides
 * the corresponding `base` value for this single message.
 */
export interface BatchSendEmailRequest {
  to?: MailtrapAddressParam | MailtrapAddressParam[];
  cc?: MailtrapAddressParam[];
  bcc?: MailtrapAddressParam[];
  reply_to?: MailtrapAddressParam;
  subject?: string;
  text?: string;
  html?: string;
  category?: string;
  template_uuid?: string;
  template_variables?: Record<string, TemplateVariableValue>;
  custom_variables?: Record<string, string>;
  headers?: Record<string, string>;
}

export interface BatchSendEmailToolRequest {
  base?: BatchSendEmailBase;
  requests: BatchSendEmailRequest[];
}

export interface BatchSendSandboxEmailToolRequest
  extends BatchSendEmailToolRequest {
  sandbox_id?: number;
}

export interface CreateTemplateRequest {
  name: string;
  subject: string;
  html?: string;
  text?: string;
  category?: string;
}

export interface UpdateTemplateRequest {
  template_id: number;
  name?: string;
  subject?: string;
  html?: string;
  text?: string;
  category?: string;
}

export interface DeleteTemplateRequest {
  template_id: number;
}

export interface GetTemplateRequest {
  template_id: number;
}

/**
 * Request interface for sending sandbox emails.
 *
 * Same two mutually-exclusive request shapes as the production send (see
 * `SendMailToolRequest`): either inline content (`subject` + `text`/`html`) or
 * template (`template_uuid`). Mutual exclusion is enforced at runtime.
 */
export interface SendSandboxEmailRequest {
  sandbox_id?: number;
  test_inbox_id?: number;
  from?: MailtrapAddressParam;
  to?: string | MailtrapAddressParam[];
  subject?: string;
  text?: string;
  html?: string;
  cc?: MailtrapAddressParam[];
  bcc?: MailtrapAddressParam[];
  category?: string;
  template_uuid?: string;
  template_variables?: Record<string, TemplateVariableValue>;
}

export interface GetMessagesRequest {
  sandbox_id?: number;
  test_inbox_id?: number;
  page?: number;
  last_id?: number;
  search?: string;
}

export interface ShowEmailMessageRequest {
  sandbox_id?: number;
  test_inbox_id?: number;
  message_id: number;
  /** When true, include spam report (SpamAssassin score and details). Useful for deliverability testing. */
  include_spam_report?: boolean;
  /** When true, include HTML analysis (compatibility, problematic elements). Useful for email client testing. */
  include_html_analysis?: boolean;
}

/** From/to filter operators (case-insensitive). */
export type EmailLogFromToOperator =
  | "ci_contain"
  | "ci_not_contain"
  | "ci_equal"
  | "ci_not_equal";

/** Status filter operators. */
export type EmailLogStatusOperator = "equal" | "not_equal";

/** Valid status values for email log filters (Mailtrap API). */
export type EmailLogMessageStatus =
  | "delivered"
  | "not_delivered"
  | "enqueued"
  | "opted_out";

/** Subject filter operators (FilterSubject in SDK). */
export type EmailLogSubjectOperator =
  | "ci_contain"
  | "ci_not_contain"
  | "ci_equal"
  | "ci_not_equal"
  | "empty"
  | "not_empty";

/** Sending stream values (Mailtrap API). */
export type EmailLogSendingStream = "transactional" | "bulk";

/** Event types for events filter (Mailtrap API). */
export type EmailLogEventType =
  | "delivery"
  | "open"
  | "click"
  | "bounce"
  | "spam"
  | "unsubscribe"
  | "soft_bounce"
  | "reject"
  | "suspension";

/** Number filter operators (clicks_count, opens_count). */
export type EmailLogNumberOperator = "equal" | "greater_than" | "less_than";

/** IP filter operators (client_ip, sending_ip). */
export type EmailLogIpOperator =
  | "equal"
  | "not_equal"
  | "contain"
  | "not_contain";

/** Events filter operators. */
export type EmailLogEventsOperator = "include_event" | "not_include_event";

export interface ListEmailLogsRequest {
  search_after?: string;
  sent_after?: string;
  sent_before?: string;
  from_email?: string | string[];
  from_operator?: EmailLogFromToOperator;
  to_email?: string | string[];
  to_operator?: EmailLogFromToOperator;
  status?: EmailLogMessageStatus | EmailLogMessageStatus[];
  status_operator?: EmailLogStatusOperator;
  subject?: string | string[];
  subject_operator?: EmailLogSubjectOperator;
  sending_domain_id?: number | number[];
  sending_domain_id_operator?: "equal" | "not_equal";
  sending_stream?: EmailLogSendingStream | EmailLogSendingStream[];
  sending_stream_operator?: "equal" | "not_equal";
  events?: EmailLogEventType | EmailLogEventType[];
  events_operator?: EmailLogEventsOperator;
  clicks_count?: number;
  clicks_count_operator?: EmailLogNumberOperator;
  opens_count?: number;
  opens_count_operator?: EmailLogNumberOperator;
  client_ip?: string;
  client_ip_operator?: EmailLogIpOperator;
  sending_ip?: string;
  sending_ip_operator?: EmailLogIpOperator;
  email_service_provider_response?: string | string[];
  email_service_provider_response_operator?: EmailLogFromToOperator;
  email_service_provider?: string | string[];
  email_service_provider_operator?: "equal" | "not_equal";
  recipient_mx?: string | string[];
  recipient_mx_operator?: EmailLogFromToOperator;
  category?: string | string[];
  category_operator?: "equal" | "not_equal";
}

// --- Common types ---

/** Page-token pagination metadata returned with a paginated list response. */
export interface Pagination {
  token?: number;
  prev_token?: number | null;
  next_token?: number | null;
  first_url?: string;
  prev_url?: string | null;
  current_url?: string;
  next_url?: string | null;
}

// --- Sandbox management types ---

export interface CreateProjectRequest {
  name: string;
}

export interface DeleteProjectRequest {
  project_id: number;
}

export interface GetProjectRequest {
  project_id: number;
}

export interface UpdateProjectRequest {
  project_id: number;
  name: string;
}

export interface CreateSandboxRequest {
  project_id: number;
  name: string;
}

export interface SandboxInboxIdRequest {
  sandbox_id?: number;
  /** Legacy alias for sandbox_id. */
  inbox_id?: number;
}

export type GetSandboxRequest = SandboxInboxIdRequest;

export interface UpdateSandboxRequest extends SandboxInboxIdRequest {
  name?: string;
  email_username?: string;
}

export type DeleteSandboxRequest = SandboxInboxIdRequest;

/** Common shape for sandbox-scoped actions identified by sandbox_id only. */
export interface SandboxIdRequest {
  sandbox_id: number;
}

/** Common shape for message-scoped sandbox actions. `sandbox_id` is optional; falls back to env. */
export interface SandboxMessageRequest {
  sandbox_id?: number;
  message_id: number;
}

export interface ForwardSandboxMessageRequest extends SandboxMessageRequest {
  email: string;
}

export interface UpdateSandboxMessageRequest extends SandboxMessageRequest {
  is_read: boolean;
}

export interface SandboxAttachmentRequest extends SandboxMessageRequest {
  attachment_id: number;
}

export type CleanSandboxRequest = SandboxInboxIdRequest;

// --- Email log types ---

export interface GetEmailLogMessageRequest {
  message_id: string;
  /** When true, fetch raw EML from raw_message_url (if present) and include parsed HTML and text body. */
  include_content?: boolean;
}

/**
 * Shape of a single email log row from client.emailLogs.get() (mailtrap SDK).
 * Defined locally to avoid depending on SDK internals (mailtrap/dist/types/api/email-logs).
 * If the SDK response shape changes, reconcile fields here and in buildMessageSummaryLines / getEmailLogMessage.
 */
export interface EmailLogMessageDetails {
  message_id?: string;
  status?: string;
  from?: string;
  to?: string;
  subject?: string;
  rfc_message_id?: string | null;
  in_reply_to?: string | null;
  references?: string[];
  thread_id?: string | null;
  sent_at?: string;
  client_ip?: string;
  category?: string;
  custom_variables?: Record<string, unknown>;
  sending_domain_id?: number;
  sending_stream?: string;
  template_id?: number | null;
  template_variables?: Record<string, unknown>;
  opens_count?: number;
  clicks_count?: number;
  events?: Array<{
    event_type: string;
    created_at: string;
    details?: Record<string, unknown>;
  }>;
  raw_message_url?: string;
  error?: string;
}

// --- Suppression types ---

export type SuppressionType =
  | "hard bounce"
  | "spam complaint"
  | "unsubscription"
  | "manual import"
  | "topic unsubscription";

/** `topic unsubscription` rows are listed only; they can't be created. */
export type CreateSuppressionType = Exclude<
  SuppressionType,
  "topic unsubscription"
>;

export type SuppressionStream = "transactional" | "bulk" | "any";

/**
 * Streams a suppression can be created for. `any`, which a stored suppression
 * may report, is not accepted on create.
 */
export type CreateSuppressionStream = "transactional" | "bulk";

export interface Suppression {
  id: string;
  type: SuppressionType;
  created_at: string;
  email: string;
  sending_stream: SuppressionStream;
  domain_name: string | null;
  message_bounce_category: string | null;
  message_category: string | null;
  message_client_ip: string | null;
  message_created_at: string | null;
  message_esp_response: string | null;
  message_esp_server_type: string | null;
  message_outgoing_ip: string | null;
  message_recipient_mx_name: string | null;
  message_sender_email: string | null;
  message_subject: string | null;
  /** The unsubscribed topic of a `topic unsubscription`, otherwise `null`. */
  subscription_topic_id?: number | null;
}

export interface ListSuppressionsRequest {
  email?: string;
  include_topic_unsubscriptions?: boolean;
}

export interface CreateSuppressionRequest {
  email: string;
  domain_id: number;
  sending_stream: CreateSuppressionStream;
  type?: CreateSuppressionType;
}

export interface DeleteSuppressionRequest {
  suppression_id: string;
}

// --- Webhook types ---

export type WebhookType =
  | "email_sending"
  | "campaigns"
  | "audit_log"
  | "inbound_receiving";

export type WebhookPayloadFormat = "json" | "jsonlines";

export type WebhookSendingStream = "transactional" | "bulk";

export type WebhookEventType =
  | "delivery"
  | "soft_bounce"
  | "bounce"
  | "suspension"
  | "unsubscribe"
  | "open"
  | "spam_complaint"
  | "click"
  | "reject"
  | "subscription_preferences_update";

export interface Webhook {
  id: number;
  url: string;
  active: boolean;
  webhook_type: WebhookType;
  payload_format: WebhookPayloadFormat;
  sending_stream?: WebhookSendingStream | null;
  domain_id?: number | null;
  inbound_inbox_id?: number | null;
  event_types?: WebhookEventType[];
}

export interface WebhookWithSigningSecret extends Webhook {
  signing_secret: string;
}

export interface GetWebhookRequest {
  webhook_id: number;
}

export interface DeleteWebhookRequest {
  webhook_id: number;
}

export interface CreateWebhookRequest {
  url: string;
  webhook_type: WebhookType;
  active?: boolean;
  payload_format?: WebhookPayloadFormat;
  sending_stream?: WebhookSendingStream;
  event_types?: WebhookEventType[];
  domain_id?: number;
  inbound_inbox_id?: number;
}

export interface UpdateWebhookRequest {
  webhook_id: number;
  url?: string;
  active?: boolean;
  payload_format?: WebhookPayloadFormat;
  event_types?: WebhookEventType[];
  inbound_inbox_id?: number;
}

// --- Contact types ---

export type ContactFieldValue = string | number | boolean;
export type ContactFields = Record<string, ContactFieldValue>;

export type ContactStatus = "subscribed" | "unsubscribed";

/** A contact's status for one subscription topic on one domain. */
export interface ContactSubscriptionTopic {
  subscription_topic_id: number;
  domain_id: number;
  status: ContactStatus;
}

export interface Contact {
  id: string;
  email: string;
  created_at: number;
  updated_at: number;
  list_ids: number[];
  status: ContactStatus;
  fields: ContactFields;
  /**
   * Absent while the account has no subscription topics; `null` when they
   * couldn't be read.
   */
  subscription_topics?: ContactSubscriptionTopic[] | null;
}

/**
 * Cursor pagination metadata of the contacts list. Unlike `Pagination`, the
 * tokens are opaque strings; `prev_token` and `prev_url` are always `null`.
 */
export interface ContactsPagination {
  token?: string | null;
  prev_token?: string | null;
  /**
   * Cursor of the next page, or `null` when a page comes back with fewer
   * contacts than `per_page`. A full page always gets a cursor, so the page
   * after it can be empty.
   */
  next_token?: string | null;
  first_url?: string;
  prev_url?: string | null;
  current_url?: string;
  next_url?: string | null;
}

export interface ListContactsRequest {
  list_id?: number;
  segment_id?: number;
  status?: ContactStatus;
  email?: string;
  per_page?: number;
  token?: string;
}

export interface ListContactsResponse {
  data: Contact[];
  pagination?: ContactsPagination;
}

export interface GetContactRequest {
  contact_identifier: string;
}

export interface DeleteContactRequest {
  contact_identifier: string;
}

export interface CreateContactRequest {
  email: string;
  fields?: ContactFields;
  list_ids?: number[];
  unsubscribed?: boolean;
  subscription_topics?: ContactSubscriptionTopic[];
}

export interface UpdateContactRequest {
  contact_identifier: string;
  email?: string;
  fields?: ContactFields;
  list_ids?: number[];
  list_ids_included?: number[];
  list_ids_excluded?: number[];
  unsubscribed?: boolean;
  subscription_topics?: ContactSubscriptionTopic[];
}

export type ContactEventParamValue = string | number | boolean | null;
export type ContactEventParams = Record<string, ContactEventParamValue>;

export interface CreateContactEventRequest {
  contact_identifier: string;
  name: string;
  params: ContactEventParams;
}

// --- Contact list types ---

export interface ContactList {
  id: number;
  name: string;
}

export interface GetContactListRequest {
  list_id: number;
}

export interface DeleteContactListRequest {
  list_id: number;
}

export interface CreateContactListRequest {
  name: string;
}

export interface UpdateContactListRequest {
  list_id: number;
  name: string;
}

// --- Contact segment types ---

/**
 * One condition of a contact segment. The Contact Segments section of the
 * Mailtrap API docs lists the names, operators and values it accepts.
 */
export interface ContactSegmentCondition {
  name: string;
  operator: string;
  value?: unknown;
}

/**
 * Groups of conditions. A contact matches when it matches every condition of
 * at least one group.
 */
export type ContactSegmentConditions = ContactSegmentCondition[][];

export interface ContactSegment {
  id: number;
  name: string;
  conditions: ContactSegmentConditions;
  created_at: string;
  updated_at: string;
}

/** A contact segment with its contact counts, as get-contact-segment returns it. */
export interface ContactSegmentWithStats extends ContactSegment {
  stats: {
    /** Contacts that match the conditions, unsubscribed ones included. */
    contacts_count: number;
    subscribed_contacts_count: number;
  };
}

export interface ContactSegmentListResponse {
  data: ContactSegment[];
  pagination?: Pagination;
}

export interface ListContactSegmentsRequest {
  token?: number;
  per_page?: number;
}

export interface GetContactSegmentRequest {
  segment_id: number;
}

export interface DeleteContactSegmentRequest {
  segment_id: number;
}

export interface CreateContactSegmentRequest {
  name: string;
  conditions?: ContactSegmentConditions;
}

export interface UpdateContactSegmentRequest {
  segment_id: number;
  name?: string;
  conditions?: ContactSegmentConditions;
}

// --- Contact field types ---

export type ContactFieldDataType = "text" | "number" | "boolean" | "date";

export interface ContactField {
  id: number;
  name: string;
  merge_tag: string;
  data_type: ContactFieldDataType;
  created_at: number;
  updated_at: number;
}

export interface GetContactFieldRequest {
  field_id: number;
}

export interface DeleteContactFieldRequest {
  field_id: number;
}

export interface CreateContactFieldRequest {
  name: string;
  merge_tag: string;
  data_type: ContactFieldDataType;
}

export interface UpdateContactFieldRequest {
  field_id: number;
  name?: string;
  merge_tag?: string;
  data_type?: ContactFieldDataType;
}

// --- Contact import types ---

export type ContactImportStatus = "created" | "started" | "finished" | "failed";

export interface ContactImport {
  id: number;
  status: ContactImportStatus;
  created_contacts_count?: number;
  updated_contacts_count?: number;
  contacts_over_limit_count?: number;
}

export type ContactImportFieldValue = string | number;

export interface ContactImportItem {
  email: string;
  fields?: Record<string, ContactImportFieldValue>;
  list_ids_included?: number[];
  list_ids_excluded?: number[];
  subscription_topics?: ContactSubscriptionTopic[];
}

export interface CreateContactImportRequest {
  contacts: ContactImportItem[];
}

export interface GetContactImportRequest {
  import_id: number;
}

// --- Contact export types ---

export type ContactExportStatus = "started" | "created" | "finished";

export interface ContactExport {
  id: number;
  status: ContactExportStatus;
  created_at: string;
  updated_at: string;
  url: string | null;
}

export type ContactExportFilterOperator =
  | "equal"
  | "not_equal"
  | "contains"
  | "not_contains"
  | "is_empty"
  | "is_not_empty";

export type ContactExportFilterValue =
  | string
  | number
  | boolean
  | string[]
  | number[];

export type ContactExportFilter =
  | {
      name: string;
      operator: "is_empty" | "is_not_empty";
    }
  | {
      name: string;
      operator: "equal" | "not_equal" | "contains" | "not_contains";
      value: ContactExportFilterValue;
    };

export interface CreateContactExportRequest {
  filters: ContactExportFilter[];
}

export interface GetContactExportRequest {
  export_id: number;
}

// --- Email campaign types ---

export type EmailCampaignDeliveryMode = "rapid" | "gradual";

export type EmailCampaignState =
  | "draft"
  | "scheduled"
  | "started"
  | "queued"
  | "paused"
  | "terminating"
  | "under_review"
  | "finished"
  | "failed"
  | "failed_immediately";

export interface EmailCampaignReplyTo {
  display_name?: string;
  local_part?: string;
  domain?: string;
}

export interface EmailCampaignTemplateAttributes {
  subject?: string;
  body_html?: string;
  body_text?: string | null;
  merge_tags?: string[];
}

export interface EmailCampaignDeliveryOptions {
  emails_per_hour?: number | null;
}

export interface EmailCampaignStateError {
  message?: string;
  rcpt_index?: number;
}

export interface EmailCampaignStateMetadata {
  reason?: string;
  error?: string;
  errors?: EmailCampaignStateError[];
  scheduled_at?: string;
}

export interface EmailCampaignTemplate {
  id?: number;
  subject?: string;
  merge_tags?: string[];
  body_html?: string | null;
  body_text?: string | null;
}

export interface EmailCampaign {
  id: number;
  domain_id: number;
  domain_name?: string;
  name: string;
  from_local_part?: string;
  from_display_name?: string;
  reply_to?: EmailCampaignReplyTo;
  current_state: EmailCampaignState;
  current_state_metadata?: EmailCampaignStateMetadata;
  created_at?: string;
  updated_at?: string;
  last_started_at?: string | null;
  last_started_at_date?: string;
  recipient_total_count?: number | null;
  contact_list_ids?: number[];
  contact_segment_ids?: number[];
  delivery_mode?: EmailCampaignDeliveryMode;
  delivery_options?: EmailCampaignDeliveryOptions;
  template?: EmailCampaignTemplate;
  subscription_topic_id?: number | null;
}

export interface EmailCampaignListResponse {
  data: EmailCampaign[];
  pagination?: Pagination;
}

export interface EmailCampaignStats {
  delivery_count: number;
  open_count: number;
  click_count: number;
  bounce_count: number;
  unsubscription_count: number;
  sent_count: number;
  spam_count: number;
  delivery_rate: number;
  open_rate: number;
  click_rate: number;
  bounce_rate: number;
  spam_rate: number;
  unsubscription_rate: number;
}

export interface ListEmailCampaignsParams {
  token?: number;
  per_page?: number;
  search?: string;
}

export interface CreateEmailCampaignRequest {
  name: string;
  domain_id: number;
  from_local_part: string;
  template_attributes: EmailCampaignTemplateAttributes & { subject: string };
  from_display_name?: string;
  reply_to?: EmailCampaignReplyTo;
  delivery_mode?: EmailCampaignDeliveryMode;
  delivery_options?: EmailCampaignDeliveryOptions;
  contact_list_ids?: number[];
  contact_segment_ids?: number[];
  subscription_topic_id?: number;
}

export interface UpdateEmailCampaignParams {
  name?: string;
  domain_id?: number;
  from_local_part?: string;
  from_display_name?: string;
  reply_to?: EmailCampaignReplyTo;
  template_attributes?: EmailCampaignTemplateAttributes;
  delivery_mode?: EmailCampaignDeliveryMode;
  delivery_options?: EmailCampaignDeliveryOptions;
  contact_list_ids?: number[];
  contact_segment_ids?: number[];
  subscription_topic_id?: number;
}

export interface UpdateEmailCampaignRequest extends UpdateEmailCampaignParams {
  email_campaign_id: number;
}

export interface GetEmailCampaignRequest {
  email_campaign_id: number;
}

export interface DeleteEmailCampaignRequest {
  email_campaign_id: number;
}

export interface StartEmailCampaignRequest {
  email_campaign_id: number;
}

export interface ScheduleEmailCampaignRequest {
  email_campaign_id: number;
  datetime: string;
}

export interface CancelEmailCampaignRequest {
  email_campaign_id: number;
}

export interface TerminateEmailCampaignRequest {
  email_campaign_id: number;
}

export interface ResetEmailCampaignRequest {
  email_campaign_id: number;
}

export interface GetEmailCampaignStatsRequest {
  email_campaign_id: number;
  start_date?: string;
  end_date?: string;
}

// --- Subscription topic types ---

export interface SubscriptionTopic {
  id: number;
  name: string;
  description: string | null;
  /** The domain the topic is limited to; `null` when it covers every domain. */
  domain_id: number | null;
  /** Set on a deleted topic, which only get-subscription-topic returns. */
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionTopicListResponse {
  data: SubscriptionTopic[];
  pagination?: Pagination;
}

export interface GetSubscriptionTopicRequest {
  subscription_topic_id: number;
}

// --- General / account-admin types ---

export interface MailtrapAccount {
  id: number;
  name: string;
  access_levels: Array<10 | 100 | 1000>;
}

export interface ListAccountAccessesRequest {
  domain_uuids?: string[];
  inbox_ids?: string[];
  project_ids?: string[];
}

export interface RemoveAccountAccessRequest {
  account_access_id: number;
}

export type PermissionResourceType =
  | "account"
  | "project"
  | "inbox"
  | "domain"
  | "billing";

export interface PermissionUpdateItem {
  resource_id: number | string;
  resource_type: PermissionResourceType;
  access_level?: 10 | 100 | "admin" | "viewer";
  destroy?: boolean;
}

export interface BulkUpdatePermissionsRequest {
  account_access_id: number;
  permissions: PermissionUpdateItem[];
}

export type ApiTokenAccessLevel = 10 | 100;

export interface ApiTokenResourcePermission {
  resource_type: PermissionResourceType;
  resource_id: number | string;
  access_level: ApiTokenAccessLevel;
}

export interface CreateApiTokenRequest {
  name: string;
  expires_at?: string | null;
  resources?: ApiTokenResourcePermission[];
}

export interface ApiTokenRequest {
  api_token_id: number;
}

export interface ResetApiTokenRequest {
  api_token_id: number;
  expires_at?: string | null;
}

// --- Organization / sub-account types ---

export interface SubAccount {
  id: number;
  name: string;
}

export interface CreateSubAccountRequest {
  name: string;
}

export interface DeleteSubAccountRequest {
  sub_account_id: number;
}

// --- Domain types ---

/** Domain-scoped tools take domain_id, or the legacy sending_domain_id. */
export interface DomainIdRequest {
  domain_id?: number;
  /** Legacy alias for domain_id. */
  sending_domain_id?: number;
}

export interface GetDomainRequest extends DomainIdRequest {
  include_setup_instructions?: boolean;
}

export interface SendDomainSetupInstructionsRequest extends DomainIdRequest {
  email: string;
}

// --- Company info types ---

export type CompanyInfoLevel = "business" | "individual";

export interface CompanyInfo {
  name: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  phone: string | null;
  zip_code: string | null;
  privacy_policy_url: string | null;
  terms_of_service_url: string | null;
  website_url: string | null;
  info_level: CompanyInfoLevel;
}

export type GetCompanyInfoRequest = DomainIdRequest;

// --- Tracking opt-out types ---

export interface TrackingOptOut {
  id: string;
  email: string;
  created_at: string;
  domain_name: string | null;
}

export interface ListTrackingOptOutsRequest {
  email?: string;
  start_time?: string;
  end_time?: string;
  last_id?: string;
}

export interface CreateTrackingOptOutRequest {
  email: string;
  domain_id: number;
}

export interface DeleteTrackingOptOutRequest {
  tracking_opt_out_id: string;
}
