# uPVC Window Quotation (Next.js)

Quotations with window sketches, PDF export, and **cutting sizes** for uPVC fabricators.
Built with Next.js (App Router), React, Tailwind CSS and Motion. Login and data use Firebase (free Spark plan).
It builds to plain static files, so it still hosts free on Netlify.

The data model is unchanged from version 1, so existing businesses, logins and quotes keep working.
The old HTML version is kept in `legacy/` for reference.

## Pages

| Route | Who | What |
|---|---|---|
| `/` | Businesses | Sign in with username and password |
| `/quote/` | Businesses | Customer, windows with live sketches, totals, PDF / share, "My quotes" |
| `/cutting/` | Businesses | **New.** Cutting sizes for frame, shutters, steel, glass, mesh, panels and louvers, plus a bar plan |
| `/profile/` | Businesses | Logo, shop details, products, glass/colour rates, defaults, password |
| `/admin/` | You | Onboard businesses, activate/deactivate, reset passwords |

## Cutting sizes

Two ways to use it:
- **Quick calculator**: pick a window type, type the width and height, and get the cutting list straight away.
- **From a saved quote**: one combined cutting list for the whole job, with quantities multiplied out. The ✂ button on each window card on the quote page opens that window's sizes.

What it works out (all in mm):
- **uPVC profiles**: frame, sliding shutters, casement sashes, mesh shutters, interlocks, mullions, transoms, door mid-rails and glazing beads, with 45° / 90° cut marks and the weld allowance included
- **Steel reinforcement** for each profile piece
- **Glass** for each shutter, sash, fixed light and top fixed section
- **Mesh cloth**, **door panels** and **louver blades**
- **Seals** (approximate EPDM gasket and wool-pile metres)
- **Bar plan**: how many stock bars (5800 mm by default) each profile needs, and how to cut each bar to keep offcuts small
- **Print sheet** prints a clean workshop copy

The sizes come from **Profile system sizes** on the same page (frame and sash sight lines, sliding track insert, interlock overlap, glass bite, weld allowance, bar length and so on). They start at typical values for a 60 mm system. **Set them to your supplier's catalogue and check one window before cutting a whole job.** They are saved with the business.

## Code layout

```
app/                      routes (each page only composes components)
  page.tsx                sign-in
  admin/page.tsx          admin
  (business)/layout.tsx   sign-in guard + top bar for business pages
  (business)/quote|cutting|profile/page.tsx
components/
  ui/        Button, Field/Input/NumberInput, Card, Sheet, Toast, Stepper, Toggle, Segmented, Chips…
  layout/    TopBar, PageHeader, AuthShell
  sketch/    WindowSketch (SVG)
  quote/     CustomerCard, WindowsSection, WindowCard, WindowEditor, TotalsCard, TermsCard, TotalBar, QuotesSheet
  cutting/   SingleWindowForm, QuoteSource, SystemSettings, MaterialSummary, CutTable, WindowCutCard, BarPlanCard
  profile/   ShopDetailsCard, ProductsCard, OptionsCard, DefaultsCard, PasswordCard, SaveStatusBar
  admin/     OnboardForm, BusinessList, BusinessRow, CredentialsBox
hooks/       useBusiness (auth + shared settings + autosave), useQuote (quote state + autosave), useConfirm, useOnline…
lib/         types, config, firebase, db (all Firestore calls), defaults, pricing, geometry, pdf, cutting, optimizer, format
```

The calculations (`lib/pricing.ts`, `lib/cutting.ts`, `lib/optimizer.ts`, `lib/geometry.ts`) are plain functions with no React or Firebase in them, so they are easy to read and test.

## Run and deploy

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # writes the static site to out/
```

**Netlify:** Projects → your project → **Deploys** → drag the **`out`** folder in. (Or connect the repo with build command `npm run build` and publish directory `out`.)
`public/_redirects` sends the old `quote.html`, `profile.html` and `admin.html` links to the new pages.

## Firebase setup (first time only)

Same as version 1:
1. Create a Firebase project and register a web app. Put its config in **`lib/config.ts`**.
2. Authentication → enable **Email/Password**. Add your admin user. Put the same email in `lib/config.ts` (`ADMIN_EMAIL`) and in `firestore.rules`.
3. Firestore → create the database (production mode) → paste `firestore.rules` into **Rules** → Publish.
4. Authentication → Settings → **Authorized domains** → add your Netlify domain.
5. Open `/admin/`, sign in, and onboard your first business.

## Good to know
- **Offline:** quotes and profile changes are kept on the phone and sync when the connection returns.
- **PDF text:** the PDF uses a standard font, so it prints "Rs." instead of ₹. Use English for anything that goes on the PDF.
- **Dark mode** follows the phone's setting.
