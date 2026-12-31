import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListPromptsRequestSchema,
  ListResourcesRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import CONFIG from "./config";
import { setMcpClientInfoProvider } from "./client";

// Environment variables are now set directly by MCPB from user_config
// No need to process them here

import {
  sendEmailSchema,
  sendEmail,
  batchSendTransactionalEmailSchema,
  batchSendTransactionalEmail,
  batchSendBulkEmailSchema,
  batchSendBulkEmail,
} from "./tools/sendEmail";
import {
  createTemplate,
  createTemplateSchema,
  deleteTemplate,
  deleteTemplateSchema,
  listTemplates,
  listTemplatesSchema,
  getTemplate,
  getTemplateSchema,
  updateTemplate,
  updateTemplateSchema,
} from "./tools/templates";
import {
  sendSandboxEmail,
  sendSandboxEmailSchema,
  batchSendSandboxEmail,
  batchSendSandboxEmailSchema,
  getMessages,
  getMessagesSchema,
  showEmailMessage,
  showEmailMessageSchema,
  listProjects,
  listProjectsSchema,
  createProject,
  createProjectSchema,
  getProject,
  getProjectSchema,
  updateProject,
  updateProjectSchema,
  deleteProject,
  deleteProjectSchema,
  createSandbox,
  createSandboxSchema,
  getSandbox,
  getSandboxSchema,
  updateSandbox,
  updateSandboxSchema,
  deleteSandbox,
  deleteSandboxSchema,
  cleanSandbox,
  cleanSandboxSchema,
  // Sandbox management additions
  listSandboxes,
  listSandboxesSchema,
  sandboxActionSchema,
  markSandboxAsRead,
  resetSandboxCredentials,
  enableSandboxEmailAddress,
  resetSandboxEmailAddress,
  // Message management additions
  sandboxMessageSchema,
  forwardSandboxMessageSchema,
  updateSandboxMessageSchema,
  forwardSandboxMessage,
  updateSandboxMessage,
  deleteSandboxMessage,
  getSandboxMessageSpamScore,
  getSandboxMessageHtmlAnalysis,
  getSandboxMessageHeaders,
  getSandboxMessageHtml,
  getSandboxMessageText,
  getSandboxMessageRaw,
  getSandboxMessageEml,
  getSandboxMessageHtmlSource,
  // Attachment additions
  getSandboxAttachmentSchema,
  listSandboxAttachments,
  getSandboxAttachment,
} from "./tools/sandbox";
import { getSendingStats, getSendingStatsSchema } from "./tools/stats";
import {
  getMarketingStats,
  getMarketingStatsSchema,
} from "./tools/marketingStats";
import {
  listEmailLogs,
  listEmailLogsSchema,
  getEmailLogMessage,
  getEmailLogMessageSchema,
} from "./tools/emailLogs";
import {
  listDomains,
  listDomainsSchema,
  getDomain,
  getDomainSchema,
  createDomain,
  createDomainSchema,
  updateDomain,
  updateDomainSchema,
  deleteDomain,
  deleteDomainSchema,
  sendDomainSetupInstructions,
  sendDomainSetupInstructionsSchema,
} from "./tools/domains";
import {
  getCompanyInfo,
  getCompanyInfoSchema,
  createCompanyInfo,
  createCompanyInfoSchema,
  updateCompanyInfo,
  updateCompanyInfoSchema,
} from "./tools/companyInfo";
import {
  listSuppressions,
  listSuppressionsSchema,
  createSuppression,
  createSuppressionSchema,
  deleteSuppression,
  deleteSuppressionSchema,
} from "./tools/suppressions";
import {
  listTrackingOptOuts,
  listTrackingOptOutsSchema,
  createTrackingOptOut,
  createTrackingOptOutSchema,
  deleteTrackingOptOut,
  deleteTrackingOptOutSchema,
} from "./tools/trackingOptOuts";
import {
  listWebhooks,
  listWebhooksSchema,
  getWebhook,
  getWebhookSchema,
  createWebhook,
  createWebhookSchema,
  updateWebhook,
  updateWebhookSchema,
  deleteWebhook,
  deleteWebhookSchema,
} from "./tools/webhooks";
import {
  listContacts,
  listContactsSchema,
  getContact,
  getContactSchema,
  createContact,
  createContactSchema,
  updateContact,
  updateContactSchema,
  deleteContact,
  deleteContactSchema,
  createContactEvent,
  createContactEventSchema,
} from "./tools/contacts";
import {
  listContactLists,
  listContactListsSchema,
  getContactList,
  getContactListSchema,
  createContactList,
  createContactListSchema,
  updateContactList,
  updateContactListSchema,
  deleteContactList,
  deleteContactListSchema,
} from "./tools/contactLists";
import {
  listContactSegments,
  listContactSegmentsSchema,
  getContactSegment,
  getContactSegmentSchema,
  createContactSegment,
  createContactSegmentSchema,
  updateContactSegment,
  updateContactSegmentSchema,
  deleteContactSegment,
  deleteContactSegmentSchema,
} from "./tools/contactSegments";
import {
  listContactFields,
  listContactFieldsSchema,
  getContactField,
  getContactFieldSchema,
  createContactField,
  createContactFieldSchema,
  updateContactField,
  updateContactFieldSchema,
  deleteContactField,
  deleteContactFieldSchema,
} from "./tools/contactFields";
import {
  createContactImport,
  createContactImportSchema,
  getContactImport,
  getContactImportSchema,
} from "./tools/contactImports";
import {
  createContactExport,
  createContactExportSchema,
  getContactExport,
  getContactExportSchema,
} from "./tools/contactExports";
import {
  listEmailCampaigns,
  listEmailCampaignsSchema,
  getEmailCampaign,
  getEmailCampaignSchema,
  createEmailCampaign,
  createEmailCampaignSchema,
  updateEmailCampaign,
  updateEmailCampaignSchema,
  deleteEmailCampaign,
  deleteEmailCampaignSchema,
  startEmailCampaign,
  startEmailCampaignSchema,
  scheduleEmailCampaign,
  scheduleEmailCampaignSchema,
  cancelEmailCampaign,
  cancelEmailCampaignSchema,
  terminateEmailCampaign,
  terminateEmailCampaignSchema,
  resetEmailCampaign,
  resetEmailCampaignSchema,
  getEmailCampaignStats,
  getEmailCampaignStatsSchema,
} from "./tools/emailCampaigns";
import {
  listSubscriptionTopics,
  listSubscriptionTopicsSchema,
  getSubscriptionTopic,
  getSubscriptionTopicSchema,
} from "./tools/subscriptionTopics";
import { listAccounts, listAccountsSchema } from "./tools/accounts";
import { getBillingUsage, getBillingUsageSchema } from "./tools/billing";
import {
  listAccountAccesses,
  listAccountAccessesSchema,
  removeAccountAccess,
  removeAccountAccessSchema,
} from "./tools/accountAccesses";
import {
  getPermissionResources,
  getPermissionResourcesSchema,
  bulkUpdatePermissions,
  bulkUpdatePermissionsSchema,
} from "./tools/permissions";
import {
  listApiTokens,
  listApiTokensSchema,
  createApiToken,
  createApiTokenSchema,
  apiTokenSchema,
  getApiToken,
  resetApiTokenSchema,
  resetApiToken,
  deleteApiToken,
} from "./tools/apiTokens";
import {
  listSubAccounts,
  listSubAccountsSchema,
  createSubAccount,
  createSubAccountSchema,
  deleteSubAccount,
  deleteSubAccountSchema,
} from "./tools/organizations";
import {
  listInboundFolders,
  listInboundFoldersSchema,
  getInboundFolder,
  getInboundFolderSchema,
  createInboundFolder,
  createInboundFolderSchema,
  updateInboundFolder,
  updateInboundFolderSchema,
  deleteInboundFolder,
  deleteInboundFolderSchema,
  listInboundInboxes,
  listInboundInboxesSchema,
  getInboundInbox,
  getInboundInboxSchema,
  createInboundInbox,
  createInboundInboxSchema,
  updateInboundInbox,
  updateInboundInboxSchema,
  deleteInboundInbox,
  deleteInboundInboxSchema,
  listInboundMessages,
  listInboundMessagesSchema,
  getInboundMessage,
  getInboundMessageSchema,
  deleteInboundMessage,
  deleteInboundMessageSchema,
  replyToInboundMessage,
  replyToInboundMessageSchema,
  replyAllToInboundMessage,
  replyAllToInboundMessageSchema,
  forwardInboundMessage,
  forwardInboundMessageSchema,
  listInboundThreads,
  listInboundThreadsSchema,
  getInboundThread,
  getInboundThreadSchema,
  deleteInboundThread,
  deleteInboundThreadSchema,
  listInboundForwardRules,
  listInboundForwardRulesSchema,
  getInboundForwardRule,
  getInboundForwardRuleSchema,
  createInboundForwardRule,
  createInboundForwardRuleSchema,
  updateInboundForwardRule,
  updateInboundForwardRuleSchema,
  deleteInboundForwardRule,
  deleteInboundForwardRuleSchema,
} from "./tools/inbound";
import { resolveToolName } from "./tools/deprecatedToolAliases";

// Define the tools registry
const tools = [
  {
    name: "send-email",
    description:
      "Send an email to your recipient email address using Mailtrap Email API. You can send emails to multiple recipients at once. Not idempotent: a repeated call sends the email again.",
    inputSchema: sendEmailSchema,
    handler: sendEmail,
    annotations: {
      destructiveHint: false,
      idempotentHint: false,
    },
  },
  {
    name: "batch-send-transactional-email",
    description:
      "Send a batch of transactional emails in one Mailtrap API call. Shared fields go on `base`; per-recipient overrides go in `requests[]`. Each request must include `to`. Not idempotent: a repeated call sends the batch again.",
    inputSchema: batchSendTransactionalEmailSchema,
    handler: batchSendTransactionalEmail,
    annotations: {
      destructiveHint: false,
      idempotentHint: false,
    },
  },
  {
    name: "batch-send-bulk-email",
    description:
      "Send a batch of bulk emails (Mailtrap bulk-stream API) in one call. Shared fields go on `base`; per-recipient overrides go in `requests[]`. Each request must include at least one of `to`/`cc`/`bcc`. Not idempotent: a repeated call sends the batch again.",
    inputSchema: batchSendBulkEmailSchema,
    handler: batchSendBulkEmail,
    annotations: {
      destructiveHint: false,
      idempotentHint: false,
    },
  },
  {
    name: "create-template",
    description: "Create a new email template",
    inputSchema: createTemplateSchema,
    handler: createTemplate,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "list-templates",
    description:
      "List the account's email templates with page-token pagination (`token`, `per_page`)." +
      " Pages are offsets over the newest-first list, so after deleting templates list again from token 1 instead of continuing with the next token.",
    inputSchema: listTemplatesSchema,
    handler: listTemplates,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "get-template",
    description:
      "Get a single email template by ID, including subject, category, and HTML/text body.",
    inputSchema: getTemplateSchema,
    handler: getTemplate,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "update-template",
    description: "Update an existing email template",
    inputSchema: updateTemplateSchema,
    handler: updateTemplate,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "delete-template",
    description: "Delete an existing email template",
    inputSchema: deleteTemplateSchema,
    handler: deleteTemplate,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "send-sandbox-email",
    description:
      "Send an email in sandbox mode to a sandbox without delivering to your recipients",
    inputSchema: sendSandboxEmailSchema,
    handler: sendSandboxEmail,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "batch-send-sandbox-email",
    description:
      "Send a batch of emails in sandbox mode to a sandbox in one Mailtrap API call. Shared fields go on `base`; per-recipient overrides go in `requests[]`. Requires `sandbox_id` or the MAILTRAP_SANDBOX_ID env var.",
    inputSchema: batchSendSandboxEmailSchema,
    handler: batchSendSandboxEmail,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "get-sandbox-messages",
    description: "Get list of messages from a sandbox",
    inputSchema: getMessagesSchema,
    handler: getMessages,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "show-sandbox-email-message",
    description:
      "Show sandbox email message details and content from a sandbox. Optionally include spam report (SpamAssassin score) and HTML analysis (client compatibility) for email testing workflows.",
    inputSchema: showEmailMessageSchema,
    handler: showEmailMessage,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "list-sandbox-projects",
    description:
      "List all sandbox projects and their sandboxes in your Mailtrap account",
    inputSchema: listProjectsSchema,
    handler: listProjects,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "create-sandbox-project",
    description: "Create a new sandbox project to group sandboxes",
    inputSchema: createProjectSchema,
    handler: createProject,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "get-sandbox-project",
    description:
      "Get a sandbox project by ID, including its sandboxes and email counts",
    inputSchema: getProjectSchema,
    handler: getProject,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "update-sandbox-project",
    description: "Rename an existing sandbox project",
    inputSchema: updateProjectSchema,
    handler: updateProject,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "delete-sandbox-project",
    description: "Delete a sandbox project and all its sandboxes",
    inputSchema: deleteProjectSchema,
    handler: deleteProject,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "create-sandbox",
    description:
      "Create a new sandbox within a project. Returns SMTP credentials for the new sandbox.",
    inputSchema: createSandboxSchema,
    handler: createSandbox,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "get-sandbox",
    description:
      "Get sandbox details including SMTP credentials, email counts, and status",
    inputSchema: getSandboxSchema,
    handler: getSandbox,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "update-sandbox",
    description: "Update a sandbox name or email username",
    inputSchema: updateSandboxSchema,
    handler: updateSandbox,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "delete-sandbox",
    description: "Delete a sandbox and all its messages",
    inputSchema: deleteSandboxSchema,
    handler: deleteSandbox,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "clean-sandbox",
    description:
      "Delete all messages from a sandbox without deleting the sandbox itself",
    inputSchema: cleanSandboxSchema,
    handler: cleanSandbox,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "list-sandboxes",
    description:
      "List all sandboxes accessible to the API token across projects",
    inputSchema: listSandboxesSchema,
    handler: listSandboxes,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "mark-sandbox-as-read",
    description: "Mark all messages in a sandbox as read",
    inputSchema: sandboxActionSchema,
    handler: markSandboxAsRead,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "reset-sandbox-credentials",
    description: "Reset the SMTP credentials for a sandbox",
    inputSchema: sandboxActionSchema,
    handler: resetSandboxCredentials,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "enable-sandbox-email-address",
    description: "Enable the receive-by-email address for a sandbox",
    inputSchema: sandboxActionSchema,
    handler: enableSandboxEmailAddress,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "reset-sandbox-email-address",
    description: "Generate a new receive-by-email address for a sandbox",
    inputSchema: sandboxActionSchema,
    handler: resetSandboxEmailAddress,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "forward-sandbox-message",
    description:
      "Forward a sandbox message to an email address (counts against your monthly forwarding quota)",
    inputSchema: forwardSandboxMessageSchema,
    handler: forwardSandboxMessage,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "update-sandbox-message",
    description: "Mark a sandbox message as read or unread",
    inputSchema: updateSandboxMessageSchema,
    handler: updateSandboxMessage,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "delete-sandbox-message",
    description: "Delete a single sandbox message",
    inputSchema: sandboxMessageSchema,
    handler: deleteSandboxMessage,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "get-sandbox-message-spam-score",
    description:
      "Get the SpamAssassin spam report for a sandbox message (score, rules, report).",
    inputSchema: sandboxMessageSchema,
    handler: getSandboxMessageSpamScore,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "get-sandbox-message-html-analysis",
    description:
      "Get HTML analysis for a sandbox message (client compatibility, problematic elements).",
    inputSchema: sandboxMessageSchema,
    handler: getSandboxMessageHtmlAnalysis,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "get-sandbox-message-headers",
    description: "Get the parsed mail headers for a sandbox message.",
    inputSchema: sandboxMessageSchema,
    handler: getSandboxMessageHeaders,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "get-sandbox-message-html",
    description: "Get the rendered HTML body of a sandbox message.",
    inputSchema: sandboxMessageSchema,
    handler: getSandboxMessageHtml,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "get-sandbox-message-text",
    description: "Get the plain-text body of a sandbox message.",
    inputSchema: sandboxMessageSchema,
    handler: getSandboxMessageText,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "get-sandbox-message-raw",
    description: "Get the raw message (MIME-formatted) for a sandbox message.",
    inputSchema: sandboxMessageSchema,
    handler: getSandboxMessageRaw,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "get-sandbox-message-eml",
    description: "Get a sandbox message as an EML file payload.",
    inputSchema: sandboxMessageSchema,
    handler: getSandboxMessageEml,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "get-sandbox-message-html-source",
    description: "Get the unrendered HTML source of a sandbox message.",
    inputSchema: sandboxMessageSchema,
    handler: getSandboxMessageHtmlSource,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "list-sandbox-attachments",
    description: "List all attachments on a sandbox message.",
    inputSchema: sandboxMessageSchema,
    handler: listSandboxAttachments,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "get-sandbox-attachment",
    description:
      "Get the metadata and download URL for a single sandbox attachment.",
    inputSchema: getSandboxAttachmentSchema,
    handler: getSandboxAttachment,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "get-sending-stats",
    description:
      "Get email sending statistics (delivery, bounce, open, click, spam rates) for a date range. Optionally break down by domain, category, email service provider, or date. Covers Email API/SMTP traffic only; for Email Marketing campaigns and automations use get-marketing-stats.",
    inputSchema: getSendingStatsSchema,
    handler: getSendingStats,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "get-marketing-stats",
    description:
      "Get aggregated Email Marketing statistics (sent, delivery, bounce, open, click, spam and unsubscription counts and rates) across campaigns and/or automations for a date range; optionally filter by domain, source (campaigns or automations) or email service provider. Rates are fractions from 0 to 1: `delivery_rate` and `bounce_rate` are shares of `sent_count`, the other rates are shares of `delivery_count`. Email API/SMTP traffic is reported by get-sending-stats instead.",
    inputSchema: getMarketingStatsSchema,
    handler: getMarketingStats,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "list-email-logs",
    description:
      "List sent email logs (delivery history) with optional pagination and filters; use to debug delivery issues.",
    inputSchema: listEmailLogsSchema,
    handler: listEmailLogs,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "get-email-log-message",
    description:
      "Get a single email log message by ID (UUID) to inspect delivery status and event history.",
    inputSchema: getEmailLogMessageSchema,
    handler: getEmailLogMessage,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "list-domains",
    description: "List domains and their DNS verification status",
    inputSchema: listDomainsSchema,
    handler: listDomains,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "get-domain",
    description:
      "Get a domain by ID and its verification status. Optionally include DNS setup instructions via include_setup_instructions.",
    inputSchema: getDomainSchema,
    handler: getDomain,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "create-domain",
    description: "Create a new domain",
    inputSchema: createDomainSchema,
    handler: createDomain,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "update-domain",
    description: "Update a domain's tracking and inbound settings.",
    inputSchema: updateDomainSchema,
    handler: updateDomain,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "delete-domain",
    description: "Delete a domain",
    inputSchema: deleteDomainSchema,
    handler: deleteDomain,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "send-domain-setup-instructions",
    description:
      "Email DNS setup instructions for a domain to a given address.",
    inputSchema: sendDomainSetupInstructionsSchema,
    handler: sendDomainSetupInstructions,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "get-company-info",
    description:
      "Get the company info of a domain, used for domain compliance verification.",
    inputSchema: getCompanyInfoSchema,
    handler: getCompanyInfo,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "create-company-info",
    description:
      "Set the company info of a domain, required for domain compliance verification.",
    inputSchema: createCompanyInfoSchema,
    handler: createCompanyInfo,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "update-company-info",
    description: "Update the company info of a domain.",
    inputSchema: updateCompanyInfoSchema,
    handler: updateCompanyInfo,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "list-suppressions",
    description:
      "List or search suppressions. Optionally filter by email, and with `include_topic_unsubscriptions` also list contacts who unsubscribed from a subscription topic. Returns up to 1000 suppressions per call.",
    inputSchema: listSuppressionsSchema,
    handler: listSuppressions,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "create-suppression",
    description:
      "Add an email address to the account's suppression list, so Mailtrap stops delivering to it.",
    inputSchema: createSuppressionSchema,
    handler: createSuppression,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "delete-suppression",
    description:
      "Delete a suppression by ID. Mailtrap will resume delivery to this email unless it gets suppressed again.",
    inputSchema: deleteSuppressionSchema,
    handler: deleteSuppression,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "list-tracking-opt-outs",
    description:
      "List email addresses excluded from open and click tracking. Returns up to 1000 records per call.",
    inputSchema: listTrackingOptOutsSchema,
    handler: listTrackingOptOuts,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "create-tracking-opt-out",
    description:
      "Exclude an email address from open and click tracking for a domain.",
    inputSchema: createTrackingOptOutSchema,
    handler: createTrackingOptOut,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "delete-tracking-opt-out",
    description:
      "Remove an email address from the tracking opt-out list, so open and click tracking applies to it again.",
    inputSchema: deleteTrackingOptOutSchema,
    handler: deleteTrackingOptOut,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "list-webhooks",
    description: "List all webhooks for the account.",
    inputSchema: listWebhooksSchema,
    handler: listWebhooks,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "get-webhook",
    description: "Get a single webhook by ID.",
    inputSchema: getWebhookSchema,
    handler: getWebhook,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "create-webhook",
    description:
      "Create a webhook. `webhook_type` may be `email_sending`, `campaigns`, `audit_log`, or `inbound_receiving`; `email_sending` and `campaigns` need `event_types`; for `inbound_receiving`, `inbound_inbox_id` is optional (scopes the webhook to one inbox — omit to apply to all inboxes). The response includes a `signing_secret` for verifying webhook payload signatures — this secret is returned only on creation, so store it now.",
    inputSchema: createWebhookSchema,
    handler: createWebhook,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "update-webhook",
    description:
      "Update a webhook's mutable fields (`url`, `active`, `payload_format`, `event_types`, `inbound_inbox_id`). `webhook_type`, `sending_stream`, and `domain_id` cannot be changed after creation.",
    inputSchema: updateWebhookSchema,
    handler: updateWebhook,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "delete-webhook",
    description:
      "Permanently delete a webhook by ID. Returns the deleted webhook record.",
    inputSchema: deleteWebhookSchema,
    handler: deleteWebhook,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "list-contacts",
    description:
      "List the account's contacts, one page at a time: pass the `next_token` of a response as `token` to get the next page. A full page always comes with a `next_token`, so the page after it can be empty. Optionally filter by `list_id`, `segment_id`, `status`, or `email` (substring); a contact must match every filter.",
    inputSchema: listContactsSchema,
    handler: listContacts,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "get-contact",
    description:
      "Get a contact by ID or email address. Returns the full contact record including list memberships, status, custom fields, and `subscription_topics` (its topic preferences per domain; absent without Subscription Topics on the account, `null` when they couldn't be read).",
    inputSchema: getContactSchema,
    handler: getContact,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "create-contact",
    description:
      "Create a new contact. Requires `email`; optionally accepts custom `fields`, `list_ids` to subscribe to, `unsubscribed` to start in unsubscribed status, and `subscription_topics` preferences.",
    inputSchema: createContactSchema,
    handler: createContact,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "update-contact",
    description:
      "Update a contact (identified by ID or email). `list_ids` replaces the membership set; `list_ids_included`/`list_ids_excluded` add/remove without disturbing the rest. `subscription_topics` sets the given topic and domain pairs and keeps the others.",
    inputSchema: updateContactSchema,
    handler: updateContact,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "delete-contact",
    description:
      "Permanently delete a contact by ID or email. Returns the deleted contact record when available.",
    inputSchema: deleteContactSchema,
    handler: deleteContact,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "create-contact-event",
    description:
      "Record a contact event (by `name` + arbitrary `params`) against a contact ID or email. Used to trigger automations.",
    inputSchema: createContactEventSchema,
    handler: createContactEvent,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "list-contact-lists",
    description:
      "List all contact lists for the account. Optionally filter by name with `search` (case-insensitive match).",
    inputSchema: listContactListsSchema,
    handler: listContactLists,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "get-contact-list",
    description: "Get a contact list by ID.",
    inputSchema: getContactListSchema,
    handler: getContactList,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "create-contact-list",
    description: "Create a new contact list.",
    inputSchema: createContactListSchema,
    handler: createContactList,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "update-contact-list",
    description: "Rename an existing contact list.",
    inputSchema: updateContactListSchema,
    handler: updateContactList,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "delete-contact-list",
    description: "Permanently delete a contact list by ID.",
    inputSchema: deleteContactListSchema,
    handler: deleteContactList,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "list-contact-segments",
    description:
      "List the account's contact segments with page-token pagination (`token`, `per_page`). Each segment comes with its conditions but without contact counts; get-contact-segment has those.",
    inputSchema: listContactSegmentsSchema,
    handler: listContactSegments,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "get-contact-segment",
    description:
      "Get a contact segment by ID, with its conditions and contact counts (`stats`). To list its contacts, use list-contacts with `segment_id`.",
    inputSchema: getContactSegmentSchema,
    handler: getContactSegment,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "create-contact-segment",
    description:
      "Create a contact segment from a `name` and optional `conditions` that select its contacts.",
    inputSchema: createContactSegmentSchema,
    handler: createContactSegment,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "update-contact-segment",
    description:
      "Update a contact segment's `name`, `conditions`, or both; fields left out are unchanged. `conditions` replaces all conditions, and `[]` removes them.",
    inputSchema: updateContactSegmentSchema,
    handler: updateContactSegment,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "delete-contact-segment",
    description:
      "Permanently delete a contact segment by ID. Draft campaigns lose it from their audience: if a draft excludes this segment, its contacts are no longer excluded from that campaign. Fails while a campaign that uses it is scheduled, under review, queued, or sending.",
    inputSchema: deleteContactSegmentSchema,
    handler: deleteContactSegment,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "list-contact-fields",
    description: "List all contact field definitions for the account.",
    inputSchema: listContactFieldsSchema,
    handler: listContactFields,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "get-contact-field",
    description: "Get a contact field definition by ID.",
    inputSchema: getContactFieldSchema,
    handler: getContactField,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "create-contact-field",
    description:
      "Create a new contact field definition. `merge_tag` must be unique and is used in template variables.",
    inputSchema: createContactFieldSchema,
    handler: createContactField,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "update-contact-field",
    description:
      "Update a contact field definition. Any combination of `name`, `merge_tag`, or `data_type` can be changed.",
    inputSchema: updateContactFieldSchema,
    handler: updateContactField,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "delete-contact-field",
    description: "Permanently delete a contact field definition by ID.",
    inputSchema: deleteContactFieldSchema,
    handler: deleteContactField,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "create-contact-import",
    description:
      "Bulk import contacts. Returns an import job record; poll status via `get-contact-import`.",
    inputSchema: createContactImportSchema,
    handler: createContactImport,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "get-contact-import",
    description:
      "Get the status of a contact import job, including created/updated/over-limit counts.",
    inputSchema: getContactImportSchema,
    handler: getContactImport,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "create-contact-export",
    description:
      "Export contacts matching a set of AND-combined filters. Returns an export job; poll status with `get-contact-export` to retrieve the download URL.",
    inputSchema: createContactExportSchema,
    handler: createContactExport,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "get-contact-export",
    description:
      "Get the status of a contact export job. Once `status` is `finished`, the `url` field holds the download link.",
    inputSchema: getContactExportSchema,
    handler: getContactExport,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "list-email-campaigns",
    description:
      "List the account's email campaigns, newest first, with page-token pagination (`token`, `per_page`). Optionally filter by name with `search`.",
    inputSchema: listEmailCampaignsSchema,
    handler: listEmailCampaigns,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "get-email-campaign",
    description: "Get an email campaign by ID.",
    inputSchema: getEmailCampaignSchema,
    handler: getEmailCampaign,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "create-email-campaign",
    description:
      "Create a new email campaign in the `draft` state; requires `name`, `domain_id`, `from_local_part`, and a `template_attributes.subject`.",
    inputSchema: createEmailCampaignSchema,
    handler: createEmailCampaign,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "update-email-campaign",
    description:
      "Update a `draft` email campaign; only the provided fields change, and campaigns in any other state cannot be updated.",
    inputSchema: updateEmailCampaignSchema,
    handler: updateEmailCampaign,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "delete-email-campaign",
    description:
      "Delete an email campaign by ID; only a campaign in the `draft` state can be deleted.",
    inputSchema: deleteEmailCampaignSchema,
    handler: deleteEmailCampaign,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "start-email-campaign",
    description:
      "Start sending a `draft` email campaign immediately; only `draft` campaigns can be started.",
    inputSchema: startEmailCampaignSchema,
    handler: startEmailCampaign,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "schedule-email-campaign",
    description:
      "Schedule a `draft` email campaign to start sending at `datetime` (ISO 8601, must be in the future and no more than 1 month ahead); only `draft` campaigns can be scheduled.",
    inputSchema: scheduleEmailCampaignSchema,
    handler: scheduleEmailCampaign,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "cancel-email-campaign",
    description:
      "Cancel a `scheduled` email campaign, returning it to `draft`; only `scheduled` campaigns can be cancelled.",
    inputSchema: cancelEmailCampaignSchema,
    handler: cancelEmailCampaign,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "terminate-email-campaign",
    description:
      "Terminate an email campaign that is currently sending (`started`, `queued`, or `paused`), aborting the in-flight send.",
    inputSchema: terminateEmailCampaignSchema,
    handler: terminateEmailCampaign,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "reset-email-campaign",
    description:
      "Reset a `scheduled` email campaign back to `draft`; only `scheduled` campaigns can be reset.",
    inputSchema: resetEmailCampaignSchema,
    handler: resetEmailCampaign,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "get-email-campaign-stats",
    description:
      "Get aggregated performance statistics for an email campaign; optionally narrow the window with `start_date`/`end_date` (`YYYY-MM-DD`).",
    inputSchema: getEmailCampaignStatsSchema,
    handler: getEmailCampaignStats,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "list-subscription-topics",
    description:
      "List the account's subscription topics, with page-token pagination (`token`, `per_page`). Deleted topics are left out. A topic with `domain_id: null` covers every domain. Needs Subscription Topics on the account (a 403 otherwise).",
    inputSchema: listSubscriptionTopicsSchema,
    handler: listSubscriptionTopics,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "get-subscription-topic",
    description:
      "Get a subscription topic by ID. A deleted topic is returned too, with `deleted_at` set. A topic with `domain_id: null` covers every domain. Needs Subscription Topics on the account (a 403 otherwise).",
    inputSchema: getSubscriptionTopicSchema,
    handler: getSubscriptionTopic,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "list-accounts",
    description:
      "List Mailtrap accounts accessible to the API token, with each account's access levels.",
    inputSchema: listAccountsSchema,
    handler: listAccounts,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "get-billing-usage",
    description:
      "Get the current billing cycle usage for the account (sending and testing plans, limits, and current counts).",
    inputSchema: getBillingUsageSchema,
    handler: getBillingUsage,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "list-account-accesses",
    description:
      "List account accesses (users, invites, API tokens) for the account. Optionally scope by domain UUIDs, sandbox IDs, or project IDs. Requires account admin/owner permissions.",
    inputSchema: listAccountAccessesSchema,
    handler: listAccountAccesses,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "remove-account-access",
    description:
      "Remove an account access by ID. For User specifiers this revokes permissions; for Invite or ApiToken specifiers it removes the specifier itself. Requires admin/owner.",
    inputSchema: removeAccountAccessSchema,
    handler: removeAccountAccess,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "get-permission-resources",
    description:
      "Get all resources (sandboxes, projects, domains, billing, account) to which the API token has admin access, nested by hierarchy.",
    inputSchema: getPermissionResourcesSchema,
    handler: getPermissionResources,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "bulk-update-permissions",
    description:
      "Bulk create, update, or destroy permissions for an account access. Existing (resource_type, resource_id) pairs are updated; new ones are created. Set `destroy: true` to remove.",
    inputSchema: bulkUpdatePermissionsSchema,
    handler: bulkUpdatePermissions,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "list-api-tokens",
    description: "List all API tokens for the account.",
    inputSchema: listApiTokensSchema,
    handler: listApiTokens,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "create-api-token",
    description:
      "Create a new API token. The response includes the secret `token` value — this is the **only time** the full token is returned, so store it immediately.",
    inputSchema: createApiTokenSchema,
    handler: createApiToken,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "get-api-token",
    description:
      "Get an API token by ID. The secret token value is NOT returned here — only the metadata (name, last 4 digits, resources).",
    inputSchema: apiTokenSchema,
    handler: getApiToken,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "reset-api-token",
    description:
      "Reset (rotate) an API token by ID. The response includes the **new** secret `token` value — returned only on this call, so store it immediately. The previous token is invalidated.",
    inputSchema: resetApiTokenSchema,
    handler: resetApiToken,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "delete-api-token",
    description:
      "Permanently delete an API token by ID. The token can no longer authenticate after deletion.",
    inputSchema: apiTokenSchema,
    handler: deleteApiToken,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "list-sub-accounts",
    description:
      "List sub-accounts in the organization. Requires `MAILTRAP_ORGANIZATION_ID` env var and sub-account management permissions.",
    inputSchema: listSubAccountsSchema,
    handler: listSubAccounts,
    annotations: {
      readOnlyHint: true,
    },
  },
  {
    name: "create-sub-account",
    description:
      "Create a new sub-account under the organization. Requires `MAILTRAP_ORGANIZATION_ID` and sub-account management permissions.",
    inputSchema: createSubAccountSchema,
    handler: createSubAccount,
    annotations: {
      destructiveHint: false,
    },
  },
  {
    name: "delete-sub-account",
    description:
      "Permanently delete a sub-account by ID, removing all of its data. Deleting the last sub-account deletes the organization; a repeated call returns 404. A concurrent deletion of the same sub-account returns 409. Requires `MAILTRAP_ORGANIZATION_ID` and organization admin permissions, and the organization must have the Organization & Sub-accounts feature enabled (403 otherwise).",
    inputSchema: deleteSubAccountSchema,
    handler: deleteSubAccount,
    annotations: {
      destructiveHint: true,
    },
  },
  {
    name: "list-inbound-folders",
    description: "List all inbound folders in the account.",
    inputSchema: listInboundFoldersSchema,
    handler: listInboundFolders,
    annotations: { readOnlyHint: true },
  },
  {
    name: "get-inbound-folder",
    description: "Get a single inbound folder by ID.",
    inputSchema: getInboundFolderSchema,
    handler: getInboundFolder,
    annotations: { readOnlyHint: true },
  },
  {
    name: "create-inbound-folder",
    description: "Create a new inbound folder.",
    inputSchema: createInboundFolderSchema,
    handler: createInboundFolder,
    annotations: { destructiveHint: false },
  },
  {
    name: "update-inbound-folder",
    description: "Rename an inbound folder.",
    inputSchema: updateInboundFolderSchema,
    handler: updateInboundFolder,
    annotations: { destructiveHint: true },
  },
  {
    name: "delete-inbound-folder",
    description:
      "Permanently delete an inbound folder along with all of its inboxes.",
    inputSchema: deleteInboundFolderSchema,
    handler: deleteInboundFolder,
    annotations: { destructiveHint: true },
  },
  {
    name: "list-inbound-inboxes",
    description: "List all inboxes in an inbound folder.",
    inputSchema: listInboundInboxesSchema,
    handler: listInboundInboxes,
    annotations: { readOnlyHint: true },
  },
  {
    name: "get-inbound-inbox",
    description: "Get a single inbound inbox by ID.",
    inputSchema: getInboundInboxSchema,
    handler: getInboundInbox,
    annotations: { readOnlyHint: true },
  },
  {
    name: "create-inbound-inbox",
    description:
      "Create a new inbound inbox in a folder. Omit `domain_id` for a Mailtrap-hosted inbox; pass it for a custom-domain (catch-all) inbox.",
    inputSchema: createInboundInboxSchema,
    handler: createInboundInbox,
    annotations: { destructiveHint: false },
  },
  {
    name: "update-inbound-inbox",
    description: "Rename an inbound inbox.",
    inputSchema: updateInboundInboxSchema,
    handler: updateInboundInbox,
    annotations: { destructiveHint: true },
  },
  {
    name: "delete-inbound-inbox",
    description: "Permanently delete an inbound inbox.",
    inputSchema: deleteInboundInboxSchema,
    handler: deleteInboundInbox,
    annotations: { destructiveHint: true },
  },
  {
    name: "list-inbound-messages",
    description:
      "List received messages in an inbound inbox (paginated). Pass `last_id` from a previous response to fetch the next page.",
    inputSchema: listInboundMessagesSchema,
    handler: listInboundMessages,
    annotations: { readOnlyHint: true },
  },
  {
    name: "get-inbound-message",
    description:
      "Get a single inbound message with its full body and attachment download URLs.",
    inputSchema: getInboundMessageSchema,
    handler: getInboundMessage,
    annotations: { readOnlyHint: true },
  },
  {
    name: "delete-inbound-message",
    description: "Permanently delete an inbound message.",
    inputSchema: deleteInboundMessageSchema,
    handler: deleteInboundMessage,
    annotations: { destructiveHint: true },
  },
  {
    name: "reply-to-inbound-message",
    description:
      "Reply to an inbound message (sends to the original sender). Sends a real email.",
    inputSchema: replyToInboundMessageSchema,
    handler: replyToInboundMessage,
    annotations: { destructiveHint: false },
  },
  {
    name: "reply-all-to-inbound-message",
    description:
      "Reply to an inbound message and copy the original's other recipients. Sends a real email.",
    inputSchema: replyAllToInboundMessageSchema,
    handler: replyAllToInboundMessage,
    annotations: { destructiveHint: false },
  },
  {
    name: "forward-inbound-message",
    description:
      "Forward an inbound message to new recipients (at least one `to` is required). Sends a real email.",
    inputSchema: forwardInboundMessageSchema,
    handler: forwardInboundMessage,
    annotations: { destructiveHint: false },
  },
  {
    name: "list-inbound-threads",
    description:
      "List conversation threads in an inbound inbox (paginated), optionally filtered by `search` (subject or from/to/cc/bcc address). Pass `last_id` from a previous response to fetch the next page.",
    inputSchema: listInboundThreadsSchema,
    handler: listInboundThreads,
    annotations: { readOnlyHint: true },
  },
  {
    name: "get-inbound-thread",
    description:
      "Get a single inbound thread with its messages embedded (oldest first).",
    inputSchema: getInboundThreadSchema,
    handler: getInboundThread,
    annotations: { readOnlyHint: true },
  },
  {
    name: "delete-inbound-thread",
    description: "Permanently delete an inbound thread.",
    inputSchema: deleteInboundThreadSchema,
    handler: deleteInboundThread,
    annotations: { destructiveHint: true },
  },
  {
    name: "list-inbound-forward-rules",
    description:
      "List the forward rules of an inbound inbox. Forward rules automatically forward copies of received messages to other addresses.",
    inputSchema: listInboundForwardRulesSchema,
    handler: listInboundForwardRules,
    annotations: { readOnlyHint: true },
  },
  {
    name: "get-inbound-forward-rule",
    description:
      "Get a single inbound forward rule by ID, with its conditions and destinations.",
    inputSchema: getInboundForwardRuleSchema,
    handler: getInboundForwardRule,
    annotations: { readOnlyHint: true },
  },
  {
    name: "create-inbound-forward-rule",
    description:
      "Create a forward rule on an inbound inbox. Received messages matching all `conditions` (none = every message) are forwarded to the `destinations`.",
    inputSchema: createInboundForwardRuleSchema,
    handler: createInboundForwardRule,
    annotations: { destructiveHint: false },
  },
  {
    name: "update-inbound-forward-rule",
    description:
      "Update an inbound forward rule. Only the provided fields change; a provided `conditions` or `destinations` array replaces the whole set (`[]` clears it).",
    inputSchema: updateInboundForwardRuleSchema,
    handler: updateInboundForwardRule,
    annotations: { destructiveHint: true },
  },
  {
    name: "delete-inbound-forward-rule",
    description: "Permanently delete an inbound forward rule.",
    inputSchema: deleteInboundForwardRuleSchema,
    handler: deleteInboundForwardRule,
    annotations: { destructiveHint: true },
  },
];

export function createServer(): Server {
  const server = new Server(
    {
      name: CONFIG.MCP_SERVER_NAME,
      version: CONFIG.MCP_SERVER_VERSION,
    },
    {
      capabilities: {
        tools: {},
        prompts: {},
        resources: {},
      },
    }
  );

  // Forward the MCP client identity (name + version) in outgoing API calls.
  // Read lazily: `getClientVersion()` is populated during the `initialize`
  // request, which always precedes any tool call that builds an API client.
  setMcpClientInfoProvider(() => server.getClientVersion());

  // Set up request handlers
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: tools.map((tool) => ({
        name: tool.name,
        description: tool.description,
        inputSchema: tool.inputSchema,
        annotations: tool.annotations,
      })),
    };
  });

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const name = resolveToolName(request.params.name);
    const tool = tools.find((t) => t.name === name);
    if (!tool) {
      throw new Error(`Unknown tool: ${request.params.name}`);
    }

    return tool.handler((request.params.arguments ?? {}) as any);
  });

  server.setRequestHandler(ListPromptsRequestSchema, async () => {
    return {
      prompts: [],
    };
  });

  server.setRequestHandler(ListResourcesRequestSchema, async () => {
    return {
      resources: [],
    };
  });

  return server;
}

export async function startServer(server: Server): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Server connected to transport");
}
