# Shomer design-partner pilot agreement (template)

> **Template, not legal advice.** This is a short, plain-language starting point for a 14-day observe-only pilot. Have counsel review it before signing, fill in the bracketed fields, and attach an order form or SOW if your organization requires one.

**Between:** [Maintainer / Oren legal name or company], [address] ("Maintainer")
**And:** [Customer legal name], [address] ("Customer")
**Effective date:** [date]

## 1. Purpose

The parties will run a **14-day observe-only pilot** of Shomer, the Maintainer's open-source runtime control plane for AI agents, on **one** Customer agent (the "Pilot Agent"). The pilot shows what Shomer would have allowed, blocked, or escalated, and produces a cost report and an evidence pack. Nothing is enforced during the pilot.

## 2. Scope of the pilot

- **Duration:** 14 consecutive days from the Effective Date, extendable by mutual written agreement.
- **Pilot Agent:** [agent name / id and short description].
- **Observe mode:** the Pilot Agent runs in Shomer's observe mode. No actions are blocked, redacted, or held for approval during the pilot. Brokered tool calls that would be blocked still execute (only tools the Customer lists in the pilot worksheet are registered).
- **Maintainer responsibilities:**
  1. Help install Shomer on infrastructure controlled by the Customer (on-premises, private cloud, or Customer's cloud account - at the Customer's choice), and configure the Pilot Agent in observe mode.
  2. Hold a kickoff (up to 60 minutes) and a Day 7 check-in (up to 30 minutes).
  3. Deliver by Day 14: a cost report (actions governed, would-be block reasons, metered spend) and an evidence pack (JSON + PDF, hash chain and Ed25519 checkpoint verification).
  4. Be available by email/issue tracker for setup questions and suspected defects during the pilot.
- **Customer responsibilities:**
  1. Provide an environment for Shomer, access to the Pilot Agent's code path for wiring the SDK or broker, and a named technical contact plus a business owner for the Pilot Agent.
  2. Obtain any internal approvals needed and ensure the Customer is authorized to run the Pilot Agent and connect the tools included in the pilot.
  3. Keep the supplied credentials to a minimum: create dedicated `agent:<id>` and per-approver `dashboard` keys for the pilot; do not give Shomer production secrets beyond the specific tools registered for the Pilot Agent.
  4. Provide feedback on the Day 7 and Day 14 reviews.

## 3. Fees

The pilot is provided **at no charge** as a design-partner engagement. Either party may stop the pilot at any time in writing.

Continued use after the pilot requires either (a) compliance with the open-source AGPL-3.0 license, or (b) a separate written commercial license. Nothing in this agreement obligates the Customer to purchase.

## 4. Data, confidentiality and privacy

- **Data stays on the Customer's infrastructure.** Shomer has no telemetry and no license check. Its only outbound connections are the broker tool destinations and optional checkpoint sink the Customer configures.
- **Evidence pack** is delivered to the Customer and shared with the Maintainer only if the Customer chooses to share it, unless the parties agree to a joint review.
- **Confidentiality:** each party keeps the other's non-public information confidential for **[2] years** beyond the end of the pilot, using reasonable care. This does not apply to information that is public without breach, lawfully received from a third party, or required to be disclosed by law (with prompt notice where lawful).
- **Pilot learnings:** the Maintainer may describe general findings and feedback in aggregate form (e.g., "a refunds agent issued 400 actions with 42 runaway loops") without identifying the Customer, its systems, or its personnel unless the Customer consents in writing to be named as a reference.
- The Customer retains all rights in its agents, data, and tools. The Maintainer does not acquire any rights in them.

## 5. Security and defects

- The software is pre-1.0 and provided **"as is"**, without warranties of any kind, express or implied, including fitness for a particular purpose. The pilot is not an SLA-backed service and is not intended for production enforcement decisions.
- The Customer is responsible for its own deployment hardening (network isolation, TLS reverse proxy, OS permissions on `data/`, `shomer-keys/`, `shomer-checkpoints/`, unprivileged service account).
- Suspected vulnerabilities should be reported privately to the Maintainer and handled under the process in `docs/security-faq.md`.

## 6. Intellectual property and license

- Shomer remains the Maintainer's intellectual property, licensed publicly under **AGPL-3.0** (see `LICENSE`). This agreement does not transfer ownership of any Shomer code or grant rights beyond AGPL-3.0 except as expressly stated in a future commercial license.
- If the Customer provides feedback or suggestions, the Customer grants the Maintainer a non-exclusive, worldwide, royalty-free license to use them to improve Shomer, without attribution obligations.

## 7. Limitation of liability

To the extent permitted by law, the Maintainer's total aggregate liability arising out of this pilot is limited to **USD 1,000** (or the fees paid for the pilot, if any), and neither party is liable for indirect, incidental, special or consequential damages. This does not limit liability that cannot be limited by law.

## 8. Term and next steps

This agreement covers only the 14-day pilot and terminates automatically at the end of the pilot unless extended in writing. On Day 14 the parties will review the report and evidence pack and decide whether to (i) stop, (ii) proceed to a paid commercial license under a separate agreement, or (iii) run another pilot on a second agent.

## 9. General

- Governing law: **[jurisdiction]**; the parties will first try to resolve disputes in good faith for 30 days.
- This is the entire agreement about the pilot and amends only in writing signed by both parties.
- Signatures may be electronic.

**Maintainer:** ______________________  Name / title / date
**Customer:** ______________________  Name / title / date
