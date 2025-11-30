# Scholar's Nest - PG Accommodation Platform

## Overview
Scholar's Nest is a comprehensive PG (Paying Guest) accommodation platform built with Next.js 15, designed to connect students and professionals with quality accommodation options near Delhi University South Campus. The application features multi-role authentication, property management, booking systems, and interactive maps.

## Project Information
- **Framework**: Next.js 15.5.4 (App Router with Turbopack)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4
- **Database**: MongoDB (using Mongoose)
- **Authentication**: NextAuth.js with Google OAuth
- **Image Upload**: Cloudinary
- **Maps**: Leaflet with react-leaflet

## Recent Changes (November 27, 2024)
- **Added Forgot Password Feature**: Complete password reset flow with email verification
  - `/forgot-password`: Request password reset with CAPTCHA protection
  - `/reset-password`: Secure token-based password reset page
  - Email notifications via Resend integration
  - Security: No account enumeration (same response for all emails)
- Fixed MongoDB version conflict (v7 → v6) for @auth/mongodb-adapter compatibility
- Configured MongoDB, Cloudinary, and Resend integrations
- Pushed code to GitHub repository

## Previous Changes (November 25, 2024)
- Configured for Replit environment
- Set up Next.js to run on port 5000 with 0.0.0.0 host binding
- Added `allowedDevOrigins` configuration for Replit proxy support
- Configured cache control headers to prevent stale content
- Set up development workflow for automatic server restart
- Configured deployment settings for production (autoscale)
- **Updated User Terminology**: Changed from "Buyer/Owner" and "Agent/Builder" to "Student" and "Landlord"
- **Implemented Role-Based Redirects**: Students → /user/properties, Landlords → /properties/upload
- **Added Signup Flow**: After registration, users redirect to login with pre-selected user type
- **Strict Backend Validation**: API routes now enforce only 'student' and 'landlord' user types
- **Backwards Compatibility**: Legacy user types (buyer/agent/builder) mapped to new values

## Project Architecture

### Frontend Structure
- **App Router**: Uses Next.js 15 App Router pattern
- **Components**: Located in `app/components/`
  - `layout/`: Header, Footer, Hero components
  - Form components: ImageUploader, MapPicker, RoomTypeManager
  - SessionProvider for authentication state
- **Pages**: 
  - `/`: Home page with property listings
  - `/login`: User login page
  - `/signup`: User registration page
  - `/forgot-password`: Password reset request page
  - `/reset-password`: Password reset with token
  - `/properties/upload`: Property upload form
  - `/user/properties`: User's property management dashboard

### Backend Structure
- **API Routes**: Located in `app/api/`
  - `/api/auth/[...nextauth]`: NextAuth authentication endpoints
  - `/api/auth/login`: Custom login endpoint
  - `/api/auth/signup`: User registration endpoint
  - `/api/properties`: Property CRUD operations
  - `/api/upload`: Cloudinary image upload endpoint
- **Database Models**: Located in `app/models/`
  - User, Property, Booking, Review, Message models
- **MongoDB Connection**: `app/lib/mongodb.ts` and `lib/mongodb.ts`

### Key Features
1. **Multi-role Authentication**: Students and Landlords with role-based redirects
2. **Property Management**: CRUD operations with image uploads
3. **Room Type Management**: Multiple room configurations per property
4. **Interactive Maps**: Location picker using Leaflet
5. **Booking System**: Request and manage bookings
6. **Review System**: Rate and review properties
7. **Messaging**: Direct communication between users

### User Roles & Flow
- **Students**: Sign up → Redirected to login (student pre-selected) → Login → /user/properties (browse listings)
- **Landlords**: Sign up → Redirected to login (landlord pre-selected) → Login → /properties/upload (manage properties)
- **Authentication**: Uses database-stored userType for secure role-based redirects
- **Legacy Support**: Existing users with old role names (buyer/agent/builder) automatically mapped to new system

## Environment Configuration

### Required Environment Variables
The following environment variables are configured:
- `NEXTAUTH_SECRET`: Generated secret for NextAuth.js session encryption
- `NEXTAUTH_URL`: Application URL (auto-configured for Replit)
- `MONGODB_URI`: MongoDB connection string (currently set to localhost, needs external MongoDB)
- `NODE_ENV`: Set to 'development'

### Optional Environment Variables (Not Yet Configured)
To enable all features, you'll need to add:
- `GOOGLE_CLIENT_ID`: Google OAuth client ID
- `GOOGLE_CLIENT_SECRET`: Google OAuth client secret
- `CLOUDINARY_CLOUD_NAME`: Cloudinary cloud name
- `CLOUDINARY_API_KEY`: Cloudinary API key
- `CLOUDINARY_API_SECRET`: Cloudinary API secret
- `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`: Cloudinary upload preset

## Development Setup

### Running the Application
The application is configured to run automatically via the Replit workflow:
- **Command**: `npm run dev`
- **Port**: 5000 (required for Replit webview)
- **Host**: 0.0.0.0 (allows external connections)

### Database Configuration
The app currently points to a local MongoDB instance. For full functionality, you'll need to:
1. Set up a MongoDB database (MongoDB Atlas recommended)
2. Update the `MONGODB_URI` environment variable with your connection string

### OAuth Configuration
For Google sign-in to work:
1. Create OAuth credentials at [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Add authorized redirect URI: `https://<your-replit-domain>/api/auth/callback/google`
3. Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to environment variables

### Image Upload Configuration
For real image uploads (currently in mock mode):
1. Create a Cloudinary account at [cloudinary.com](https://cloudinary.com)
2. Get your cloud name, API key, and API secret from the dashboard
3. Add the Cloudinary environment variables

## Deployment
The application is configured for deployment using Replit's autoscale deployment:
- **Build Command**: `npm run build`
- **Run Command**: `npm run start`
- **Deployment Type**: Autoscale (stateless, scales with traffic)

## Setup Status
✅ **Completed**:
- Next.js configured for Replit (port 5000, 0.0.0.0 host)
- Workflow set up and running successfully
- Basic environment variables configured (NEXTAUTH_SECRET, NEXTAUTH_URL)
- Deployment configuration set for autoscale
- Google OAuth made truly optional (no errors when credentials missing)
- Application loads and displays correctly (UI confirmed working)
- Custom authentication API routes (email/password and mobile login) ready

🔴 **CRITICAL: Requires Immediate Configuration**:
### MongoDB Database Connection
The application is currently configured to connect to `localhost:27017/scholar-nest`, which **will not work** in Replit's cloud environment. All database-dependent features (signup, login, property listings, etc.) will fail until you set up a remote database.

**To fix this:**
1. Create a free MongoDB Atlas account: https://cloud.mongodb.com
2. Create a new cluster (free tier available)
3. Get your connection string (should look like: `mongodb+srv://username:password@cluster.mongodb.net/scholar-nest`)
4. In Replit, go to the "Tools" sidebar → "Secrets" tab
5. Update the `MONGODB_URI` variable with your Atlas connection string
6. Restart the workflow (the server will automatically reconnect)

**Alternative:** If you have an existing MongoDB instance (cloud or self-hosted), use that connection string instead.

⚠️ **Optional Enhancements**:
1. **Google OAuth**: For "Sign in with Google" functionality:
   - Create OAuth credentials at [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
   - Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to Replit Secrets
   
2. **Cloudinary**: For real image uploads (currently in mock mode):
   - Create account at [cloudinary.com](https://cloudinary.com)
   - Add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` to Replit Secrets

## Known Development Warnings
These warnings appear in development mode but don't affect functionality:
- **Cross-Origin Warning**: Next.js development warning about Replit proxy. The app works correctly despite this.
- **WebSocket HMR Warning**: Hot module replacement warning in some browsers. Doesn't affect the app.

## How to Update Environment Variables in Replit
1. Click on the "Tools" sidebar icon
2. Select the "Secrets" tab
3. Find the variable you want to update (e.g., `MONGODB_URI`)
4. Click "Edit" and enter your new value
5. The workflow will automatically restart with the new values

## User Preferences
- Clean, modern UI with responsive design
- Production-ready configuration with security best practices
- Comprehensive error handling and validation

## Development Notes
- The app uses Turbopack for faster builds
- Hot reload is enabled for development
- ESLint is configured for code quality
- TypeScript provides type safety throughout the codebase
- Cache control headers are set to prevent stale content in Replit preview
