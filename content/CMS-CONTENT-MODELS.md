# Content architecture — phase 1

CMS **kinds** (page/product/news/campaign) describe the business content.
CMS **models** describe how editors may change it. They are separate concerns.
`src/lib/cms/content-models.ts` is the server-authoritative registry; the editor
does not choose a renderer by inspecting article headings.

## Editing contracts

| Model | Editor may change | Application controls |
| --- | --- | --- |
| Article | Paragraph, heading, quote, image, list, table blocks; add/reorder/delete blocks | Header/footer, typography, spacing, image treatment, allowed block types |
| Template | Declared presentation fields; selected templates also expose text-only body slots | Template identity/version, section order, block types, card/grid shapes, styles |
| Collection | Add/edit/remove typed entries | Record fields, URL policies, list/cards, search and pagination |

## Implemented first

- News/press-release/CSR detail routes: flexible block editor and safe renderer;
  no raw HTML block. Image URLs/alt text and field sizes are validated.
- About: hero copy/photo, profile copy, section headings.
- Bank profile: hero copy plus fixed-order source text slots. Legal/source
  details are retained, including table spans.
- Open Banking: hero, six capability slots, four benefit slots. Changing a card
  title no longer changes the lookup key or removes the card.
- Investor landing: hero/archive headings, with documents sourced from
  independently published report collections.
- Campaigns: existing hero-template fields and existing approval workflow.
- Investor report/document routes and governance reports: typed PDF entries,
  dates, search, pagination, and public document synchronization.
- Management: grouped person records, photos and roles. Source introductory
  and regulatory paragraphs remain part of the public page.
- `/cms/content-models`: per-document inventory and current capabilities.

Generic product/information/legal pages expose **text-only source slots**,
not a free page builder. The registry also reserves the structural models for
home/product/digital/contact/office; this does **not** imply that all their
static copy already has CMS fields.

## Backward compatibility

Existing rows, IDs, versions, source blocks, audits and published snapshots
are not rewritten or deleted to apply the classification. Reads supply the
deterministic v1 model/default fields and derive initial collections from the
original source where needed. Saving a draft stores the complete typed payload.
Old customized landing content is retained; inspect it before any manual
conversion to a different layout. Changing an old template version requires
an explicit migration rather than exposing a template-switch control.

## Publication and preview

All modes retain editor/reviewer/publisher/admin controls, optimistic versions,
maker–checker approval, audit records, and separate draft/published payloads.
Presentation fields and entries are included in revision snapshots.

Non-campaign preview requires a saved draft and renders the actual public
route with `?cms-preview=<document-id>`. The server checks the CMS session and
document/path match before returning draft content. Anonymous preview requests
cannot read drafts. Preview metadata is noindex. Campaign preview reuses the
same `CampaignHero` component as the homepage.

## Remaining phases — not implemented by this change

1. Inventory and schema for the remaining homepage/product/catalog/contact
   copy and CTA destinations; controlled media selection for inline image blocks.
2. Dedicated collections and public adapters for offices, exchange rates,
   FAQ, awards and partners. Do not expose a generic JSON/HTML editor instead.
3. Complete section-level preview controls and controlled rich inline formatting.
4. Persistent shared database and distributed sessions/rate limiting. SQLite
   under Vercel temporary storage is still instance-local preview storage;
   content/session/audit durability is **not** solved by content models.

## Tests

```sh
node --test scripts/test-content-models.mjs scripts/test-direction-icons.mjs
npm run build
node scripts/test-cms-model-workflow.mjs
```

Validate each future template with short/long content, mobile viewports, schema
tampering attempts, draft isolation, anonymous preview access, and a complete
editor → reviewer → publisher workflow.
