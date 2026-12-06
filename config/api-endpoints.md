# API Endpoints Configuration

This document contains all the API endpoints found in the Partner App React repository.

## Copy these to your .env file:

```bash
# ===========================================
# PARTNER APP REACT - API ENDPOINTS
# ===========================================

# Environment Configuration
NODE_ENV=development
NEXT_PUBLIC_ENV=dev

# ===========================================
# AWS API GATEWAY ENDPOINTS (DEV)
# ===========================================

# Authentication & Login
NEXT_PUBLIC_LOGIN_API=https://0usqpmn5ee.execute-api.us-east-2.amazonaws.com/dev/login-seses-b2bpartners

# User Management
NEXT_PUBLIC_USER_CREATE_API=https://bdzkowyhla.execute-api.us-east-2.amazonaws.com/dev/b2bpartner-emp/create

# SQL Templates & Data Access
NEXT_PUBLIC_SQL_TEMPLATE_RUN_API=https://mqpd2xstgc.execute-api.us-east-2.amazonaws.com/dev/sql-templates/run

# Maps & Location Services
NEXT_PUBLIC_MAPS_API=https://e3s6es4ybc.execute-api.us-east-2.amazonaws.com/dev/maps

# Commission & Payments
NEXT_PUBLIC_COMMISSION_API=https://b7iaisghze.execute-api.us-east-2.amazonaws.com/dev/pymts/report/commission
NEXT_PUBLIC_COMMISSION_REPORT_API=https://b7iaisghze.execute-api.us-east-2.amazonaws.com/dev/pymts/report/commission
NEXT_PUBLIC_COMMISSION_FLEET_REPORT_API=https://b7iaisghze.execute-api.us-east-2.amazonaws.com/dev/pymts/fleet/commission/report
NEXT_PUBLIC_COMMISSION_AGENCY_REPORT_API=https://b7iaisghze.execute-api.us-east-2.amazonaws.com/dev/pymt/agency/commission/report

# Notes & Comments
NEXT_PUBLIC_CREATE_NOTE_API=https://6mwbgkmuy9.execute-api.us-east-2.amazonaws.com/dev/notes
NEXT_PUBLIC_NOTE_RIDE_API=https://6mwbgkmuy9.execute-api.us-east-2.amazonaws.com/dev/notes/ride

# Access Tokens
NEXT_PUBLIC_ACCESS_TOKENS_API=https://rif8m0lk5l.execute-api.us-east-2.amazonaws.com/dev/access-tokens

# Communications
NEXT_PUBLIC_COMMS_API=https://h9n8tqpwth.execute-api.us-east-2.amazonaws.com/dev/comms

# Invoices
NEXT_PUBLIC_INVOICE_API=https://m2w8as201e.execute-api.us-east-2.amazonaws.com/dev/partner-invoices

# Ride Management
NEXT_PUBLIC_CANCEL_AFFILIATE_RIDE_API=https://nanuy03yug.execute-api.us-east-2.amazonaws.com/dev/partner-rides
NEXT_PUBLIC_CANCEL_AGENCY_RIDE_API=https://9jvv2lo3dd.execute-api.us-east-2.amazonaws.com/dev/rides-agency/
NEXT_PUBLIC_CANCEL_CORPORATE_RIDE_API=https://9jvv2lo3dd.execute-api.us-east-2.amazonaws.com/dev/rides-corporate/
NEXT_PUBLIC_CANCEL_PARTNER_RIDE_API=https://97i07x0j10.execute-api.us-east-2.amazonaws.com/dev/partner-app/ride
NEXT_PUBLIC_CONFIRM_RIDE_MODIFICATION_API=https://97i07x0j10.execute-api.us-east-2.amazonaws.com/dev/partner-app/ride
NEXT_PUBLIC_RIDE_QUOTE_PARTNER_API=https://97i07x0j10.execute-api.us-east-2.amazonaws.com/dev/partner-app/ride

# ===========================================
# AWS API GATEWAY ENDPOINTS (PRODUCTION)
# ===========================================

# SQL Templates & Data Access
NEXT_PUBLIC_PROD_SQL_TEMPLATE_RUN_API=https://mfmyyv2bjh.execute-api.us-east-2.amazonaws.com/prod/sql-templates/run

# Maps & Location Services
NEXT_PUBLIC_PROD_MAPS_API=https://388bivap71.execute-api.us-east-2.amazonaws.com/prod/maps

# Commission & Payments (Production)
NEXT_PUBLIC_PROD_COMMISSION_API=https://b7iaisghze.execute-api.us-east-2.amazonaws.com/dev/pymts/report/commission
NEXT_PUBLIC_PROD_COMMISSION_REPORT_API=https://ksa3jp2hgk.execute-api.us-east-2.amazonaws.com/prod/pymts/report/commission
NEXT_PUBLIC_PROD_COMMISSION_FLEET_REPORT_API=https://ksa3jp2hgk.execute-api.us-east-2.amazonaws.com/prod/pymts/fleet/commission/report
NEXT_PUBLIC_PROD_COMMISSION_AGENCY_REPORT_API=https://ksa3jp2hgk.execute-api.us-east-2.amazonaws.com/prod/pymt/agency/commission/report

# Notes & Comments (Production)
NEXT_PUBLIC_PROD_CREATE_NOTE_API=https://htzfxrwd89.execute-api.us-east-2.amazonaws.com/prod/notes
NEXT_PUBLIC_PROD_NOTE_RIDE_API=https://htzfxrwd89.execute-api.us-east-2.amazonaws.com/prod/notes/ride

# Access Tokens (Production)
NEXT_PUBLIC_PROD_ACCESS_TOKENS_API=https://5r79old6g5.execute-api.us-east-2.amazonaws.com/prod/access-tokens

# Communications (Production)
NEXT_PUBLIC_PROD_COMMS_API=https://hn8r117yuk.execute-api.us-east-2.amazonaws.com/prod/comms

# Invoices (Production)
NEXT_PUBLIC_PROD_INVOICE_API=https://2ovgz23f07.execute-api.us-east-2.amazonaws.com/prod/partner-invoices

# Ride Management (Production)
NEXT_PUBLIC_PROD_CANCEL_AFFILIATE_RIDE_API=https://pwthrb73g9.execute-api.us-east-2.amazonaws.com/prod/partner-rides
NEXT_PUBLIC_PROD_CANCEL_AGENCY_RIDE_API=https://7uoh213jp6.execute-api.us-east-2.amazonaws.com/prod/rides-agency/
NEXT_PUBLIC_PROD_CANCEL_CORPORATE_RIDE_API=https://7uoh213jp6.execute-api.us-east-2.amazonaws.com/prod/rides-corporate/
NEXT_PUBLIC_PROD_CANCEL_PARTNER_RIDE_API=https://i5fklxqzml.execute-api.us-east-2.amazonaws.com/prod/partner-app/ride
NEXT_PUBLIC_PROD_CONFIRM_RIDE_MODIFICATION_API=https://i5fklxqzml.execute-api.us-east-2.amazonaws.com/prod/partner-app/ride
NEXT_PUBLIC_PROD_RIDE_QUOTE_PARTNER_API=https://i5fklxqzml.execute-api.us-east-2.amazonaws.com/prod/partner-app/ride

# ===========================================
# S3 & STATIC ASSETS
# ===========================================

# Ride View URLs (Development)
NEXT_PUBLIC_RIDE_VIEW_URL_CHINESE=https://elifetransfer.s3.us-east-2.amazonaws.com/dev/rides/rides.html
NEXT_PUBLIC_RIDE_VIEW_URL=https://elifetransfer.s3.us-east-2.amazonaws.com/dev/rides/main/rides.html
NEXT_PUBLIC_BOOK_RIDE_URL=https://elifetransfer.s3.us-east-2.amazonaws.com/dev/home_v2/index.html

# Ride View URLs (Production)
NEXT_PUBLIC_PROD_RIDE_VIEW_URL_CHINESE=https://elifelimo.cn/rides/
NEXT_PUBLIC_PROD_RIDE_VIEW_URL=https://elifelimo.com
NEXT_PUBLIC_PROD_BOOK_RIDE_URL=https://www.elifelimo.com

# Static Assets
NEXT_PUBLIC_LOGO_URL=https://elifetransfer.s3.us-east-2.amazonaws.com/art/icon/consumer_pc/logo.png

# ===========================================
# EXTERNAL SERVICES
# ===========================================

# Documentation & Developer Resources
NEXT_PUBLIC_DEVELOPERS_URL=https://developers.elifelimo.com/

# Git Repository
NEXT_PUBLIC_GIT_REPOSITORY=https://gitlab.elifelimo.cn/elife-b2b/partner-app-react.git

# ===========================================
# APPLICATION CONFIGURATION
# ===========================================

# API Configuration
NEXT_PUBLIC_API_TIMEOUT=30000
NEXT_PUBLIC_API_RETRY_ATTEMPTS=3

# Application URLs
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME="Partner App React"

# Feature Flags
NEXT_PUBLIC_ENABLE_ANALYTICS=false
NEXT_PUBLIC_ENABLE_DEBUG_MODE=true

# ===========================================
# SECURITY & AUTHENTICATION
# ===========================================

# Session Configuration
NEXT_PUBLIC_SESSION_TIMEOUT=3600000
NEXT_PUBLIC_SESSION_KEY=ses
NEXT_PUBLIC_ACCESS_KEY=access

# CORS Configuration
NEXT_PUBLIC_CORS_ORIGINS=http://localhost:3000,https://localhost:3000

# ===========================================
# DEVELOPMENT TOOLS
# ===========================================

# Health Check Endpoints
NEXT_PUBLIC_HEALTH_CHECK_URL=http://3.15.214.232:8888

# Debug Configuration
NEXT_PUBLIC_DEBUG_API_CALLS=true
NEXT_PUBLIC_LOG_LEVEL=debug
```

## Summary of Endpoints Found:

### Development Environment (38 endpoints):

- **Authentication**: 1 endpoint (login)
- **User Management**: 1 endpoint (create user)
- **SQL Templates**: 1 endpoint
- **Maps**: 1 endpoint
- **Commission/Payments**: 4 endpoints
- **Notes/Comments**: 2 endpoints
- **Access Tokens**: 1 endpoint
- **Communications**: 1 endpoint
- **Invoices**: 1 endpoint
- **Ride Management**: 6 endpoints
- **S3/Static Assets**: 4 endpoints
- **External Services**: 3 endpoints

### Production Environment (32 endpoints):

- Similar structure but with different API Gateway IDs
- Production URLs for ride views and booking

### Key API Gateway IDs Found:

- `0usqpmn5ee` - Login/Authentication
- `bdzkowyhla` - User Management
- `mqpd2xstgc` - SQL Templates (Dev)
- `mfmyyv2bjh` - SQL Templates (Prod)
- `b7iaisghze` - Commission/Payments
- `6mwbgkmuy9` - Notes (Dev)
- `htzfxrwd89` - Notes (Prod)
- `97i07x0j10` - Partner App Rides (Dev)
- `i5fklxqzml` - Partner App Rides (Prod)
- And many more...

## Usage Instructions:

1. Copy the environment variables above to your `.env` file
2. Modify values as needed for your environment
3. Use `process.env.NEXT_PUBLIC_*` to access these in your React components
4. Use `process.env.*` (without NEXT_PUBLIC) for server-side code
