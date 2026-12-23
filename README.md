# CodeBugFix - Mentor booking for stuck developers

## Problem
Beginners get answers to bugs but rarely learn which mistakes they repeat.
Students book a mentor session and receive a "prescription": mistake, cause, fix and practice task.

## Roles
- Student: book, pay, edit or cancel bookings, see prescriptions and mistake chart
- Mentor: manage services, approve or decline sessions, write prescriptions
- Admin: view users, change roles, block users, see all payments

## Features
Email and Google login, JWT, role based APIs, search, filter, sort, pagination,
SSLCommerz sandbox payment with server validation, light and dark mode.

## Tech stack
Next.js, Tailwind CSS, Express, MongoDB (Mongoose), Zod, SSLCommerz

## Live links
- Client: https://codebugfixmaster-client-three.vercel.app
- Server: https://codebugfixmaster-server.onrender.com/api/health
- Client repo: https://github.com/MD-SABBIR-DEV/codebugfixmaster-client
- Server repo: https://github.com/MD-SABBIR-DEV/codebugfixmaster-server

## Test logins
| Role | Email | Password |
|---|---|---|
| Admin | admin@test.com | admin1234 |
| Mentor | mentor@test.com | test1234 |
| Student | rahim@test.com | test1234 |

## Where the token is stored
The JWT is in an httpOnly cookie, so page scripts cannot read it.
Next.js rewrites /api to the Express server, so the browser sees one origin.

## Design decision
Double booking is blocked by a unique partial index on mentor, date and slot.
A "check then save" approach can fail when two requests arrive together.

## Known limitations
No automatic refund for declined sessions, and no SSLCommerz IPN listener.

The server may take about a minute to wake up (free hosting).
