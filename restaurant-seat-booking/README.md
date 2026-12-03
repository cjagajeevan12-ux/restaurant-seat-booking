# Juniper & Stone — Seat reservations

A responsive restaurant reservation prototype. Guests choose a date, time, section, and seat count, then submit their contact details. The restaurant owner can inspect reservations and set each section's per-seat price.

## Run it

Open `index.html` in a browser, or serve this folder with VS Code's Live Server extension. No packages or build step are required.

## Demo owner login

- Email: `owner@juniperstone.com`
- Password: `juniper123`

## Current prototype behavior

- Four sections: The Garden, The Dining Room, By the Hearth, and The Terrace.
- Each section holds up to 20 seats for each date and time (80 seats total per sitting).
- Default demonstration prices are ₹18, ₹24, ₹28, and ₹22 per seat. Owner can change them in the dashboard.
- Booking and price data persist in the current browser with `localStorage`.
- The booking submission is a reservation request; it does not collect payment or contact the restaurant.

## Before real public launch

Connect a shared database and server-side booking endpoint, use secure owner authentication, and decide how to confirm bookings and collect payments. Browser-only storage and the demo login are for presentation only and are not secure or shared across devices. Replace the sample restaurant details and photos with the restaurant's real information.
