# Niché launch roadmap

- [x] Restore and verify the storefront; remove blocking shopper-selection UI.
- [x] Add stock-aware outfit suggestions, wear-it-with looks and packages.
- [x] Add editable product stories and contact-first pre-order handling.
- [x] Store consented newsletter subscriptions; expose owner export.
- [x] Add owner area for orders, sales, inventory, messages, quotes and settings.
- [x] Support owner access and customer profiles (user answered “both”).
- [x] Show reduced prices alongside crossed-out original prices; manage discounts in owner area.
- [x] Secure owner access to the verified email provided by the user.
- [x] Add delivery preferences without inventing fees or payment promises.
- [x] Verify shopping and owner flows across screen sizes.
- [x] Document launch information needed and future features.

## Waiting for owner information
- [x] Owner account: bfiahenoo300i@gmail.com is registered and holds owner access.
- [x] Redesign storefront to the owner's screen designs (split hero, outfit builder band, journal, centred newsletter, simple header/footer).
- [x] Draft About, Delivery, Returns, Privacy and Terms in English and German (owner to review in Policies).
- [ ] Launch: real product photos, confirmed stock/prices/sizes, payment contacts and delivery fees/times.
- [ ] Gift cards: amounts, redemption conditions and expiry policy must be supplied before selling them.
- [ ] Owner email notifications: verified owned sender domain is required; stored submissions work now.
- [ ] Newsletter campaigns: dedicated marketing service/account is required; consent collection works now.

## Changed from the mockups
- Fashion retailer first, with a distinct Thrift corner and no obstructing category chooser.
- GHS prices; English/German shopping; international requests go through a quote.
- Sample products are labelled, and checkout stays closed pending verified launch information.

## Added beyond the mockups
- Stock-aware outfit packages, wear-it-with matching and editable product stories.
- Saved customer profiles and a role-checked owner studio with orders, sales, inventory and inbox.
- Original-price discount editing, delivery preferences and consented newsletter export.

## Later additions
- Gift cards after commercial terms are confirmed; automated payment confirmation after choosing a provider.
- Product photo uploads, AI styling and French; current outfit matching uses stock/style rules, not AI.

## Verified
- Profile persisted after reload; owner edited an original price and the storefront showed it crossed out.
- Ordinary customer was denied owner access; outfit package read back in the bag.
- Contact message and newsletter consent submitted through the UI and confirmed in stored records; test records removed.
- Phone, tablet and desktop views had no page overflow; 11 focused tests passed.
- Back button appears on every page except the home page and returns to the previous page.
- Order page shows a receipt download in English and German, with payment reference and total.
- Contact page links (WhatsApp, Instagram, Snapchat, Email, Call) render with correct destinations.
- Owner area opens for an account with owner access and shows the full "Before opening checkout" checklist; a signed-in customer without owner access is refused.
- Contacts and quotes are stored in the owner Inbox (More → Database → contact_messages / shipping_quotes); owner email is not sending yet.
- Receipt line-item list not yet seen in a browser: the launch gate blocked adding a test item while checkout was closed.
- Redesigned product page checked at 1280×1800, 503×577 and 390×844: images load, size M persists in the bag after reload, expandable details work, German controls render, and pre-orders exclude ready-to-wear suggestions; all 11 existing tests pass.
## Reminders
- [ ] Connect Paystack (owner will connect account later; then build automatic MoMo/card checkout)

## Owner statistics and messaging
- [x] Add Gmail and copy-address alternatives to owner email replies when no email app is configured.
- [x] Connect and verify sales charts, stock bars and customer enquiry shortcuts in the owner area.
- [x] Verify customer message readback and handled/reopen controls, with email/phone contact actions.
- [x] Choose the contact-form inbox with email/phone replies for launch; defer live chat until it is needed.
- [x] Separate the owner entrance at /admin, remove its public footer link and verify customer access stays blocked.
- [ ] Further appearance changes: agree the next review checkpoint with the owner before redesigning more pages.
- Verified with the owner session on desktop and 393×577 phone: charts render, stock shortcut opens inventory, a submitted enquiry reads back, handled/reopen persists, and reply links work; temporary test message removed. 13 sales/stock/retail tests passed.
- Admin entrance verified: owner account shortcut opens /admin; /owner bookmarks redirect; storefront header/footer/newsletter are absent from the workspace; signed-out visitors reach sign-in and a signed-in ordinary customer is refused private records. Six routing/statistics tests passed.

## Redesign review checkpoints
- [x] Approve the one-product-page preview plan before further redesign work.
- [x] Complete and verify the product-page preview, then pause for owner review.
- [x] Owner authorised a broader visual redesign and shopping features on 12 December 2026.

## Storefront experience refresh
- [ ] Replace misleading currency text with clear, working language and shopping controls.
- [ ] Add live product search, persistent wishlist and manual photo-request entry points.
- [ ] Add optional shopping music and a small dismissible signup card; include a “For you” mode based on viewed, saved and ordered pieces.
- [ ] Add an interactive brand treatment and first-visit logo reveal without blocking shopping.
- [ ] Replace the rejected editorial direction with Claude’s uploaded calmer-look design; preserve the working shopping and owner features.
- [ ] Verify search, wishlist persistence, photo requests, music controls and popup behaviour on phone and desktop after the visual correction.
