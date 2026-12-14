# ShareSphere

## Project Ideation, Requirements & Implementation Blueprint

**Project type:** Full-stack web application\
**Project theme:** Peer-to-peer borrowing, lending, and delivery
coordination\
**Tagline:** *Share More. Own Less. Connect Better.*\
**Document purpose:** A practical blueprint for planning, building,
testing, demonstrating, and extending ShareSphere as a final-year
software project.

------------------------------------------------------------------------

## 1. Executive Summary

ShareSphere is a community-based platform that helps people temporarily
access items owned by other people. A user can list an item they are
willing to lend, while another user can discover it, request to borrow
it for a defined period, and choose self-pickup or a delivery option.

The platform manages the complete lifecycle:

1.  A lender lists an item and specifies its condition, availability,
    borrowing terms, and location.
2.  A borrower searches and filters available items.
3.  The borrower submits a request with dates and a handover preference.
4.  The lender accepts or declines the request.
5.  If accepted, the booking is confirmed and the handover is arranged.
6.  The item is handed over through self-pickup or a delivery partner.
7.  The borrower uses the item during the agreed period.
8.  The borrower returns it through self-return or a scheduled return
    pickup.
9.  The lender confirms receipt and condition.
10. Both parties can leave feedback.

ShareSphere is not intended to be a conventional shopping or resale
website. Its central purpose is temporary access and community resource
sharing. Borrowing can be free or paid, depending on the lender's chosen
terms.

For a student prototype, delivery can be coordinated through an
in-platform delivery-partner role. Real-time GPS tracking, live
payments, and external logistics integrations are optional extensions,
not prerequisites for a working core system.

------------------------------------------------------------------------

## 2. Problem Statement

Many people own items that are used only occasionally, while others need
those same items for a short period. Buying an item for temporary use
can be expensive and wasteful. Informal borrowing is often difficult
because people may not know who nearby owns the item, whether it is
available, or how to arrange a safe handover and return.

There is also no consistent digital record of the request, agreed
borrowing period, item condition, handover, or return.

ShareSphere addresses these issues by providing one organised platform
for item discovery, borrowing requests, lender approval, handover
coordination, delivery, return scheduling, and transaction records.

------------------------------------------------------------------------

## 3. Project Objectives

-   Provide a searchable catalogue of items available for temporary
    borrowing.
-   Allow users to act as both lenders and borrowers from one account.
-   Make item availability and booking dates clear.
-   Prevent overlapping confirmed bookings for the same item.
-   Provide a clear approval and booking workflow.
-   Support self-pickup and optional delivery-partner handover.
-   Support return scheduling and return confirmation.
-   Maintain records of item condition and handover events.
-   Encourage responsible sharing through feedback and transparent
    histories.
-   Provide administrators with tools to moderate users, listings, and
    disputes.
-   Build a responsive, secure, maintainable full-stack application.

------------------------------------------------------------------------

## 4. Scope and Project Boundaries

### 4.1 Core scope for the final-year version

The first complete version should include:

-   Registration, login, logout, and profile management.
-   Role-aware access for users, delivery partners, and administrators.
-   Item creation, editing, pausing, and removal.
-   Item browsing, search, filters, and item detail pages.
-   Borrow requests with start and end dates.
-   Lender approval or rejection.
-   Availability validation and booking records.
-   Self-pickup and delivery request options.
-   Delivery-partner task assignment and status updates.
-   Return requests and return confirmation.
-   Basic notifications.
-   Reviews and reports/complaints.
-   Admin dashboard and basic activity reports.

### 4.2 Optional enhancements

Add these only after the core workflow is stable:

-   Map-based discovery and route display.
-   Email or SMS notifications.
-   QR-code or OTP handover verification.
-   Image hosting on a cloud service.
-   Payment gateway integration.
-   Deposits and refunds.
-   More advanced trust indicators.
-   Analytics and savings estimates.
-   Recommendation engine.
-   Real-time GPS tracking.

### 4.3 Explicitly out of scope for the initial prototype

To keep the project achievable, do not initially promise:

-   Guaranteed background GPS tracking.
-   A real courier network or guaranteed delivery service.
-   Automated identity verification through government databases.
-   Insurance or legal guarantees for borrowed goods.
-   AI-powered fraud detection.
-   Escrow or complex payment settlement.
-   Lending of regulated, hazardous, illegal, or otherwise prohibited
    items.

------------------------------------------------------------------------

## 5. User Roles and Permissions

A single standard user account can both lend and borrow. A user does not
need separate borrower and lender accounts.

  -----------------------------------------------------------------------
  Role                                Main responsibilities
  ----------------------------------- -----------------------------------
  Guest                               Browse public listings and view
                                      public information; must sign in to
                                      request an item.

  Registered user                     Manage profile, list items, borrow
                                      items, approve incoming requests,
                                      arrange handovers, return items,
                                      review transactions, and report
                                      issues.

  Delivery partner                    View assigned delivery tasks,
                                      confirm pickup, update delivery
                                      progress, and confirm drop-off.

  Administrator                       Manage accounts, review reports,
                                      moderate listings, manage delivery
                                      partners, and view platform
                                      activity.
  -----------------------------------------------------------------------

### Permission principles

-   A user may edit or remove only their own listings.
-   A borrower may view and manage only their own requests and bookings.
-   A lender may manage requests for items they own.
-   A delivery partner may access only tasks assigned to them.
-   An administrator has moderation permissions, with sensitive actions
    recorded in an audit log.
-   Never rely only on hiding buttons in the frontend. The backend must
    enforce every permission.

------------------------------------------------------------------------

## 6. Main Functional Modules

### 6.1 Authentication and profile management

Features:

-   Sign up using name, email, phone number, and password.
-   Login and logout.
-   Secure password hashing.
-   Email verification, if supported.
-   Password reset flow.
-   Profile picture and contact details.
-   Address book for pickup and delivery addresses.
-   Account status: active, suspended, or pending verification.

Recommended profile fields:

-   User ID
-   Full name
-   Email
-   Phone number
-   Password hash
-   Profile image URL
-   Default address
-   Account status
-   Created and updated timestamps

Do not store plain-text passwords.

### 6.2 Item listing and management

A lender can create a listing containing:

-   Item title
-   Description
-   Category and optional subcategory
-   One or more photographs
-   Item condition
-   Borrowing mode: free or paid
-   Daily or fixed borrowing charge, if paid
-   Optional refundable deposit
-   Availability
-   Approximate location
-   Pickup/delivery options
-   Special handling instructions
-   Listing status

Suggested item categories:

-   Books and study materials
-   Electronics
-   Sports equipment
-   Tools
-   Household items
-   Travel equipment
-   Event and party equipment
-   Other permitted items

Listing states:

-   Draft
-   Pending moderation (optional)
-   Active
-   Paused
-   Unavailable
-   Removed

Safety note: The platform should prohibit illegal, hazardous, regulated,
or unsuitable items. Publish clear acceptable-use rules and provide a
report-listing function.

### 6.3 Search and discovery

Users should be able to:

-   Search by item name or keyword.
-   Filter by category.
-   Filter by free/paid.
-   Filter by price range.
-   Filter by approximate location or distance, if location services are
    implemented.
-   Filter by date availability.
-   Sort by newest, price, or distance.
-   Open a detailed listing page.

For the first version, standard database search and filters are
sufficient. A machine-learning recommendation engine is not necessary.

### 6.4 Borrow request and booking management

The borrower selects:

-   Item
-   Requested start date
-   Requested end date
-   Handover method
-   Delivery address, if needed
-   Optional note to the lender

The backend must validate:

-   Start date is not in the past.
-   End date is after the start date.
-   The item is active.
-   The requested period is within the lender's availability.
-   No conflicting confirmed booking exists.
-   The borrower is not requesting their own item.
-   The user is eligible to request the item.

Request states:

-   Pending
-   Accepted
-   Rejected
-   Cancelled
-   Expired

A confirmed booking is created only after lender acceptance and any
required confirmation steps. Keep request and booking records
conceptually separate.

### 6.5 Availability and conflict prevention

This is a critical business rule.

Two confirmed bookings must not overlap for the same item. For date-only
bookings, treat the requested period as inclusive or exclusive
consistently throughout the application. A recommended implementation is
to store a start date and an end date and define clearly whether the end
date is the return date.

For example, if a booking runs from 10 March to 12 March, the item
should not be offered to another borrower for a conflicting period.

The backend must re-check availability at the time of
acceptance/confirmation, not only when the borrower first submits the
request. This prevents two lenders' requests from accidentally being
confirmed for the same dates.

### 6.6 Pickup and delivery management

ShareSphere supports two main handover methods:

**A. Self-pickup / self-return**

-   Borrower and lender arrange the exchange.
-   The app records the agreed handover.
-   Both parties can confirm the handover and return.

**B. Delivery-partner pickup and delivery**

-   Borrower selects delivery and provides an address.
-   A delivery task is created after the booking is accepted.
-   An eligible delivery partner accepts or is assigned the task.
-   The partner collects the item from the lender.
-   The pickup is confirmed.
-   The partner delivers the item to the borrower.
-   The borrower confirms receipt.
-   A separate return task can be created when the borrowing period
    ends.

For the student prototype, assignment can be manual or
first-come-first-served. A sophisticated dispatch algorithm is not
required.

Delivery task fields:

-   Delivery ID
-   Booking ID
-   Delivery partner ID
-   Task type: outbound or return
-   Pickup address
-   Drop-off address
-   Scheduled date/time
-   Delivery status
-   Pickup confirmation timestamp
-   Drop-off confirmation timestamp
-   Proof image URL (optional)
-   Notes or issue details

Delivery states:

-   Pending
-   Available for assignment
-   Assigned
-   Accepted
-   Picked up
-   In transit
-   Delivered
-   Failed
-   Cancelled

For a return delivery, create a separate task linked to the same
booking. Do not overwrite the original outbound delivery record.

### 6.7 Handover and return verification

A practical verification approach:

-   Record item condition photographs before dispatch or handover.
-   Record the pickup confirmation.
-   Record the borrower's receipt confirmation.
-   Record return condition photographs.
-   Ask the lender to confirm that the item has been returned.
-   Record any damage or missing-item report.

Optional OTP flow:

1.  Generate a short-lived, one-time code for the relevant handover.
2.  Share it with the receiving party through the application.
3.  The delivery partner or handover participant enters the code.
4.  The backend validates it, expires it after use, and records the
    event.

Do not expose OTPs in public API responses or application logs. For a
prototype, a simulated OTP can be used, but label it as a demonstration
feature.

### 6.8 Notifications

In-app notifications should cover:

-   New borrow request received.
-   Request accepted or rejected.
-   Booking confirmed.
-   Delivery task created or assigned.
-   Item picked up.
-   Item delivered.
-   Return reminder.
-   Return pickup assigned.
-   Item returned.
-   Complaint or dispute update.

Start with database-backed in-app notifications. Email, SMS, and push
notifications can be added later.

### 6.9 Reviews, trust, and reports

After a booking is completed, both parties may leave a review.

Suggested review dimensions:

-   Communication
-   Item condition
-   Timeliness
-   Overall experience

Trust indicators should be transparent and based on completed
transactions, verified feedback, and recorded late returns or unresolved
reports. Avoid opaque or arbitrary scoring.

A report/dispute flow should allow users to report:

-   Item not as described
-   Item not handed over
-   Item damaged
-   Item not returned
-   Harassment or unsafe behaviour
-   Suspicious listing
-   Delivery issue

The admin should be able to review the report, update its status, add an
internal note, and record the resolution.

### 6.10 Admin dashboard

Suggested dashboard metrics:

-   Total registered users
-   Active listings
-   Pending borrow requests
-   Active bookings
-   Completed bookings
-   Open delivery tasks
-   Open complaints
-   Suspended accounts

Admin actions:

-   Search and view users.
-   Suspend or reactivate accounts.
-   Review reported listings.
-   Remove prohibited listings.
-   Verify delivery partner applications.
-   Review bookings and delivery records.
-   Resolve complaints.
-   View basic reports.

Record important administrative actions in an audit log.

------------------------------------------------------------------------

## 7. End-to-End User Workflows

### Workflow A: Lender lists an item

1.  User signs in.
2.  Opens "Add Item".
3.  Enters item details and uploads photographs.
4.  Selects category, condition, lending mode, availability, and
    handover options.
5.  Submits the listing.
6.  Backend validates the fields and saves the record.
7.  Listing becomes active and appears in search results.

### Workflow B: Borrower requests an item

1.  Borrower searches for an item.
2.  Opens its details page.
3.  Selects dates and handover preference.
4.  Submits a request.
5.  Backend validates dates, listing status, ownership, and
    availability.
6.  Request is saved as Pending.
7.  Lender receives an in-app notification.

### Workflow C: Lender accepts the request

1.  Lender opens incoming requests.
2.  Reviews borrower profile, dates, and terms.
3.  Accepts or rejects the request.
4.  Backend re-checks availability.
5.  If accepted, the booking is created and dates are reserved.
6.  Both parties receive a notification.
7.  If delivery was selected, a delivery task is created.

### Workflow D: Outbound delivery

1.  Delivery task becomes available to an eligible partner.
2.  Partner accepts the task.
3.  Partner views pickup and drop-off instructions.
4.  Partner collects the item and records pickup confirmation.
5.  Partner updates status to In Transit.
6.  Partner reaches the borrower.
7.  Borrower confirms receipt.
8.  Delivery becomes Delivered.
9.  Booking becomes Active after the handover is confirmed.

### Workflow E: Return and closure

1.  Borrower opens the active booking.
2.  Selects "Request Return".
3.  Chooses self-return or return pickup.
4.  If return pickup is selected, a return delivery task is created.
5.  Item is handed back to the lender.
6.  Lender confirms receipt and condition.
7.  Booking becomes Completed.
8.  Both parties can submit reviews.
9.  The item becomes available again, subject to its listing and
    availability settings.

### Workflow F: Self-pickup

1.  Lender accepts the request.
2.  Both parties see the agreed pickup details.
3.  They meet and confirm handover in the app.
4.  Booking becomes Active.
5.  At the end, they arrange self-return.
6.  Lender confirms receipt.
7.  Booking becomes Completed.

------------------------------------------------------------------------

## 8. Recommended Technology Stack

### 8.1 Recommended stack for this project

  -----------------------------------------------------------------------
  Layer                   Technology              Purpose
  ----------------------- ----------------------- -----------------------
  Frontend                React.js                Reusable components and
                                                  interactive pages

  Markup                  HTML5 / JSX             Page structure

  Styling                 CSS3                    Layout, design, and
                                                  responsiveness

  Frontend logic          JavaScript              Form handling and UI
                                                  behaviour

  Backend runtime         Node.js                 Runs server-side
                                                  JavaScript

  Backend framework       Express.js              API routes and
                                                  middleware

  Database                MySQL                   Persistent relational
                                                  data

  Database access         Prisma ORM or mysql2    Querying and database
                                                  access

  Authentication          Secure session or JWT   User authentication
                          approach                

  Image storage           Cloudinary or local     Item photographs
                          development storage     

  Maps                    Google Maps or          Optional location and
                          OpenStreetMap-based     route display
                          service                 

  API testing             Postman or Bruno        Testing backend
                                                  endpoints

  Version control         Git and GitHub          Source control and
                                                  collaboration

  Deployment              A Node-compatible       Hosting the application
                          hosting service and     
                          managed MySQL           
  -----------------------------------------------------------------------

**Recommended beginner-friendly choice:** React + Node.js + Express +
MySQL. Use either Prisma or mysql2 for database access; do not add both
unless there is a clear reason.

### 8.2 Alternative simpler stack

If the team is more comfortable with traditional web development:

-   HTML
-   CSS
-   JavaScript
-   PHP
-   MySQL
-   Bootstrap (optional)

This is also a valid implementation. Do not mix PHP and Node.js in the
same backend unless there is a specific architectural need.

### 8.3 Why MySQL?

ShareSphere has related records such as users, items, requests,
bookings, delivery tasks, payments, and reviews. A relational database
is suitable because these records have clear relationships and need
reliable transactions.

------------------------------------------------------------------------

## 9. High-Level System Architecture

``` text
                 WEB / MOBILE BROWSER
                          |
                          v
                 REACT FRONTEND
             Pages, Forms, Dashboards
                          |
                    HTTPS / JSON
                          |
                          v
                NODE.JS + EXPRESS API
                          |
        +-----------------+------------------+
        |                 |                  |
        v                 v                  v
 Authentication     Business Logic      Notifications
 and Authorization  and Validation      and Integrations
        |                 |
        +-----------------+
                          |
                          v
                      MYSQL DB
                          |
              +-----------+-----------+
              |                       |
              v                       v
        Image Storage            Audit Records
       (Cloudinary etc.)       and Event History
```

The frontend should never connect directly to MySQL. All database access
must go through the backend API.

------------------------------------------------------------------------

## 10. Suggested Frontend Pages

### Public pages

-   Landing page
-   Explore items
-   Item details
-   About ShareSphere
-   How it works
-   Login
-   Registration
-   Terms and conditions
-   Privacy policy
-   Safety guidelines

### Standard user pages

-   User dashboard
-   My profile
-   My addresses
-   Add item
-   Edit item
-   My listings
-   Search and filters
-   Incoming lending requests
-   My borrowing requests
-   My active bookings
-   My lending activity
-   Delivery details
-   Return requests
-   Notifications
-   Wishlist
-   Reviews
-   Reports and support

### Delivery partner pages

-   Delivery partner dashboard
-   Available tasks
-   Assigned tasks
-   Task details
-   Pickup confirmation
-   Drop-off confirmation
-   Delivery history
-   Profile and availability

### Admin pages

-   Admin dashboard
-   User management
-   Listing moderation
-   Booking management
-   Delivery partner management
-   Complaint management
-   Reports and analytics
-   Audit log

------------------------------------------------------------------------

## 11. Database Design

The following is a logical starting point. Final column types, indexes,
constraints, and relationships should be confirmed during
implementation.

### 11.1 Core tables

  -----------------------------------------------------------------------
  Table                               Important fields
  ----------------------------------- -----------------------------------
  users                               id, name, email, phone,
                                      password_hash, status, created_at

  user_addresses                      id, user_id, label, address fields,
                                      latitude, longitude

  categories                          id, name, parent_category_id

  items                               id, owner_id, category_id, title,
                                      description, condition,
                                      lending_mode, daily_rate,
                                      deposit_amount, status

  item_images                         id, item_id, image_url, sort_order

  item_availability                   id, item_id, start_date, end_date,
                                      availability_status

  borrow_requests                     id, item_id, borrower_id,
                                      requested_start, requested_end,
                                      handover_method, status, created_at

  bookings                            id, request_id, item_id, lender_id,
                                      borrower_id, start_date, due_date,
                                      status, agreed_amount

  delivery_partners                   id, user_id, verification_status,
                                      availability_status

  deliveries                          id, booking_id, partner_id,
                                      task_type, pickup_address_id,
                                      dropoff_address_id, status,
                                      scheduled_at

  handover_events                     id, booking_id, delivery_id,
                                      event_type, confirmed_by,
                                      verification_method, created_at

  payments                            id, booking_id, payer_id, amount,
                                      currency, payment_status,
                                      provider_reference

  reviews                             id, booking_id, reviewer_id,
                                      reviewee_id, rating, comment,
                                      created_at

  reports                             id, reporter_id, reported_user_id,
                                      item_id, booking_id, reason,
                                      description, status

  notifications                       id, user_id, title, message,
                                      read_at, created_at

  audit_logs                          id, actor_user_id, action,
                                      entity_type, entity_id, metadata,
                                      created_at
  -----------------------------------------------------------------------

### 11.2 Important relationships

-   One user can own many items.
-   One category can contain many items.
-   One item can have many images.
-   One item can receive many borrow requests over time.
-   One accepted request creates one booking.
-   One booking can have an outbound delivery and a return delivery.
-   One booking can have multiple handover events.
-   One completed booking can receive reviews from both parties.
-   One user can receive many notifications.
-   One user may have a delivery-partner profile if approved for that
    role.

### 11.3 Data integrity

Use:

-   Primary keys for each table.
-   Foreign keys for relationships.
-   Unique constraints on email and other unique identifiers.
-   Indexes on item category, status, owner, location, and booking dates
    where useful.
-   Transactions for multi-step operations such as accepting a request
    and reserving an item.
-   Appropriate deletion rules. Prefer soft deletion for important
    business records.

Do not permanently delete booking, payment, or delivery history merely
because a user removes a listing.

------------------------------------------------------------------------

## 12. API Design

Use REST-style APIs that exchange JSON. Keep route naming consistent and
version the API, for example with `/api/v1`.

### Authentication

  Method   Endpoint                       Purpose
  -------- ------------------------------ -------------------------
  POST     /api/v1/auth/register          Create account
  POST     /api/v1/auth/login             Authenticate
  POST     /api/v1/auth/logout            End session
  POST     /api/v1/auth/forgot-password   Start password reset
  POST     /api/v1/auth/reset-password    Complete password reset
  GET      /api/v1/users/me               Get current profile
  PATCH    /api/v1/users/me               Update profile

### Items

  Method   Endpoint                 Purpose
  -------- ------------------------ -----------------------------
  GET      /api/v1/items            Search and list items
  GET      /api/v1/items/:id        Get item details
  POST     /api/v1/items            Create listing
  PATCH    /api/v1/items/:id        Update own listing
  DELETE   /api/v1/items/:id        Pause or remove own listing
  GET      /api/v1/users/me/items   Get own listings

### Borrow requests and bookings

  Method   Endpoint                             Purpose
  -------- ------------------------------------ ----------------------------
  POST     /api/v1/borrow-requests              Submit request
  GET      /api/v1/borrow-requests/incoming     Get requests for own items
  GET      /api/v1/borrow-requests/mine         Get own requests
  PATCH    /api/v1/borrow-requests/:id/accept   Accept request
  PATCH    /api/v1/borrow-requests/:id/reject   Reject request
  PATCH    /api/v1/borrow-requests/:id/cancel   Cancel eligible request
  GET      /api/v1/bookings/:id                 Get booking details
  GET      /api/v1/bookings/mine                Get user's bookings

### Delivery

  ----------------------------------------------------------------------------------------
  Method                  Endpoint                                 Purpose
  ----------------------- ---------------------------------------- -----------------------
  GET                     /api/v1/deliveries/available             Get available tasks for
                                                                   eligible partners

  GET                     /api/v1/deliveries/mine                  Get partner's assigned
                                                                   tasks

  POST                    /api/v1/deliveries/:id/accept            Accept task

  PATCH                   /api/v1/deliveries/:id/status            Update task status

  POST                    /api/v1/deliveries/:id/confirm-pickup    Confirm pickup

  POST                    /api/v1/deliveries/:id/confirm-dropoff   Confirm drop-off

  POST                    /api/v1/bookings/:id/return-request      Request item return
  ----------------------------------------------------------------------------------------

### Reviews, reports, and notifications

  Method   Endpoint                         Purpose
  -------- -------------------------------- ------------------------
  POST     /api/v1/bookings/:id/reviews     Submit review
  POST     /api/v1/reports                  Submit report
  GET      /api/v1/notifications            List notifications
  PATCH    /api/v1/notifications/:id/read   Mark notification read

### Admin

Admin endpoints should be protected by server-side role checks.
Examples:

-   `GET /api/v1/admin/users`
-   `PATCH /api/v1/admin/users/:id/status`
-   `GET /api/v1/admin/reports`
-   `PATCH /api/v1/admin/reports/:id`
-   `GET /api/v1/admin/analytics`

Return consistent HTTP status codes and structured error messages.
Validate every incoming request on the backend.

------------------------------------------------------------------------

## 13. Booking and Delivery State Machines

Clear state transitions prevent confusing or invalid workflows.

### Borrow request

``` text
PENDING
  |----> ACCEPTED
  |----> REJECTED
  |----> CANCELLED
  |----> EXPIRED
```

### Booking

``` text
CONFIRMED
    |
    v
AWAITING_HANDOVER
    |
    v
ACTIVE
    |
    v
RETURN_REQUESTED
    |
    v
RETURN_IN_PROGRESS (if delivery is used)
    |
    v
RETURNED
    |
    v
COMPLETED
```

Additional exception states may include `CANCELLED`, `OVERDUE`, and
`DISPUTED`.

### Delivery

``` text
PENDING
   |
   v
AVAILABLE_FOR_ASSIGNMENT
   |
   v
ASSIGNED
   |
   v
ACCEPTED
   |
   v
PICKED_UP
   |
   v
IN_TRANSIT
   |
   v
DELIVERED
```

Exception states: `FAILED` and `CANCELLED`.

Only allow valid transitions. For example, a delivery partner must not
mark a task as Delivered before it has been picked up.

------------------------------------------------------------------------

## 14. Security and Privacy Requirements

Security is part of the implementation, not a feature to add at the end.

### Authentication

-   Hash passwords using a recognised password-hashing algorithm such as
    Argon2id or bcrypt.
-   Never store plain-text passwords.
-   Use secure, HTTP-only cookies for session tokens where appropriate.
-   If using JWT, define short expiry, safe storage, and
    refresh/revocation strategy.
-   Rate-limit login and password-reset endpoints.
-   Use generic login errors to reduce account enumeration.

### Authorization

-   Enforce role and resource ownership checks on the backend.
-   A user must not be able to edit another user's item by changing an
    ID in the URL.
-   Delivery partners must access only tasks assigned to them.
-   Admin actions must be permission-controlled and audited.

### Input and API security

-   Validate and sanitise all user input.
-   Use parameterised SQL queries or a safe ORM.
-   Configure CORS for trusted frontend origins.
-   Use HTTPS in deployment.
-   Apply rate limiting to sensitive endpoints.
-   Limit upload file types and sizes.
-   Verify uploaded file content; do not trust file extensions alone.
-   Protect against common web vulnerabilities such as SQL injection,
    XSS, CSRF, and insecure direct object references.
-   Keep secrets in environment variables, never in source control.

### Privacy

-   Do not expose a lender's full address publicly on item listings.
-   Show only approximate location before a booking is accepted.
-   Share exact pickup/drop-off details only with authorised parties
    when needed.
-   Collect only the personal information necessary for the service.
-   Provide a privacy notice and account deletion/request process.
-   Set a retention policy for old personal data, delivery evidence, and
    logs.

### Safety and platform rules

-   Define prohibited item categories.
-   Provide a report and dispute process.
-   Encourage condition photographs at handover and return.
-   Explain that user ratings are feedback, not a guarantee of safety.
-   Do not claim that a platform verification process guarantees a
    person's identity or trustworthiness unless that process genuinely
    supports the claim.

------------------------------------------------------------------------

## 15. Payments: Recommended Approach

Payments are optional for the first version.

### Version 1

Support:

-   Free borrowing.
-   Optional displayed borrowing charges.
-   Optional delivery charges.
-   A clearly labelled simulated payment flow for demonstration.

### Later version

If real payments are added:

-   Use a recognised payment gateway.
-   Do not store card numbers or CVV values.
-   Verify payment status on the backend using gateway
    callbacks/webhooks.
-   Store gateway references rather than sensitive card data.
-   Handle failed, pending, successful, refunded, and disputed payments.
-   Define cancellation, deposit, refund, and late-return policies
    before implementation.

A refundable deposit adds complexity and should be deferred until the
basic booking and return flow works reliably.

------------------------------------------------------------------------

## 16. Notifications and Scheduled Tasks

Start with in-app notifications stored in MySQL.

Possible triggers:

-   Request submitted.
-   Request accepted/rejected.
-   Booking confirmed.
-   Delivery assigned.
-   Item picked up or delivered.
-   Return deadline approaching.
-   Item overdue.
-   Return completed.
-   Report status changed.

A scheduled backend job can check for upcoming return deadlines and
create reminders. Do not rely on the browser being open for reminders to
work.

Email or SMS can be added after in-app notifications are reliable.

------------------------------------------------------------------------

## 17. UI/UX and Accessibility

The interface should be responsive and usable on mobile, tablet, and
desktop.

Recommended design principles:

-   Clear navigation for each user role.
-   Consistent buttons and form controls.
-   Visible booking and delivery statuses.
-   Helpful empty states, loading states, and error messages.
-   Clear confirmation before destructive actions.
-   Accessible labels for form fields.
-   Keyboard-friendly navigation.
-   Sufficient colour contrast.
-   Do not communicate status by colour alone; include text labels.
-   Use clear date formats and time zones consistently.
-   Provide image previews and upload validation.

Suggested visual direction:

-   Friendly, modern, community-focused branding.
-   A restrained green/blue palette can communicate sustainability and
    trust.
-   Use consistent cards, spacing, typography, and status badges.
-   Avoid cluttering the home page with every feature.

------------------------------------------------------------------------

## 18. Testing Strategy

Testing should cover individual features and the complete workflow.

### 18.1 Unit tests

Test small functions such as:

-   Date validation.
-   Borrowing fee calculation.
-   Availability overlap detection.
-   Booking status transition rules.
-   Permission checks.

### 18.2 API/integration tests

Test:

-   Registration and login.
-   Creating and editing an item.
-   Searching items.
-   Submitting a borrow request.
-   Accepting and rejecting requests.
-   Preventing overlapping bookings.
-   Creating delivery tasks.
-   Updating delivery status.
-   Confirming return.
-   Submitting reviews and reports.

### 18.3 End-to-end tests

Test a complete journey:

1.  Lender creates an item.
2.  Borrower finds it.
3.  Borrower requests dates.
4.  Lender accepts.
5.  Delivery partner accepts the task.
6.  Partner confirms pickup and drop-off.
7.  Borrower confirms receipt.
8.  Borrower requests return.
9.  Partner returns the item.
10. Lender confirms receipt.
11. Booking closes and reviews are enabled.

### 18.4 Important edge cases

-   Two borrowers request the same item for overlapping dates.
-   A lender tries to accept two conflicting requests.
-   A user tries to borrow their own item.
-   A borrower cancels a request.
-   A delivery partner attempts to update someone else's task.
-   A booking becomes overdue.
-   An item is removed while a booking is active.
-   An image upload fails.
-   A user submits invalid dates.
-   A network request is repeated accidentally.

Use automated tests where possible and keep a manual test checklist for
the project demonstration.

------------------------------------------------------------------------

## 19. Development Plan and Milestones

A suggested 8-week plan for a small student team:

  -----------------------------------------------------------------------
  Week                    Work                    Deliverable
  ----------------------- ----------------------- -----------------------
  1                       Requirements, user      Approved project
                          stories, diagrams, UI   specification
                          wireframes, database    
                          design                  

  2                       Repository setup,       Running application
                          frontend skeleton,      skeleton
                          backend setup, database 
                          connection              

  3                       Registration, login,    Authentication module
                          profile, role-based     
                          access                  

  4                       Item listing, image     Item discovery module
                          upload, search, filters 

  5                       Borrow requests,        Borrowing module
                          approval, availability  
                          checks, bookings        

  6                       Delivery partner        Delivery module
                          dashboard, pickup,      
                          delivery, return        
                          workflow                

  7                       Notifications, reviews, Management features
                          reports, admin          
                          dashboard               

  8                       Testing, bug fixing,    Final prototype
                          deployment,             
                          documentation, demo     
                          preparation             
  -----------------------------------------------------------------------

Adjust the schedule to the team's size and prior experience. Complete
the core workflow before starting optional integrations.

------------------------------------------------------------------------

## 20. Suggested Team Responsibilities

For a team of 3--4 students:

  -----------------------------------------------------------------------
  Responsibility                      Work
  ----------------------------------- -----------------------------------
  Frontend developer                  React pages, forms, dashboards,
                                      responsive styling

  Backend developer                   Express APIs, authentication,
                                      business logic

  Database/integration developer      MySQL schema, relationships,
                                      queries, image and map integration

  QA/documentation lead               Test cases, diagrams, user guide,
                                      project report, demo coordination
  -----------------------------------------------------------------------

In a smaller team, responsibilities can be combined. All members should
understand the complete end-to-end flow for the viva.

------------------------------------------------------------------------

## 21. Repository and Code Organisation

A simple monorepo structure:

``` text
sharesphere/
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── pages/
│       ├── layouts/
│       ├── hooks/
│       ├── services/
│       ├── context/
│       ├── utils/
│       └── App.jsx
├── server/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       ├── validators/
│       ├── jobs/
│       ├── utils/
│       └── app.js
├── database/
│   ├── migrations/
│   └── seed/
├── docs/
│   ├── requirements.md
│   ├── api-specification.md
│   ├── database-design.md
│   └── test-plan.md
├── .env.example
├── .gitignore
└── README.md
```

Keep frontend and backend responsibilities separate. Put business rules
in backend services rather than embedding them in route handlers or
frontend components.

------------------------------------------------------------------------

## 22. Git, Documentation, and Project Management

Industry-style project practices worth adopting:

-   Use Git from the first day.
-   Keep the repository private while it contains unfinished work or
    configuration secrets.
-   Use meaningful commit messages.
-   Create feature branches for larger changes.
-   Review changes before merging where the team size allows.
-   Track work using GitHub Issues or a project board.
-   Maintain a README with setup instructions.
-   Keep an `.env.example` file with variable names but no real secrets.
-   Document API endpoints and database relationships.
-   Record known limitations and future improvements.
-   Maintain a changelog for significant releases.

Suggested branch names:

-   `main`
-   `develop`
-   `feature/authentication`
-   `feature/item-listing`
-   `feature/booking`
-   `feature/delivery`
-   `fix/availability-validation`

------------------------------------------------------------------------

## 23. Deployment and Environment Setup

A practical deployment arrangement:

-   Frontend: static hosting that supports React builds.
-   Backend: a Node.js-compatible hosting service.
-   Database: managed MySQL service.
-   Images: Cloudinary or another managed object/image storage provider.

Separate environments:

-   Development: local development.
-   Testing/staging: team testing before release.
-   Production/demo: stable version for evaluation.

Deployment checklist:

-   Configure environment variables.
-   Enable HTTPS.
-   Restrict database network access.
-   Use a production database user with limited permissions.
-   Run database migrations.
-   Create an admin account securely.
-   Configure CORS.
-   Configure upload limits.
-   Test the deployed application from a fresh browser session.
-   Back up the database before major changes.

------------------------------------------------------------------------

## 24. Non-Functional Requirements

The application should aim for:

-   **Usability:** Common tasks should be easy to understand.
-   **Performance:** Search and dashboard pages should load efficiently
    for the expected prototype data size.
-   **Reliability:** Booking and delivery states should not become
    inconsistent.
-   **Security:** Authentication, authorization, validation, and safe
    file handling must be implemented.
-   **Maintainability:** Code should be modular and documented.
-   **Scalability:** The architecture should allow additional
    categories, users, and delivery tasks later.
-   **Accessibility:** Pages should support keyboard use and readable
    contrast.
-   **Compatibility:** The website should work on current major browsers
    and common mobile screen sizes.

Do not claim production-scale performance without load testing.

------------------------------------------------------------------------

## 25. Risks and Mitigation

  -----------------------------------------------------------------------
  Risk                                Mitigation
  ----------------------------------- -----------------------------------
  Double booking                      Re-check availability in a database
                                      transaction when accepting a
                                      request.

  Fake or unsafe listings             Reporting, moderation, listing
                                      rules, and account controls.

  Item damage or dispute              Condition photographs, handover
                                      records, and a dispute workflow.

  Delivery partner no-show            Allow task reassignment and report
                                      failed delivery.

  Privacy exposure                    Hide exact addresses until
                                      necessary and restrict access by
                                      role.

  Missed return date                  Scheduled reminders and overdue
                                      status.

  Payment disagreement                Defer real payments initially;
                                      document terms clearly if added.

  Scope becoming too large            Build in phases and prioritise the
                                      core lifecycle.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 26. Project Deliverables

A complete academic submission should include:

1.  Project synopsis and abstract.
2.  Problem statement and objectives.
3.  Scope and limitations.
4.  Software Requirements Specification (SRS).
5.  Use-case diagram.
6.  Activity diagrams for borrowing and delivery.
7.  Data Flow Diagram (DFD), if required by the institution.
8.  Entity Relationship Diagram (ERD).
9.  Database schema and data dictionary.
10. System architecture diagram.
11. UI wireframes or screenshots.
12. API documentation.
13. Source code repository.
14. Test plan and test results.
15. Installation and user guide.
16. Final project report.
17. Presentation slides and demonstration script.

------------------------------------------------------------------------

## 27. Suggested Demonstration Scenario

Use one complete, easy-to-follow scenario during the final presentation:

-   Rahul registers and lists a DSLR camera.
-   Priya registers and searches for a camera.
-   Priya requests the camera for two days and chooses home delivery.
-   Rahul accepts the request.
-   A delivery partner accepts the delivery task.
-   The partner confirms pickup and delivery.
-   Priya confirms receipt and the booking becomes Active.
-   Priya requests return pickup.
-   The partner returns the camera to Rahul.
-   Rahul confirms the item has been returned.
-   The booking becomes Completed.
-   Both users submit reviews.
-   The admin dashboard shows the completed transaction.

This one demonstration proves that the core system works across all four
roles.

------------------------------------------------------------------------

## 28. Future Scope

Possible future improvements:

-   Mobile application.
-   Verified college or neighbourhood communities.
-   Map-based nearby item discovery.
-   Live location sharing during active delivery, with consent.
-   External courier integration.
-   Real payment gateway and refundable deposits.
-   More detailed item condition reports.
-   Smart recommendations based on browsing and borrowing history.
-   Analytics for frequently borrowed categories.
-   Multi-city support.
-   Multilingual interface.

These are future enhancements and should not be presented as implemented
features until they are actually built and tested.

------------------------------------------------------------------------

## 29. Final Recommended Build

For a realistic, impressive, and achievable final-year project,
implement the following as the minimum complete product:

### Must-have

-   Registration and login.
-   User profiles with borrower and lender capabilities.
-   Item listing with photographs.
-   Search and category filters.
-   Date-based availability.
-   Borrow request and lender approval.
-   Confirmed booking records.
-   Self-pickup option.
-   Delivery-partner role and task assignment.
-   Outbound delivery and return delivery.
-   Handover and return confirmation.
-   In-app notifications.
-   Reviews and reports.
-   Admin dashboard.
-   Backend validation and role-based authorization.

### Add if time permits

-   OTP or QR handover verification.
-   Map display and distance calculation.
-   Email notifications.
-   Simulated payment.
-   Savings calculator.
-   Trust indicators and analytics.

### Defer until after the prototype

-   Real-time GPS tracking.
-   Live payment settlement and escrow.
-   AI recommendations or fraud detection.
-   Large-scale courier integrations.

------------------------------------------------------------------------

## 30. Final Project Description

**ShareSphere is a full-stack, community-based borrowing and lending
platform that enables users to share underutilised belongings with
people who need them temporarily. Users can list items, discover
available resources, submit borrowing requests, approve bookings, and
choose self-pickup or delivery-partner handover. The platform also
manages return scheduling, delivery status, handover records, feedback,
and administrative moderation. By combining item discovery with
borrowing and two-way delivery coordination, ShareSphere aims to make
community resource sharing more convenient, organised, and
transparent.**

**Core value proposition:** ShareSphere helps people access what they
need without always having to buy it.

**Guiding principle:** Build a reliable borrowing-and-return workflow
first. Add advanced integrations only after the complete core journey
works end to end.
