# EmpowHer Platform Frontend

## Overview
This folder contains the frontend for the EmpowHer platform, which includes a centralized authentication system and a unified dashboard for accessing various features.

## Getting Started
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm start
   ```

## Features
- **Login Page**: Users can log in using their email and role.
- **Dashboard**: After logging in, users will see a dashboard with feature cards.
- **Feature Navigation**: Clicking on a feature card opens the corresponding feature in a new tab.

## Authentication
- The platform uses JWT for authentication. The token is stored in `localStorage` as `empowher_token`.
- On refresh, the session is restored using the `/auth/me` endpoint.
