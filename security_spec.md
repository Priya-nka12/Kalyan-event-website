# Kalyan Event Business Security Specification

## 1. Data Invariants

- **Default Deny**: All unmatched Firestore paths are denied for read and write.
- **Bookings PII Isolation (`/bookings/{bookingId}`)**:
  - Public visitors may `create` a new booking request ONLY with `status == 'pending'`, strict key allowlisting (`hasAll`/`hasOnly`), strict regex/size/type validation, and `createdAt == request.time`.
  - `get`, `list`, `update`, and `delete` on `/bookings/{bookingId}` are strictly restricted to the verified admin (`pg0009632@gmail.com` with `email_verified == true`). No visitor can ever read another customer's phone number or venue address.
  - Admin updates can only modify `status` (`affectedKeys().hasOnly(['status'])`), keeping `customerName`, `phone`, `eventType`, `eventDate`, `guestCount`, `venue`, `notes`, and `createdAt` immutable.
- **Public Reviews (`/reviews/{reviewId}`)**:
  - Public `get` (valid ID) and bounded `list` (`request.query.limit != null && request.query.limit <= 50`).
  - No PII stored in reviews (`hasOnly(['authorId', 'authorName', 'rating', 'comment', 'createdAt'])`).
  - `create` requires verified Auth user (`email_verified == true`), `authorId == request.auth.uid`, integer `rating` 1..5, `comment` 10..500 chars, `createdAt == request.time`.
  - `update` is denied (`false`); `delete` allowed only for the original verified author or verified admin.

## 2. Adversarial ("Dirty Dozen") Payloads

1. Public visitor attempting `list` or `get` on `/bookings` -> DENIED
2. Booking created with `status: "confirmed"` instead of `"pending"` -> DENIED
3. Booking created with ghost field `"discount": 50` -> DENIED
4. Booking with invalid phone `"abc!!"` or length > 15 -> DENIED
5. Booking with invalid `eventDate` `"tomorrow"` -> DENIED
6. Booking with `guestCount` out of range (`99999` or `-5`) or float -> DENIED
7. Booking with forged `createdAt` timestamp `!= request.time` -> DENIED
8. Non-admin or unverified-email admin attempting to update booking status -> DENIED
9. Review create with unverified email or mismatched `authorId` -> DENIED
10. Review create injecting `"email"` or `"phone"` PII field -> DENIED
11. Review with rating `0`, `6`, or `4.5`, or oversized comment (>500 chars) -> DENIED
12. Poisoned document ID (`>128` chars or special symbols) on any path -> DENIED
