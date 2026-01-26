# EmpowHer Platform

## Overview
This README explains how the centralized authentication system works and how to launch features from the platform.

## Authentication
- **Login Endpoint**: `POST /auth/login`
  - Fields: `email`, `role`
  - No password required for demo.
  - Returns a JWT token on successful login.

- **Get User Info**: `GET /auth/me`
  - Use the token in the `Authorization` header.

## Launching Features
- After logging in, users will see a dashboard with feature cards.
- Clicking a card opens the corresponding feature in a new tab with query parameters:
  - `userId`
  - `role`
  - `token`

## JWT Handling
- The JWT is stored in `localStorage` as `empowher_token`.
- On refresh, the session is restored using `/auth/me`.
- Logout clears the token and returns to the login page.
