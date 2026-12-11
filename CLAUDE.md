# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Build and Development

- `npm run build` - Compile TypeScript to JavaScript in the `dist/` directory
- `npm run dev` - Run the MCP server with the MCP Inspector for testing
- `npm run prepublishOnly` - Build the project and make the executable script executable (npm publish only)

### Code Quality

- `npm run lint` - Run both ESLint and TypeScript checks
- `npm run lint:eslint` - Run ESLint for code style checking
- `npm run lint:tsc` - Run TypeScript compiler for type checking

### Testing

- `npm test` - Run all Jest tests
- `npm run test:watch` - Run tests in watch mode during development
- `npm run test:coverage` - Run tests with coverage reporting

## Project Architecture

This is an MCP (Model Context Protocol) server that integrates with Mailtrap's email service. The architecture follows a modular pattern:

### Core Components

- **src/index.ts**: Main MCP server entry point that registers all tools and handles the server lifecycle
- **src/client.ts**: Mailtrap client configuration and initialization
- **src/config/index.ts**: Server configuration constants

### Tool Architecture

All tools follow a consistent pattern in the `src/tools/` directory:

- Each tool (or tool group) has its own subdirectory (e.g., `sendEmail/`, `templates/`, `emailLogs/`)
- Tools export an **input schema** (JSON Schema–style object for MCP `inputSchema`) and a **handler** function
- Template operations are grouped under `templates/` with individual files for each CRUD operation
- **Runtime validation**: Handlers may validate input with Zod (see `stats/schema.ts` and `getSendingStats.ts`). Other tools use TypeScript types and ad-hoc checks; adding Zod validation in handlers is recommended for consistency
- **Renamed tools**: when a tool is renamed, add its old name to `DEPRECATED_TOOL_ALIASES` in `src/tools/deprecatedToolAliases.ts`. `tools/list` shows only the new name; `tools/call` still accepts the old one and logs a deprecation once via `src/utils/deprecation.ts`

### Tool Structure Pattern

- Single-tool dirs (e.g. `sendEmail/`, `stats/`): `index.ts`, `schema.ts` (or `schema.ts` + Zod in handler), implementation file(s), `__tests__/`
- Multi-tool dirs (e.g. `templates/`, `sandbox/`, `emailLogs/`): `index.ts`, `schemas/*.ts` (one schema per tool), implementation file(s), `__tests__/`

Schema files define a JSON Schema–shaped object for MCP; optional Zod schemas in the same or separate file can be used for runtime validation in the handler.

### Environment Variables Required

- `MAILTRAP_API_TOKEN`: Required API token from Mailtrap
- `MAILTRAP_ACCOUNT_ID`: Required by account-scoped tools — templates, get-sending-stats, email logs, sandbox list/show, domains, suppressions. Not needed by send-email, send-sandbox-email, the batch-send-* tools, the email campaign tools, the subscription topic tools, get-marketing-stats, the company info tools or the tracking opt-out tools, which resolve the account from the API token. Not needed by list-accounts, which lists the accounts.
- `DEFAULT_FROM_EMAIL`: Optional. Default sender email when the tool does not receive a `from` parameter (send-email, send-sandbox-email).
- `MAILTRAP_SANDBOX_ID`: Optional. Default sandbox ID when a tool does not receive `sandbox_id` (legacy `test_inbox_id` on send-sandbox-email, get-sandbox-messages, show-sandbox-email-message). Enables switching sandboxes per call via parameters.
- `MAILTRAP_TEST_INBOX_ID`: Deprecated fallback for `MAILTRAP_SANDBOX_ID` (still honored; logs a deprecation once when used).

### Testing Setup

- Uses Jest with TypeScript support via ts-jest
- Test files are located in `__tests__/` directories within each tool
- Environment variables are set up via `jest/setEnvVars.js`
- Coverage reports exclude test files and type definitions

### Build Configuration

- TypeScript compilation targets ES2022 with CommonJS modules
- Separate build config (`tsconfig.build.json`) excludes test files from distribution
- Output goes to `dist/` directory with proper executable permissions

### Available MCP Tools

#### Transactional Email

- **send-email**: Send transactional emails through Mailtrap.
- **batch-send-transactional-email**: Send a batch of transactional emails in one Mailtrap API call. Shared fields on `base`; per-recipient overrides in `requests[]`.
- **batch-send-bulk-email**: Send a batch of bulk emails (Mailtrap bulk-stream API) in one call. Same `base` + `requests[]` shape as the transactional variant.

#### Email Logs

- **list-email-logs**: List sent email logs (delivery history) with optional pagination and filters; use to debug delivery issues.
- **get-email-log-message**: Get a single email log message by ID (UUID) to inspect delivery status and event history; optional `include_content` loads message body when available.

#### Statistics

- **get-sending-stats**: Get email sending statistics (delivery, bounce, open, click, spam rates) for a date range; optionally break down by domain, category, email service provider, or date.
- **get-marketing-stats**: Get aggregated Email Marketing statistics (counts and rates) across campaigns and/or automations for a date range; optionally filter by domain, source (`campaigns`/`automations`), or email service provider.

#### Email Templates

- **create-template**: Create new email templates.
- **list-templates**: List email templates with page-token pagination (`token`, `per_page`). After deleting templates, list again from token 1.
- **get-template**: Get a single email template by ID, including subject, category, and HTML/text body.
- **update-template**: Update existing email templates.
- **delete-template**: Delete email templates.

#### Sandbox Testing

- **send-sandbox-email**: Send email in sandbox mode to a sandbox.
- **batch-send-sandbox-email**: Send a batch of emails in sandbox mode to a sandbox in one call. Same `base` + `requests[]` shape as the transactional/bulk batch tools, plus `sandbox_id` (falls back to `MAILTRAP_SANDBOX_ID`).
- **get-sandbox-messages**: Get list of messages from a sandbox.
- **show-sandbox-email-message**: Show sandbox email message details and content from a sandbox.
- **list-sandbox-projects** / **create-sandbox-project** / **get-sandbox-project** / **update-sandbox-project** / **delete-sandbox-project**: Manage sandbox projects (group of sandboxes).
- **create-sandbox** / **get-sandbox** / **update-sandbox** / **delete-sandbox** / **clean-sandbox**: Manage a single sandbox (create returns its SMTP credentials; clean deletes all its messages). Create takes `project_id` and `name`; the other four take `sandbox_id`, legacy `inbox_id`.
- **list-sandboxes**: List all sandboxes accessible to the API token across projects.
- **mark-sandbox-as-read** / **reset-sandbox-credentials** / **enable-sandbox-email-address** / **reset-sandbox-email-address**: Single-action sandbox operations.
- **forward-sandbox-message** / **update-sandbox-message** / **delete-sandbox-message**: Mutate a single sandbox message.
- **get-sandbox-message-spam-score** / **get-sandbox-message-html-analysis** / **get-sandbox-message-headers**: Inspect a sandbox message's spam report, HTML compatibility, or headers (standalone alternatives to the `include_*` flags on `show-sandbox-email-message`).
- **get-sandbox-message-html** / **get-sandbox-message-text** / **get-sandbox-message-raw** / **get-sandbox-message-eml** / **get-sandbox-message-html-source**: Fetch a single message body in one of five formats.
- **list-sandbox-attachments** / **get-sandbox-attachment**: List and inspect attachments on a sandbox message.


#### Inbound Email

Folders contain inboxes; inboxes receive messages, grouped into threads.

- **list-inbound-folders** / **get-inbound-folder** / **create-inbound-folder** / **update-inbound-folder** / **delete-inbound-folder**: Manage inbound folders (delete removes the folder and all its inboxes).
- **list-inbound-inboxes** / **get-inbound-inbox** / **create-inbound-inbox** / **update-inbound-inbox** / **delete-inbound-inbox**: Manage inboxes within a folder. Omit `domain_id` on create for a Mailtrap-hosted inbox; pass it for a custom-domain (catch-all) inbox.
- **list-inbound-messages**: List received messages in an inbox (cursor-paginated via `last_id`).
- **get-inbound-message**: Get a single message with body and attachment download URLs.
- **delete-inbound-message**: Delete a message.
- **reply-to-inbound-message** / **reply-all-to-inbound-message** / **forward-inbound-message**: Respond to a message — send real email. Address fields accept a bare email string or `{ email, name? }` (same as the send-email tools); `forward` requires at least one `to` recipient.
- **list-inbound-threads** / **get-inbound-thread** / **delete-inbound-thread**: Browse conversation threads (list is cursor-paginated and accepts an optional `search`; get embeds the thread's messages).
- **list-inbound-forward-rules** / **get-inbound-forward-rule** / **create-inbound-forward-rule** / **update-inbound-forward-rule** / **delete-inbound-forward-rule**: Manage an inbox's forward rules (conditions + destinations). Update is partial; a provided `conditions` or `destinations` array replaces the whole set (`[]` clears it).


#### Domains

The tools that act on an existing domain, and the company info tools, take `domain_id` (legacy `sending_domain_id` still accepted). `list-domains` and `create-domain` take no ID.

- **list-domains**: List domains and their DNS verification status.
- **get-domain**: Get a domain by ID and its verification status. With `include_setup_instructions: true`, append DNS setup instructions to the response.
- **create-domain**: Create a new domain.
- **update-domain**: Update a domain's tracking and inbound settings.
- **delete-domain**: Delete a domain.
- **send-domain-setup-instructions**: Email DNS setup instructions for a domain to a given address.


#### Company Info

- **get-company-info**: Get the company info of a domain.
- **create-company-info**: Set the company info of a domain.
- **update-company-info**: Update the company info of a domain.


#### Suppressions

- **list-suppressions**: List or search suppressions; optional `email` filter; `include_topic_unsubscriptions` adds `topic unsubscription` rows with their topic and domain. Up to 1000 results per call.
- **create-suppression**: Add an email address to the suppression list.
- **delete-suppression**: Delete a suppression by ID.


#### Tracking Opt-outs

- **list-tracking-opt-outs**: List addresses excluded from open and click tracking.
- **create-tracking-opt-out**: Exclude an address from tracking for a domain.
- **delete-tracking-opt-out**: Remove an address from the opt-out list, so tracking applies again.


#### Webhooks

- **list-webhooks**: List all webhooks for the account.
- **get-webhook**: Get a single webhook by ID. `signing_secret` is not returned (only on create).
- **create-webhook**: Create a webhook. Response includes `signing_secret` (returned only on creation — must be stored by caller). `webhook_type` supports `email_sending`, `campaigns`, `audit_log`, and `inbound_receiving`; `subscription_preferences_update` in `event_types` applies to `bulk` `email_sending` and to `campaigns` webhooks only; `inbound_inbox_id` optionally scopes an `inbound_receiving` webhook to one inbox (omit to apply to all inboxes).
- **update-webhook**: Update a webhook's mutable fields (`url`, `active`, `payload_format`, `event_types`, `inbound_inbox_id`). Immutable: `webhook_type`, `sending_stream`, `domain_id`.
- **delete-webhook**: Permanently delete a webhook by ID. Returns the deleted record.


#### Contacts

- **list-contacts**: List contacts with cursor pagination (`token` = the previous `next_token`, `per_page`); optional `list_id`, `segment_id`, `status` and `email` (substring) filters, AND-combined.
- **get-contact**: Get a contact by ID or email. Returns list memberships, status, custom fields, `subscription_topics` (absent without topics, `null` when unreadable).
- **create-contact**: Create a contact. Requires `email`; optional `fields`, `list_ids`, `unsubscribed`, `subscription_topics` (`{ subscription_topic_id, domain_id, status }` entries).
- **update-contact**: Update a contact by ID or email. `list_ids` replaces; `list_ids_included`/`_excluded` add/remove; `subscription_topics` sets the given topic/domain pairs and keeps the rest.
- **delete-contact**: Permanently delete a contact by ID or email.
- **create-contact-event**: Record a contact event (`name` + `params`) for a contact. Triggers automations.


#### Contact Lists

- **list-contact-lists**: List all contact lists for the account.
- **get-contact-list**: Get a contact list by ID.
- **create-contact-list**: Create a new contact list (requires `name`).
- **update-contact-list**: Rename an existing contact list.
- **delete-contact-list**: Permanently delete a contact list by ID.


#### Contact Segments

- **list-contact-segments**: List segments with page-token pagination (`token`, `per_page`); conditions included, contact counts not.
- **get-contact-segment**: Get a segment by ID with `stats` (`contacts_count`, `subscribed_contacts_count`).
- **create-contact-segment**: Create a segment. Requires `name`; optional `conditions` (groups of `{ name, operator, value }`, sent as given; the API validates them).
- **update-contact-segment**: Update `name` and/or `conditions`; keys left out are not sent. `conditions: []` removes all conditions.
- **delete-contact-segment**: Permanently delete a segment by ID (422 while a campaign that uses it is scheduled or sending).


#### Contact Fields

- **list-contact-fields**: List all contact field definitions for the account.
- **get-contact-field**: Get a contact field definition by ID.
- **create-contact-field**: Create a new contact field. Requires `name`, unique `merge_tag`, and `data_type` (text/number/boolean/date).
- **update-contact-field**: Update name, merge_tag, or data_type of an existing contact field.
- **delete-contact-field**: Permanently delete a contact field by ID.


#### Contact Imports & Exports

- **create-contact-import**: Bulk import contacts (array of `{ email, fields?, list_ids_included?, list_ids_excluded?, subscription_topics? }`). Returns an import job.
- **get-contact-import**: Get the status of a contact import job (`created`/`started`/`finished`/`failed`) and counts.
- **create-contact-export**: Export contacts matching AND-combined filters (`name`/`operator`/`value`). Returns an export job; poll for download URL.
- **get-contact-export**: Get the status of a contact export job. `url` is populated when `status: finished`.


#### Email Campaigns

- **list-email-campaigns**: List the account's email campaigns, newest first, with page-token pagination (`token`, `per_page`) and optional `search` filter by name.
- **get-email-campaign**: Get an email campaign by ID.
- **create-email-campaign**: Create a `draft` campaign. Requires `name`, `domain_id` (from `list-domains`), `from_local_part`, and `template_attributes.subject`. Optional `subscription_topic_id` (from `list-subscription-topics`; can be changed on update but not removed).
- **update-email-campaign**: Update a `draft` campaign (partial; template edited in place). Only `draft` campaigns can be updated.
- **delete-email-campaign**: Delete a campaign by ID (only a campaign in the `draft` state can be deleted).
- **start-email-campaign**: Start sending a `draft` campaign immediately.
- **schedule-email-campaign**: Schedule a `draft` campaign; `datetime` (ISO 8601) must be in the future and no more than 1 month ahead.
- **cancel-email-campaign**: Cancel a `scheduled` campaign, returning it to `draft`.
- **terminate-email-campaign**: Terminate a sending campaign (`started`/`queued`/`paused`), aborting the in-flight send.
- **reset-email-campaign**: Reset a `scheduled` campaign back to `draft`.
- **get-email-campaign-stats**: Aggregated campaign stats (counts + rates), optional `start_date`/`end_date` window (`YYYY-MM-DD`).


#### Subscription Topics

Need Subscription Topics on the account (403 otherwise).

- **list-subscription-topics**: List the account's topics with page-token pagination (`token`, `per_page`); deleted topics are left out. `domain_id: null` means every domain.
- **get-subscription-topic**: Get a topic by ID; a deleted topic comes back with `deleted_at` set.


#### General / Account-admin

- **list-accounts**: List Mailtrap accounts the API token can access (with each account's `access_levels`).
- **get-billing-usage**: Current billing cycle usage (plans, limits, current counts) for the account.
- **list-account-accesses**: List users/invites/tokens with access to the account, optional filters by domain/sandbox/project. Requires admin.
- **remove-account-access**: Revoke permissions (User) or delete the specifier (Invite/ApiToken). Requires admin.
- **get-permission-resources**: Hierarchical list of sandboxes/projects/domains/billing/account the token has admin access to.
- **bulk-update-permissions**: Create/update/destroy multiple permissions on an account access in one call.
- **list-api-tokens**: List all API tokens for the account.
- **create-api-token**: Create an API token. Response includes the secret `token` value (returned only on creation — must be stored).
- **get-api-token**: Get an API token by ID (metadata only — secret is not returned).
- **reset-api-token**: Rotate an API token. Response includes the new secret `token` value; previous one is invalidated.
- **delete-api-token**: Permanently delete an API token by ID.


#### Organizations

- **list-sub-accounts**: List sub-accounts in the organization (requires `MAILTRAP_ORGANIZATION_ID`).
- **create-sub-account**: Create a sub-account under the organization (requires `MAILTRAP_ORGANIZATION_ID`).
- **delete-sub-account**: Permanently delete a sub-account by ID; deleting the last one deletes the organization (requires `MAILTRAP_ORGANIZATION_ID`).

Tools use input schemas (JSON Schema format) for MCP; handlers may validate input with Zod. Response format follows the MCP protocol.
