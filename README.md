# Expense Tracker

A full-stack Expense Tracker application with a Web backend/dashboard (Next.js) and a Mobile app (React Native / Expo).

## Project Structure

- `web/`: Next.js application that handles the web interface and serves as the API backend. State management via Prisma ORM.
- `mobile/`: React Native application built with Expo and Expo Router for cross-platform mobile functionality.

## Prerequisites

- Node.js (v18+)
- npm or yarn
- A tunneling tool (e.g., [Microsoft Dev Tunnels](https://learn.microsoft.com/en-us/azure/developer/dev-tunnels/get-started), [ngrok](https://ngrok.com/), or localtunnel) to run the mobile app against a locally hosted API.

## Getting Started

### 1. Web API / Backend Setup

1. Navigate to the `web` directory:
   ```bash
   cd web
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up the environment variables:
   Create a `.env` file in the root of the `web` directory and configure your Prisma database connection string:
   ```env
   DATABASE_URL="your_database_url_here"
   ```
4. Run Prisma commands to sync your DB schema:
   ```bash
   npx prisma generate
   npx prisma db push
   ```
5. Start the Next.js development server:
   ```bash
   npm run dev
   ```
   The backend will start locally on `http://localhost:3000`.

### 2. Dev Tunnel Setup (Critical for Mobile App)

For the mobile application to successfully communicate with the web API when testing on a physical device, you must expose your local `localhost:3000` via a dev tunnel.

1. Expose your local port 3000. For example, using Dev Tunnels:
   ```bash
   devtunnel host -p 3000
   ```
   *(Alternatively, run `ngrok http 3000`)*
2. Once the tunnel is active, copy the forwarded HTTPS URL (e.g., `https://your-tunnel-unique-id.devtunnels.ms`).
3. Update the API configuration in the mobile project. Open **`mobile/lib/api.ts`** and replace the existing placeholder URL (which might be the author's previous tunnel) with your new active tunnel URL:

   ```typescript
   // Inside mobile/lib/api.ts
   export const DEV_TUNNEL_URL = 'https://your-new-tunnel-url-here.devtunnels.ms';
   ```

### 3. Mobile App Setup

1. Open a new terminal instance and navigate to the `mobile` directory:
   ```bash
   cd mobile
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Expo development server:
   ```bash
   npm start
   ```
4. Run the app on your preferred platform:
   - Scan the QR code using the **Expo Go** app on your iOS/Android device.
   - Alternatively, press `a` for Android emulator or `i` for iOS simulator in the terminal.

## Features

- **Dashboard**: Overarching view of your finances with total budgets vs spent calculations.
- **Budget Tracking**: See individual budget progress categorically.
- **Transaction Flow**: Simplified forms to seamlessly add Income and Expense records. 