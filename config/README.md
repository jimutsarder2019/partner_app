# Environment Configuration

This directory contains environment configuration files for different deployment environments.

## Files Overview

### 📁 Environment Files

- **`env.local.example`** → Copy to `.env.local` for local development
- **`env.development.example`** → Copy to `.env.development` for development environment
- **`env.production.example`** → Copy to `.env.production` for production environment

### 📋 Setup Instructions

1. **Local Development:**

   ```bash
   cp config/env.local.example .env.local
   ```

2. **Development Environment:**

   ```bash
   cp config/env.development.example .env.development
   ```

3. **Production Environment:**
   ```bash
   cp config/env.production.example .env.production
   ```

## Environment Differences

### 🔧 Development (.env.development)

- Uses **dev** API Gateway endpoints
- Debug mode enabled
- Analytics disabled
- Localhost URLs
- Development S3 assets

### 🚀 Production (.env.production)

- Uses **prod** API Gateway endpoints
- Debug mode disabled
- Analytics enabled
- Production domain URLs
- Production S3 assets

### 💻 Local (.env.local)

- Uses **dev** API Gateway endpoints
- Debug mode enabled
- Hot reload enabled
- Mock data options
- Localhost URLs

## Key API Endpoints by Environment

### Development/Local

```bash
# User Management
NEXT_PUBLIC_USER_CREATE_API=https://bdzkowyhla.execute-api.us-east-2.amazonaws.com/dev/b2bpartner-emp/create

# SQL Templates
NEXT_PUBLIC_SQL_TEMPLATE_RUN_API=https://mqpd2xstgc.execute-api.us-east-2.amazonaws.com/dev/sql-templates/run

# Ride Management
NEXT_PUBLIC_CANCEL_PARTNER_RIDE_API=https://97i07x0j10.execute-api.us-east-2.amazonaws.com/dev/partner-app/ride
```

### Production

```bash
# User Management (Note: May need production endpoint)
NEXT_PUBLIC_USER_CREATE_API=https://bdzkowyhla.execute-api.us-east-2.amazonaws.com/dev/b2bpartner-emp/create

# SQL Templates
NEXT_PUBLIC_SQL_TEMPLATE_RUN_API=https://mfmyyv2bjh.execute-api.us-east-2.amazonaws.com/prod/sql-templates/run

# Ride Management
NEXT_PUBLIC_CANCEL_PARTNER_RIDE_API=https://i5fklxqzml.execute-api.us-east-2.amazonaws.com/prod/partner-app/ride
```

## Usage in Code

### React Components

```typescript
const apiUrl = process.env.NEXT_PUBLIC_USER_CREATE_API;
```

### Server-side Code

```typescript
const apiUrl = process.env.USER_CREATE_API; // Without NEXT_PUBLIC prefix
```

## Important Notes

⚠️ **Security**: Never commit actual `.env` files to version control. Only commit the `.example` files.

🔧 **Customization**: Update the production URLs in `.env.production` with your actual production domains.

🚀 **Deployment**: Ensure your deployment platform (Vercel, Netlify, etc.) has the correct environment variables set.

## Next Steps

1. Copy the appropriate example file to create your environment configuration
2. Update any environment-specific values (domains, API keys, etc.)
3. Update your code to use `process.env.NEXT_PUBLIC_*` variables instead of hardcoded URLs
4. Test the configuration in each environment

## File Priority (Next.js)

Next.js loads environment variables in this order:

1. `.env.local` (always loaded, except in test environment)
2. `.env.development` / `.env.production` (based on NODE_ENV)
3. `.env`
