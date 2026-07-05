# GO Business Referral Dashboard

A React + Vite dashboard for managing and viewing business referrals.

## Features
- User login flow
- Protected routes
- Referral dashboard with referral cards
- Referral detail view
- Responsive UI

## Tech Stack
- React
- Vite
- React Router DOM
- CSS

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Run the development server
```bash
npm run dev
```

Then open the local URL shown in the terminal, usually:
```text
http://localhost:5173
```

## Build for Production
```bash
npm run build
```

## Project Structure
```text
go-business/
  src/
    components/
      Login/
      ReferralDashboard/
      ReferralDetail/
      ProtectedRoute/
      NotFound/
```

## Notes
- The app uses client-side routing and protected pages.
- Update the authentication logic and referral data as needed for your use case.
