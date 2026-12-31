# Pricing

> Status: **draft for design-partner conversations** (last updated 2026-12-31). These are target ranges, not a public offer, and may change after the first cohort. The open-source edition is free under AGPL-3.0 regardless.

## Editions at a glance

| | Open source | Design-partner pilot | Commercial license |
|---|---|---|---|
| Price | Free | Free (first cohort, limited seats) | From **$50,000 / year** |
| Who | Anyone self-hosting | Teams with one production agent | Organizations that need AGPL-averse license, support, or scale |
| Duration | Unlimited | 14 days, observe-only | 12 months, annual |
| Install | Folder copy or Docker | White-glove with the maintainer | Same software + support terms |
| Support | Community (GitHub issues, best effort) | Maintainer during the pilot | Contracted, tier-based |
| Evidence pack | Included in repo (`npm run pilot`) | Reviewed together on Day 14 | Included |

**Every edition is the same runtime.** There is no license-check code, no license key, no telemetry, and no feature gating - commercial licensing is a contract and an invoice, not DRM.

## 1. Open-source edition - free (AGPL-3.0)

Self-host Shomer under the AGPL-3.0 license (`LICENSE`). Running it internally is unrestricted. If you modify it and make it available to others as a network service, AGPL requires publishing the modified source under the same license. No support commitment, no SLA.

## 2. Design-partner pilot - free

A 14-day observe-only pilot on one agent, run with the maintainer (see `docs/observe-pilot.md` and `docs/pilot-agreement.md`).

Included:
- setup call, Day 7 check-in, Day 14 readout;
- cost report + evidence pack (JSON + PDF) for the pilot agent;
- direct access to the maintainer for defects and setup questions;
- if it goes well: a draft production rollout plan and commercial quote.

Not included: production enforcement during the pilot, an SLA, or coverage for multiple agents/teams. Cohort size is limited so each pilot gets real attention.

## 3. Commercial license - annual, per organization

For organizations that (a) cannot or will not adopt AGPL-3.0 for their use, (b) want contracted support, or (c) are expanding beyond a single pilot agent. Draft tiers - final quote depends on number of managed agents, environments, and support needs:

| Tier | Annual price (target) | Suggested scope |
|---|---|---|
| **Foundation** | **$50,000** | Up to 15 managed agents, 1 production environment, commercial license, business-hours support (email, 1 business day), annual security review call. |
| **Growth** | **$100,000** | Up to 50 managed agents, up to 3 environments, priority support (4 business hours), quarterly evidence review, input into the roadmap. |
| **Enterprise** | **$150,000 - $250,000** | Unlimited managed agents, custom requirements (Postgres/HA priority, DPA/security questionnaire support, named support, custom terms), quarterly business review. |

For agents with very large inference spend, we can alternatively quote as a **percentage of metered managed spend** (target range: **5-10%**, with the $50,000 floor). We can choose whichever model is simpler in an order form.

What the commercial license adds:
- a license that permits proprietary/internal use without AGPL's network-source obligation;
- the same runtime code, deployed on your infrastructure (no data leaves your environment);
- support terms and a named commercial contact;
- an order form / contract with standard terms (mutual NDA, DPA on request, security questionnaire support).

Not included in any tier: legal or regulatory certification, a guarantee of regulatory compliance, custom development unless separately scoped.

## Payment terms (target)

- Annual, invoiced in advance; net 30 from invoice date unless otherwise agreed in the order form.
- Prices exclude taxes; customer pays applicable VAT/sales tax.
- Currency: USD. Bank transfer or the billing channel agreed in the order form.
- No refunds pro rata after the first 30 days unless the written agreement says otherwise.

## How the motion works

1. **Free 30-minute call** about one production agent.
2. **Free 14-day observe-only pilot** (design-partner cohort).
3. **Day 14 readout:** report + evidence pack. Decide: stop, enforce on the same agent, or expand.
4. **Commercial license** (Foundation / Growth / Enterprise) - signed order form, annual invoice, production enforcement.

## Contact

Open a GitHub issue at [github.com/oren40/SHOMER](https://github.com/oren40/SHOMER) or reach the maintainer at [github.com/oren40](https://github.com/oren40).
