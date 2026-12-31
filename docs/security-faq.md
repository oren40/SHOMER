# Shomer security FAQ

Short answers for security, platform and risk teams reviewing Shomer. Everything below describes the code in this repository at v0.1.0 (pre-1.0). If something is missing or weak, it is listed under **Known limitations** instead of being glossed over.

## What is Shomer, in one paragraph?

Shomer is a self-hosted runtime control plane for AI agents. Every sensitive agent action is sent to Shomer first (`POST /v1/evaluate` via the Python SDK, or `tools/call` via the MCP credential broker). Shomer applies policies - tool allowlists, dollar thresholds, daily budgets, rate limits, loop detection, PII redaction - logs the decision to a hash-chained ledger **before** returning the verdict, and returns `allow` / `deny` / `require_human` / `sanitize` (or logs an `observe` would-be decision without enforcing). It is not an agent framework, not a model proxy, not a sandbox.

## Deployment and network exposure

- **Single Node.js process** (Node.js built-ins only - zero npm runtime dependencies; TypeScript executed natively with `--experimental-strip-types`, Node.js 22.6+ required) serving HTTP on `PORT` (default `8787`). Deploy the folder copy or the Docker image - see `docs/offline-install.md`.
- **Self-hosted on your infrastructure.** State is plain JSON and JSONL files under `SHOMER_DATA_DIR` (default `./data`). The Ed25519 checkpoint signing key defaults to `../shomer-keys/checkpoint_ed25519.pem` and checkpoints to `../shomer-checkpoints/` - outside the data directory by design.
- **No telemetry, no phone-home, no license check.** The only outbound connections are broker tool destinations you register and an optional checkpoint sink you configure (`SHOMER_CHECKPOINT_SINK_URL`).
- **No TLS termination built in.** Run it behind your TLS reverse proxy / ingress, and do not expose it directly to the internet.
- **No multi-node / HA mode.** One control plane per deployment; storage is local files. Postgres migration is on the roadmap when a design partner needs it.

## Authentication and authorization

- Every API call needs a bearer token (or `x-api-key`) except the static dashboard files and `/healthz`. Keys are stored **only as SHA-256 hashes** (`api_keys.json`); the plaintext is shown once at creation.
- Scopes: `admin` (key and policy administration), `dashboard` (read access, approvals, kill switches), `agent:<id>` (one agent: evaluate, complete, its own broker tools), `agent:*`.
- The first boot prints a bootstrap key (or uses `SHOMER_ADMIN_KEY`) and saves it to `data/DEV_KEY.txt`. That key carries `admin`, `dashboard` and `agent:*` scopes - **use it for setup only**. Create one `agent:<id>` key per agent and a separate `dashboard` key per human approver; revoke keys after the pilot if needed (`POST /api/keys/:id/revoke`).
- Agent identity for the SDK and the broker is derived from the key scope, not from the request body. An `agent:<id>` key cannot act for a different agent, cannot read dashboard endpoints, and cannot resolve approvals (`403`).
- Human approvals: a `require_human` decision creates an approval bound to the exact tool + args hash. Resolving it (`POST /api/approvals/:id/resolve`) requires a `dashboard`-scoped key. The request body's `approver_key` identifies the approver if supplied; the ledger records the authenticated actor, their key id, and whether the approval hash matched the decision (`binding_verified`). A typed name in `by` alone does not authorize anything.
- **Not present:** mTLS, SSO/SAML/OIDC, built-in RBAC beyond scopes, API rate limiting, and per-key expiry. See Known limitations.

## What data does Shomer store?

Under the data directory (plain files, directory permissions are your responsibility):

| File | Contents |
|---|---|
| `agents.json` | agent ids, names, owners, daily budgets, enforcement mode, status |
| `policies.json` | policy definitions (type, priority, config, per-policy mode) |
| `approvals.json` | pending/resolved approvals, including the full `args` of the request that required approval |
| `credentials.json` | broker tool registrations: destination URL, allowlists, header name, and the **name** of the env var holding the credential - never the secret value |
| `pricing.json` | model price catalog used for cost metering |
| `api_keys.json` | key id, name, scopes, SHA-256 hash, revoked flag |
| `settings.json` | global kill switch |
| `ledger.jsonl` | append-only decision and outcome events |

Ledger events include: sequence number, timestamp, decision id, agent id, tool name, decision/reason, policy id, `args_hash`, a **160-character args preview** with emails and card numbers redacted, optional model metadata (`model_id`, `model_version`, `prompt_hash`), budget info, and for outcomes: status, cost, tokens, cost source and a 200-character result preview.

Practical implications:

- **Do not put secrets in tool arguments** - they may appear in the args preview. Use the broker's `auth_env` instead.
- **Keep broker tool results free of secrets.** The broker returns the tool response to the calling agent, and writes the first 180 characters of `result` into the ledger as a preview. The credential itself is never put in the response or ledger.
- **PII redaction covers emails and payment-card number patterns** in tool arguments (`[REDACTED:email]`, `[REDACTED:card]`). It is pattern-based, not a DLP product. In `enforce` mode redaction happens before the tool runs and before the args hash is computed; in `observe` mode arguments are left untouched and counted as `would_redact_count`.
- Approvals store the full arguments needed to re-run the approved action; treat `approvals.json` as sensitive.
- Cost figures for the SDK path are **self-reported** by the agent (`POST /v1/complete`, `cost_source: agent_reported`); use the broker path (`broker_metered`) when you need metering the agent cannot misreport.

## Credential broker (MCP) hardening

The broker lets agents call tools without holding tool credentials:

- Tools are registered with `auth_env` (the name of an environment variable on the control plane) and `auth_header`; literal secret values and credentials embedded in URLs are rejected at registration.
- The control plane resolves the destination, validates the IP against the tool's `allowed_hosts` / `allowed_cidrs` and pins the connection to that validated IP (DNS-rebinding protection). With no `allowed_cidrs` configured, the default is public addresses only - private, loopback, link-local, CGNAT, benchmark, multicast and reserved ranges are refused; IPv4-mapped IPv6 and numeric IP encodings are normalized and blocked.
- No redirects are followed; responses are capped at `SHOMER_BROKER_MAX_RESPONSE_BYTES` (default 1 MB) and calls time out (default 15 s, `timeout_ms` per tool).
- Shell tools (`kind: "shell"`) run `cmd` through the OS shell (`shell: true`) under the control plane's OS user, with the call arguments passed as JSON in the `SHOMER_TOOL_ARGS` environment variable. A shell tool executes arbitrary commands - only register commands you would run yourself, run the service as an unprivileged user, and prefer HTTP tools.
- **During observe mode the broker still executes calls that would have been blocked** (nothing is enforced). Only register tools you are willing to see called during a pilot.

## Evidence ledger and tamper evidence

- Append-only hash chain (`ledger.jsonl`): each record's hash covers its canonical JSON plus the previous hash; any mutation breaks verification (`GET /v1/ledger/verify`).
- **Log-before-act, fail-closed:** the decision is appended before the verdict is returned; if the ledger cannot be written, the answer is `deny` (`ledger_append_failed`).
- Ed25519-signed checkpoints every 25 records or 300 seconds (configurable), signed with a key stored outside the data directory. The public key PEM is exportable (`GET /api/checkpoints`) so an auditor can verify checkpoints without trusting the operator. Deleting records from the tail is detected as rollback/truncation while a later checkpoint exists.
- Optional best-effort push to an external sink (SIEM / WORM); delivery status is reported by `GET /api/checkpoints` (`export.ok`). The sink is your trust anchor outside the host - use one if you need protection against someone who controls the Shomer host itself.
- **What the evidence pack does not prove:** that the agent executed exactly what was logged (the SDK path records what the agent reports; enforcement depends on agents having no path to the tool other than Shomer), or that the host and signing key were not compromised. For a stronger guarantee, keep the signing key off the host or in an HSM/KMS, ship checkpoints to a WORM sink, and restrict agent egress.
- The evidence pack (JSON + PDF) documents decisions, reasons, metered spend, approvals and chain/checkpoint verification. It supports your internal controls; it does **not** assert regulatory compliance.

## Known limitations (pre-1.0)

- No mTLS, SSO/OIDC, fine-grained RBAC, or API rate limiting.
- No SOC 2 / ISO 27001 certification, no penetration-test report, no bug bounty.
- JSON/JSONL storage only; no HA, no replication, no field-level encryption at rest (rely on disk encryption and OS permissions).
- No secret manager integration - credentials are read from the control plane process environment.
- Single-region, single-process; the dashboard is a single static HTML file served by the control plane.
- PII redaction is limited to email and card-number patterns.
- The "un-bypassable" property holds only when agents hold no credentials of their own and outbound network access is restricted to the control plane. A tool an agent can call directly remains callable directly.

## Vulnerability disclosure

Please do not open a public issue for a suspected vulnerability. Report it privately to the maintainer via GitHub (direct message to [github.com/oren40](https://github.com/oren40) or a private security advisory on the repository) with steps to reproduce. This is a pre-1.0 project maintained by one person; no response SLA is offered, but credible reports are acknowledged and fixed as a priority.

## Licensing

AGPL-3.0. Internal and self-hosted use is free; if you modify Shomer and offer it to others as a network service, AGPL requires publishing the modified source under the same license. A commercial license (with support and terms suitable for proprietary distribution) is available from the maintainer - see `docs/pricing.md`.
