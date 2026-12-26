# ICE CREAM SHOP — WEBSITE & ADMIN DASHBOARD PRD

**Project:** Ice Cream Shop Website  
**Version:** 1.0  
**Status:** Initial Development Specification  
**Timezone:** Asia/Kolkata (IST)  
**Primary Stack:** Next.js + MongoDB  
**Design Direction:** Immersive, editorial, interactive, black & gold.

---

# 1. PROJECT OVERVIEW

Build a visually distinctive, interactive website for a local ice cream and dessert retail shop.

The website should serve two primary purposes:

1. Present the shop's complete ice cream and dessert menu in an attractive, interactive format.
2. Collect customer information through QR-based visits and website forms, allowing the business to build a customer database for future promotional campaigns.

The website must also include a secure admin dashboard that allows the shop owner to manage products, prices, images, promotional offers, banners, customer information and website content without requiring developer assistance.

The website must feel like a well-designed dessert brand rather than a generic small-business template.

**Primary objective:** Make visitors explore the products, discover offers and voluntarily register for future promotions.

**Secondary objective:** Create a foundation for future WhatsApp marketing and business automation.

# 2. CURRENT TECHNOLOGY SPECIFICATIONS

| Component | Technology |
|---|---|
| Framework | Next.js (App Router) |
| Language | TypeScript |
| Frontend | React |
| Styling | Tailwind CSS |
| Animation | Framer Motion |
| Icons | Lucide React |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | Secure admin authentication |
| Image processing | Sharp |
| Form validation | Zod + React Hook Form |
| QR codes | QR code generation library |
| Date handling | date-fns |
| Deployment | Node.js-compatible hosting |
| Version control | GitHub |

### Technical architecture

- Use Next.js App Router.
- Use server components wherever appropriate.
- Use client components only where interactivity is required.
- Build backend functionality using Next.js Route Handlers.
- MongoDB must be the primary persistent database.
- Use environment variables for all credentials and secrets.
- Never expose MongoDB credentials to the browser.
- Implement reusable components and a modular folder structure.
- Keep website content dynamic wherever it is intended to be owner-editable.

**Important:** Do not use Firebase or Firestore. MongoDB is mandatory for this project.

# 3. BRAND IDENTITY & VISUAL DIRECTION

## 3.1 Colour palette

The shop interior contains yellow and brown elements. The website should incorporate these colours while maintaining a sophisticated black-and-gold visual identity.

| Colour | Hex | Usage |
|---|---|---|
| Obsidian Black | #101010 | Primary background |
| Soft Black | #181715 | Secondary sections |
| Antique Gold | #C9A45C | Primary accent |
| Champagne Gold | #E5C98A | Highlights and hover states |
| Warm Yellow | #F2C94C | Promotional elements |
| Chocolate Brown | #593A2B | Secondary visual accents |
| Cream | #F6F0E5 | Main text and light surfaces |
| Muted Grey | #A5A19A | Supporting text |

The black and gold combination should dominate.

Yellow and brown should be used strategically to connect the website to the actual shop interior.

Avoid excessive gradients, bright yellow backgrounds and generic luxury aesthetics.

## 3.2 Typography

Use a combination of:

- Elegant display typography for large headlines.
- Clean sans-serif typography for descriptions and menu details.
- Optional editorial serif typography for special product names and promotional labels.

Suggested fonts:
- General Sans
- Satoshi
- DM Sans
- Playfair Display (sparingly)

Typography should create visual hierarchy and personality.

## 3.3 Overall design characteristics

The website should feature:

- Large editorial product photography.
- Asymmetrical layouts.
- Oversized typography.
- Dark backgrounds with warm gold accents.
- Subtle textures and lighting effects.
- Layered product cards.
- Smooth scrolling and transitions.
- Interactive product discovery.
- Scroll-triggered animations.
- Carefully designed hover interactions.
- Strong visual storytelling.

Avoid:
- Generic Bootstrap-style layouts.
- Excessive rounded cards.
- Repetitive three-column card grids.
- Excessive gold borders.
- Unnecessary glassmorphism.
- Cheap-looking gradients.
- Overloaded sections.

The website should feel polished, contemporary and memorable without looking unnecessarily extravagant.

# 4. WEBSITE EXPERIENCE & NAVIGATION

The website is public and does not require customer login.

Visitors must be able to access all public content without creating an account.

## 4.1 Navigation

Navigation items:

1. Home
2. Our Menu
3. Special Offers
4. About
5. Gallery
6. Visit Us

Requirements:
- Sticky navigation.
- Transparent/dark navigation that changes appearance while scrolling.
- Brand logo on the left.
- Menu links on desktop.
- Functional mobile navigation.
- Prominent CTA for current offers.
- Smooth scrolling to appropriate sections.

All navigation labels and visibility should be configurable through the admin dashboard.

## 4.2 Hero section

The hero must immediately communicate the brand's personality.

Suggested headline directions:

- "A Little Scoop of Happiness."
- "Indulge in Every Moment."
- "Life Is Better With Ice Cream."
- "Your Next Favourite Flavour Awaits."

The owner should be able to change the headline, description, background image and CTA through the admin panel.

Design requirements:
- Large, high-quality ice cream or dessert photograph.
- Dark atmospheric background.
- Warm lighting.
- Gold typography.
- Subtle product-image movement.
- Animated headline entrance.
- Strong primary CTA: Explore Our Menu.
- Secondary CTA: Discover Today's Offers.

The hero must not feel like a standard restaurant landing page.

## 4.3 Featured products

Showcase selected products from the actual menu.

Each product should display:
- Product image.
- Product name.
- Short description.
- Price.
- Category.
- Optional tags such as Bestseller, New, Seasonal or Chef's Pick.

The owner should control which products appear in this section.

Provide an attractive horizontal scrolling or editorial grid layout.

## 4.4 Special Offers section

This is a major feature of the website.

Display currently active promotions in a dedicated, visually prominent section.

Examples:
- WOW Wednesday.
- Buy One Get One.
- Summer Special.
- Weekend Scoop Offer.
- Limited-Time Flavour.
- Seasonal Discounts.

Each offer should support:
- Offer title.
- Description.
- Promotional banner.
- Desktop and mobile banner images.
- Start date and time.
- End date and time.
- Applicable products or categories.
- Discount type.
- Discount value.
- Terms and conditions.
- CTA text.
- CTA destination.
- Priority.
- Published/draft status.

The public website should automatically show only currently active offers.

Scheduled offers must become visible at their start time and disappear after their end time without requiring the owner to manually publish or remove them.

All dates and times must use Asia/Kolkata timezone.

An offer should never be displayed as active before its start time or after its expiry.

If multiple offers are active, display them according to admin-defined priority.

## 4.5 Menu / Product Catalogue

The menu is one of the most important sections.

The actual shop menu and product photographs will be supplied separately.

Do not invent product names, prices, flavours or descriptions.

Build the menu system to support flexible categories and products.

### Product categories

Categories must be created and managed through the admin panel.

Possible examples, subject to the supplied menu:

- Ice Cream Scoops
- Sundaes
- Thick Shakes
- Waffles
- Brownies
- Desserts
- Special Combos
- Seasonal Specials

These are examples only, not confirmed menu categories.

### Menu browsing experience

Include:
- Category navigation.
- Search by product name.
- Featured product filtering.
- Bestseller tags.
- New-arrival tags.
- Active offer indicators.
- Responsive product cards.
- Smooth category transitions.

### Product cards

Each card should contain:
- Product photograph.
- Product name.
- Description.
- Current price.
- Original price, if discounted.
- Applicable offer badge.
- Product availability.

When a visitor clicks a product, open an attractive product detail view or modal.

The detail view may include:
- Larger image.
- Description.
- Price.
- Available sizes or variants.
- Applicable offers.
- Related products.

Do not introduce cart or checkout functionality in Version 1.

The website is a digital catalogue, not an e-commerce platform.

## 4.6 Product image treatment

The supplied product photographs must be professionally processed before being displayed.

This is an important visual requirement.

The goal is to make real shop products look attractive and consistent without misrepresenting the actual product.

Image processing requirements:

1. Inspect the original photographs.
2. Identify the actual product and preserve its appearance.
3. Remove distracting backgrounds where appropriate.
4. Create suitable studio-style or editorial backgrounds.
5. Use warm lighting and natural-looking shadows.
6. Maintain consistent image composition.
7. Export optimised WebP images.
8. Generate different image sizes for responsive display.
9. Preserve original images separately.

### Suggested background styles

- Dark chocolate background.
- Warm beige studio surface.
- Black marble.
- Soft golden lighting.
- Cream-coloured textured background.
- Subtle spotlight compositions.

Backgrounds should complement the product, not overpower it.

**Critical:** Do not change the actual ice cream, toppings, flavours, serving size or physical appearance. Do not generate fake product photographs and present them as actual shop products.

AI-generated background extensions are acceptable when the original product remains accurate.

## 4.7 Interactive Gallery

Create a gallery showcasing the actual shop interior, products and brand experience.

Features:
- Responsive image grid.
- Category filters.
- Hover animations.
- Full-screen lightbox.
- Keyboard navigation.
- Mobile swipe navigation.

The gallery must use supplied photographs.

Do not invent shop interiors or seating arrangements.

## 4.8 About the Shop

A short brand-story section.

Allow the owner to edit:
- Heading.
- Description.
- Images.
- Brand story.
- Optional brand highlights.

Do not invent claims about the shop's history, ingredients or manufacturing processes.

## 4.9 Visit Us

This is a retail ice cream shop, not a café.

There are no seating arrangements.

Do not include:
- Table reservations.
- Table booking.
- Dining experience.
- Seating availability.
- Café ambience or restaurant service claims.

Instead include:
- Shop address.
- Google Maps directions.
- Contact number.
- Opening hours.
- WhatsApp contact.
- Shop photographs.

Only display information supplied and verified by the owner.

## 4.10 Customer Registration / Offer Updates

The website must include a customer information collection system.

Customers should be encouraged to register for exclusive offers.

Possible placements:
- Dedicated offer registration section.
- QR landing page.
- Popup after browsing.
- Promotional banner CTA.
- Footer registration form.

Do not interrupt the browsing experience with an immediate popup.

### Customer form fields

Required:
- Full name.
- Mobile number.

Optional:
- Email address.
- Birthday (day/month).

Marketing consent:
- Separate unchecked checkbox explicitly asking permission to receive promotional updates through WhatsApp.
- Separate consent for email promotions if email marketing is offered.

Example:

"Get exclusive offers, new flavour announcements and special discounts from us."

Checkbox:

"I agree to receive promotional updates and offers on WhatsApp."

The customer must not be automatically subscribed merely by submitting their phone number.

### Form behaviour

- Validate mobile numbers.
- Validate email addresses when supplied.
- Prevent duplicate customer records where possible.
- Display clear success and error messages.
- Save records in MongoDB.
- Record consent status and timestamp.
- Record the source of registration.
- Record registration date.
- Allow customers to withdraw marketing consent.

### QR registration

Generate a QR code pointing to a dedicated landing page, for example:

`https://example.com/join`

The owner should be able to download the QR code from the admin dashboard.

The QR can be displayed:
- At the billing counter.
- On takeaway packaging.
- On printed promotional material.
- On shop display boards.

The QR landing page should load quickly and work particularly well on mobile devices.

It should offer a simple registration experience with minimal distractions.

Support tracking the registration source, such as `counter`, `packaging` or `website`.

# 5. ADMIN DASHBOARD

Route: `/admin`

The admin dashboard must be secure and accessible only to authorised owners/admins.

Customers do not need accounts or login credentials.

The owner should be able to manage the entire website without editing code.

## 5.1 Admin authentication

- Secure admin login.
- Password hashing using Argon2 or bcrypt.
- Server-side authentication.
- Secure session cookies.
- Rate limiting.
- Logout functionality.
- Protected API routes.
- No admin credentials in client-side code.

Do not use a hardcoded admin password.

## 5.2 Dashboard overview

Display:
- Total registered customers.
- Marketing opt-in count.
- Total products.
- Active offers.
- Scheduled offers.
- Expired offers.
- Recent registrations.

Dashboard figures should be calculated from MongoDB.

## 5.3 Product Management

The owner can:

- Add products.
- Edit products.
- Delete products.
- Change prices.
- Upload product images.
- Change descriptions.
- Assign categories.
- Mark products as featured.
- Mark products as bestsellers.
- Mark products as new.
- Change product availability.
- Reorder products.
- Add product variants.

All changes must reflect on the public website.

## 5.4 Category Management

The owner can:

- Add categories.
- Rename categories.
- Delete categories.
- Reorder categories.
- Upload category images.
- Hide/show categories.

Deleting a category should not silently delete its products. Provide a confirmation and reassignment option.

## 5.5 Offer & Promotion Management

This is a critical admin feature.

The owner must be able to create and schedule promotions without developer assistance.

### Offer creation form

Fields:

- Offer name.
- Short description.
- Promotional banner image.
- Mobile banner image.
- Start date.
- Start time.
- End date.
- End time.
- Discount type.
- Discount value.
- Applicable products.
- Applicable categories.
- Terms and conditions.
- CTA text.
- CTA link.
- Display priority.
- Status.

### Discount types

Support:
- Percentage discount.
- Fixed amount discount.
- Special promotional price.
- Buy One Get One.
- Custom promotional message.

These discounts are informational website promotions in Version 1. Actual billing and discount redemption will be handled by the shop unless a redemption feature is added later.

### Offer statuses

- Draft.
- Scheduled.
- Active.
- Expired.
- Paused.

### Scheduling behaviour

Example:

**WOW Wednesday**

- Start: Wednesday, 00:00 IST.
- End: Wednesday, 23:59 IST.
- Applicable products: Selected ice creams.
- Discount: Owner-defined.
- Banner: Owner-uploaded artwork.

The owner creates this promotion once and can configure it to repeat every Wednesday.

Support:
- One-time promotions.
- Recurring weekly promotions.
- Recurring date-based promotions where practical.
- Manual pause.
- Manual activation, subject to configured dates.
- Automatic expiry.

For recurring offers, support selecting weekdays, start/end dates and optional recurrence limits.

Ensure scheduling is based on the server's date/time, not the visitor's device clock.

Use a reliable server-side active-offer evaluation mechanism so the website updates even when nobody is logged into the admin dashboard.

## 5.6 Banner Management

The owner must be able to manage promotional banners independently of product offers.

Capabilities:
- Upload desktop banner.
- Upload mobile banner.
- Edit banner heading.
- Edit supporting text.
- Change CTA.
- Add destination link.
- Set start/end dates.
- Set display priority.
- Enable/disable.
- Schedule publication.

Allow multiple banners to be created and scheduled.

Do not force every banner to represent a discount.

Examples:
- New flavour launch.
- Summer collection.
- Festival greetings.
- Brand announcement.
- Special event.

## 5.7 Customer Management

Display registered customers in a searchable table.

Fields:
- Name.
- Mobile number.
- Email.
- Birthday.
- Registration date.
- Registration source.
- WhatsApp marketing consent.
- Email marketing consent.

Features:
- Search customers.
- Filter by consent status.
- Filter by registration date.
- Export eligible records to CSV.
- View customer details.
- Record consent withdrawal.
- Exclude opted-out customers from marketing exports.

Do not expose customer data publicly.

Do not allow the admin dashboard to treat customers without explicit marketing consent as promotional contacts.

## 5.8 Gallery Management

- Upload images.
- Edit captions.
- Reorder images.
- Delete images.
- Hide/show images.
- Preview before publishing.

## 5.9 Business Information

Editable fields:
- Shop name.
- Logo.
- Address.
- Phone number.
- WhatsApp number.
- Opening hours.
- Google Maps link.
- Instagram link.
- Other social links.

Hide empty fields on the public website.

## 5.10 Website Content Management

Allow the owner to edit:
- Hero heading.
- Hero description.
- Hero image.
- CTA text.
- Featured products.
- About section.
- Section visibility.
- Footer information.
- Navigation labels.

Provide a live preview before saving.

## 5.11 Admin Safety Features

- Save and discard changes.
- Confirmation before deletion.
- Unsaved changes warning.
- Upload progress indicators.
- Image preview.
- Error handling.
- Backup/export functionality.
- Responsive admin interface.
- No accidental public exposure of unpublished content.

# 6. DATABASE ARCHITECTURE

Use MongoDB Atlas with Mongoose.

Suggested collections:

### 6.1 Admins

- _id
- name
- email
- passwordHash
- role
- createdAt
- updatedAt

### 6.2 Products

- _id
- name
- slug
- description
- categoryId
- images
- basePrice
- variants
- tags
- isFeatured
- isAvailable
- displayOrder
- createdAt
- updatedAt

### 6.3 Categories

- _id
- name
- slug
- description
- image
- isVisible
- displayOrder
- createdAt
- updatedAt

### 6.4 Offers

- _id
- title
- slug
- description
- desktopBanner
- mobileBanner
- discountType
- discountValue
- applicableProducts
- applicableCategories
- terms
- ctaText
- ctaLink
- startAt
- endAt
- recurrence
- priority
- status
- createdAt
- updatedAt

### 6.5 Banners

- _id
- title
- description
- desktopImage
- mobileImage
- ctaText
- ctaLink
- startAt
- endAt
- priority
- status
- createdAt
- updatedAt

### 6.6 Customers

- _id
- name
- mobile
- email
- birthday
- whatsappMarketingConsent
- whatsappConsentAt
- emailMarketingConsent
- emailConsentAt
- registrationSource
- registeredAt
- updatedAt

### 6.7 Gallery

- _id
- image
- caption
- category
- displayOrder
- isVisible
- createdAt

### 6.8 SiteConfig

- _id
- brandName
- logo
- heroHeading
- heroDescription
- heroImage
- aboutHeading
- aboutDescription
- businessAddress
- phone
- whatsappNumber
- openingHours
- mapsUrl
- socialLinks
- theme
- sectionVisibility
- updatedAt

Use appropriate MongoDB indexes.

Recommended:
- Unique product slug.
- Unique category slug.
- Customer mobile index.
- Customer registration date index.
- Offer status and scheduling index.
- Banner scheduling index.

Use a normalized structure where appropriate and validate references.

Do not duplicate customer or product information unnecessarily.

# 7. IMAGE STORAGE & OPTIMISATION

Use a persistent image-storage solution.

Do not store image binaries directly inside MongoDB documents.

Store image URLs and metadata in MongoDB.

Image requirements:
- JPG, PNG and WebP uploads.
- File-type validation.
- File-size limits.
- Automatic resizing.
- WebP conversion.
- Responsive image sizes.
- Lazy loading.
- Image preview.
- Persistent cloud storage.

Use Sharp for server-side image processing.

Do not use temporary server filesystem storage for permanent uploads.

The deployment architecture must support persistent image storage independently of the application server.

# 8. PERFORMANCE & ACCESSIBILITY

Performance targets:

- Lighthouse Performance: target 90+.
- Accessibility: target 90+.
- Best Practices: target 90+.
- SEO: target 90+.

These are targets, not guaranteed scores.

Requirements:
- Optimised images.
- Lazy loading below the fold.
- Avoid unnecessary client-side JavaScript.
- Efficient MongoDB queries.
- Appropriate caching.
- No layout shifts.
- Responsive layouts.
- Semantic HTML.
- Keyboard-accessible interactions.
- Visible focus states.
- Accessible form labels.
- WCAG AA contrast where practical.
- Respect prefers-reduced-motion.

Animations must not interfere with usability or page performance.

# 9. MOTION & INTERACTION DESIGN

The website should have an Awwwards-inspired visual experience.

Suggested interactions:

1. Branded loading animation.
2. Hero text reveal.
3. Product photography reveal on scroll.
4. Subtle parallax effects.
5. Product card hover transformations.
6. Interactive category navigation.
7. Smooth menu transitions.
8. Animated offer countdown, when appropriate.
9. Magnetic or tactile CTA buttons.
10. Elegant lightbox transitions.
11. Subtle cursor effects on desktop.
12. Scroll progress indicator.

Use Framer Motion for intentional interactions.

Avoid excessive animation and unnecessary WebGL.

Mobile performance is equally important.

All major content must remain accessible when animations are disabled.

# 10. SEO & SOCIAL SHARING

Implement:
- Unique page title.
- Meta description.
- Open Graph metadata.
- Social sharing image.
- Favicon.
- Sitemap.
- Robots.txt.
- Canonical URLs.
- Local business structured data, using verified business details only.
- Product structured data where appropriate and accurate.

Ensure the website can be indexed by search engines.

# 11. SECURITY & CUSTOMER PRIVACY

Customer information is sensitive business data.

Requirements:

- Validate every incoming API request.
- Protect admin endpoints.
- Rate-limit registration forms.
- Prevent spam submissions.
- Use secure authentication.
- Keep database credentials private.
- Restrict database access.
- Never expose customer lists to public endpoints.
- Escape or sanitise user-provided content.
- Protect against common web vulnerabilities.
- Use HTTPS in production.

Marketing consent must be explicit and independently recorded.

Store:
- Consent status.
- Consent timestamp.
- Consent channel.
- Registration source.

Provide a way for customers to withdraw consent.

Do not automatically subscribe every registered customer to WhatsApp promotions.

Define a reasonable retention and deletion policy for customer records.

# 12. OUT OF SCOPE — VERSION 1

The following are intentionally excluded:

- Customer login.
- Customer accounts.
- Shopping cart.
- Online checkout.
- Payment gateway.
- Delivery management.
- Delivery tracking.
- Table reservations.
- Seating management.
- Restaurant ordering system.
- Automated WhatsApp campaigns.
- WhatsApp Cloud API integration.
- Loyalty points redemption.
- Advanced CRM.
- POS integration.

The database and architecture should remain extensible for these features in future versions.

# 13. FUTURE ROADMAP — VERSION 2

The following features can be added after the website is live and the business has collected customers.

### WhatsApp Business Automation

- Connect WhatsApp Cloud API.
- Send approved promotional templates.
- New flavour announcements.
- Birthday promotions.
- WOW Wednesday reminders.
- Festival campaigns.
- Offer expiry reminders.
- Customer segmentation.
- Campaign analytics.

Only customers with valid marketing opt-in should receive promotional messages.

### Customer Engagement

- Digital loyalty programme.
- Customer purchase history.
- Reward points.
- Special customer discounts.
- Repeat customer campaigns.
- QR-based offer redemption.

### Advanced Analytics

- Website visitors.
- Popular products.
- Most viewed categories.
- QR registration conversion.
- Customer acquisition sources.
- Offer engagement.
- Campaign performance.

# 14. PROJECT STRUCTURE

Use a modular, maintainable Next.js structure.

Suggested structure:

    src/
      app/
        page.tsx
        menu/
          page.tsx
        offers/
          page.tsx
        join/
          page.tsx
        admin/
          page.tsx
          login/
            page.tsx
          products/
            page.tsx
          categories/
            page.tsx
          offers/
            page.tsx
          banners/
            page.tsx
          customers/
            page.tsx
          gallery/
            page.tsx
          settings/
            page.tsx
        api/
          products/
          categories/
          offers/
          banners/
          customers/
          admin/
          uploads/

      components/
        layout/
        navigation/
        hero/
        products/
        offers/
        forms/
        gallery/
        admin/
        ui/

      lib/
        mongodb.ts
        auth.ts
        validation.ts
        storage.ts
        offer-scheduler.ts

      models/
        Admin.ts
        Product.ts
        Category.ts
        Offer.ts
        Banner.ts
        Customer.ts
        Gallery.ts
        SiteConfig.ts

      hooks/
      types/
      utils/

    public/
      images/
      icons/

    .env.example
    package.json
    README.md

This is a suggested structure. Keep it clean and adapt it where necessary.

# 15. ENVIRONMENT VARIABLES

Provide an .env.example file.

Expected variables:

    MONGODB_URI=
    MONGODB_DB_NAME=
    ADMIN_SESSION_SECRET=
    ADMIN_EMAIL=
    ADMIN_PASSWORD_HASH=
    IMAGE_STORAGE_PROVIDER=
    IMAGE_STORAGE_ACCESS_KEY=
    IMAGE_STORAGE_SECRET_KEY=
    IMAGE_STORAGE_BUCKET=
    IMAGE_STORAGE_ENDPOINT=
    NEXT_PUBLIC_SITE_URL=

Never commit actual credentials or .env files.

# 16. TESTING CHECKLIST

### Public website

- [ ] Website loads correctly on desktop and mobile.
- [ ] All navigation links work.
- [ ] Menu categories load correctly.
- [ ] Search returns accurate results.
- [ ] Product details display correctly.
- [ ] Product prices match supplied menu.
- [ ] Active promotions display correctly.
- [ ] Expired promotions disappear.
- [ ] Scheduled promotions activate correctly.
- [ ] QR landing page works.
- [ ] Customer form validates inputs.
- [ ] Marketing consent is not preselected.
- [ ] Duplicate registrations are handled correctly.
- [ ] Gallery lightbox works.
- [ ] WhatsApp and maps links work when configured.
- [ ] No horizontal overflow.
- [ ] Images are optimised.

### Admin dashboard

- [ ] Unauthenticated users cannot access protected pages or APIs.
- [ ] Admin login works.
- [ ] Products can be created, edited and deleted.
- [ ] Categories can be managed.
- [ ] Product images persist after deployment.
- [ ] Offers can be created and scheduled.
- [ ] Recurring offers work correctly.
- [ ] Offers expire automatically.
- [ ] Offers can be paused.
- [ ] Banners can be scheduled.
- [ ] Customer records are saved correctly.
- [ ] Customer CSV export works.
- [ ] Opted-out customers are excluded from marketing exports.
- [ ] Site settings save correctly.
- [ ] Changes appear on the public website.
- [ ] Data persists after server restart.
- [ ] Unsaved changes warnings work.

### Responsive testing

Test at:
- 320px
- 375px
- 390px
- 768px
- 1024px
- 1366px
- 1920px

### Performance testing

- [ ] No unnecessary large images.
- [ ] No excessive animation scripts.
- [ ] No major layout shifts.
- [ ] No console errors.
- [ ] No broken links.
- [ ] Reduced-motion mode works.

# 17. CONTENT & ASSETS REQUIRED FROM OWNER

The following will be supplied separately:

- [ ] Shop logo.
- [ ] Actual shop photographs.
- [ ] Ice cream photographs.
- [ ] Dessert photographs.
- [ ] Complete menu.
- [ ] Product prices.
- [ ] Product descriptions, where available.
- [ ] Shop name.
- [ ] Address.
- [ ] Contact number.
- [ ] WhatsApp number.
- [ ] Opening hours.
- [ ] Instagram/social links.
- [ ] Existing promotional offers.
- [ ] WOW Wednesday discount details.
- [ ] Terms and conditions of offers.

The developer must not invent missing business details.

If product descriptions are missing, use concise neutral descriptions only after owner approval.

Do not publish unclear menu prices without verification.

# 18. DEFINITION OF DONE

The project is complete when:

1. The public website is deployed and accessible.
2. The website has a distinctive, polished visual identity.
3. The complete supplied menu is available.
4. Product photography has been processed and optimised.
5. The website works on mobile and desktop.
6. Customers can register without creating accounts.
7. Marketing consent is recorded independently.
8. QR registration works.
9. The admin dashboard is secure.
10. The owner can manage products and categories.
11. The owner can create, edit and schedule offers.
12. Recurring promotions such as WOW Wednesday work correctly.
13. Promotional banners can be independently scheduled.
14. Customer records can be viewed and exported securely.
15. MongoDB persists all required information.
16. Images remain available after deployment.
17. The README explains setup and deployment.
18. No credentials or customer data are exposed.

The finished experience should feel like a distinctive dessert brand, not a generic restaurant website.

**Final design objective:** A visitor should want to explore the products, discover the current offers, and register for future promotions because the website itself makes the experience enjoyable.