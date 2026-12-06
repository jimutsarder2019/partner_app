# Permission System Usage Guide

This document explains how to use the role-based permission system in the Partner App.

## Overview

The permission system is based on **bitwise flags** that are returned from the SQL template API. Each permission is represented by a specific bit value, and the `role_value` returned from the API is a bitmask containing all granted permissions.

### API Response Format

```json
{
  "role_value": 65535,
  "is_default_admin": 1
}
```

- `role_value`: Bitmask containing all granted permissions
- `is_default_admin`: 1 if user is admin, 0 otherwise

## Permission Bits

The following permission bits are defined in `lib/permissions.ts`:

| Permission           | Bit Value | Description                       | Notes                     |
| -------------------- | --------- | --------------------------------- | ------------------------- |
| CREDIT_ACCESS        | 1         | Access to credit/balance features |                           |
| AGENT_FILTER         | 2         | Can use agent filter              |                           |
| AGENTS_LIST          | 4         | View and manage agents/users      |                           |
| SETTINGS             | 8         | Access to settings menu           | **Not used** (admin only) |
| REPORTS              | 32        | Access to reports                 |                           |
| SUB_AGENCY           | 64        | Access to sub-agency management   |                           |
| COMMISSION_STRUCTURE | 128       | Access to commission settings     |                           |
| PAYMENTS             | 512       | Access to payment management      |                           |
| ADMIN_ACCESS         | 4096      | Full admin access                 |                           |

**Note:** Accounts and Settings menus are **admin-only** and do not require bit checking. They only appear when `is_default_admin: 1`.

## Using Permissions in Components

### 1. Import the hook

```typescript
import { usePermissions } from "@/hooks/use-permissions";
```

### 2. Use in your component

```typescript
export const MyComponent = () => {
  const permissions = usePermissions();

  // Quick access to common permissions
  if (permissions.isAdmin) {
    // User is admin
  }

  if (permissions.canAccessSettings) {
    // User can access settings
  }

  // Check specific permission bits
  if (permissions.checkPermission(permissions.PERMISSIONS.AGENTS_LIST)) {
    // User has agents list permission
  }

  // Check multiple permissions (all required)
  if (
    permissions.checkAllPermissions([
      permissions.PERMISSIONS.CREDIT_ACCESS,
      permissions.PERMISSIONS.REPORTS,
    ])
  ) {
    // User has both credit access and reports permission
  }

  // Check if user has any of the given permissions
  if (
    permissions.checkAnyPermission([
      permissions.PERMISSIONS.SETTINGS,
      permissions.PERMISSIONS.ADMIN_ACCESS,
    ])
  ) {
    // User has either settings or admin permission
  }

  return (
    <div>{permissions.canAccessReports && <button>View Reports</button>}</div>
  );
};
```

## Available Permission Properties

The `usePermissions()` hook returns an object with the following properties:

### Pre-computed Permission Checks

- `isAdmin` - User is an administrator
- `canAccessAgents` - Can view/manage agents (bit 4)
- `canAccessSettings` - Can access settings (bit 8)
- `canAccessReports` - Can access reports (bit 32)
- `canAccessSubAgency` - Can access sub-agency features (bit 64)
- `canAccessCommission` - Can access commission settings (bit 128)
- `canAccessPayments` - Can access payment features (bit 512)
- `canAccessCredit` - Can access credit/balance features (bit 1)
- `canUseAgentFilter` - Can use agent filter (bit 2)
- `showCapAndBalance` - Should show cap and balance section
- `showCreditOnly` - Has credit access but not reports
- `showReportsOnly` - Has reports access but not credit

### Helper Functions

- `checkPermission(bit)` - Check if a specific permission is granted
- `checkAllPermissions(bits[])` - Check if all permissions are granted
- `checkAnyPermission(bits[])` - Check if any permission is granted

### Raw Data

- `rawPermissions` - The raw API response (`{role_value, is_default_admin}`)
- `permissions` - The full permission status object

## Conditional Rendering Examples

### Hide/Show Elements

```typescript
const MyComponent = () => {
  const { canAccessSettings, canAccessReports } = usePermissions();

  return (
    <div>
      {canAccessSettings && <SettingsLink />}
      {canAccessReports && <ReportsLink />}
    </div>
  );
};
```

### Protect Routes

```typescript
const ProtectedPage = () => {
  const { canAccessSettings } = usePermissions();
  const router = useRouter();

  useEffect(() => {
    if (!canAccessSettings) {
      router.push("/dashboard");
    }
  }, [canAccessSettings, router]);

  return <SettingsContent />;
};
```

### Conditional Menu Items

See `components/molecules/Sidebar.tsx` for a complete example of filtering menu items based on permissions.

## How It Works Internally

1. **On app load/reload**, the `AuthContext` fetches permissions from the SQL template API
2. The response is parsed using `getPermissionStatus()` from `lib/permissions.ts`
3. Permissions are stored in the auth context and persisted to localStorage
4. Components can access permissions via the `usePermissions()` hook
5. Menu items and UI elements are conditionally rendered based on permissions

## Admin Users

Users with `is_default_admin: 1` or the `ADMIN_ACCESS` permission bit (4096) have access to all features regardless of other permission bits.

### Admin-Only Features

The following features are **only accessible to admin users** (`is_default_admin: 1`) without any bit checking:

- **Accounts** - Complete access to account management
- **Settings** - Complete access to settings and configuration

These menu items will only appear in the sidebar if the user has `is_default_admin: 1`.

## Persistence

Permissions are stored in localStorage as:

- `user_permissions` - Raw permission data
- `is_admin` - Quick admin status check

This allows immediate access to permissions on page reload while fresh data is being fetched from the API.

## Example: Current User Permissions

For a user with `role_value: 65535`, all bits are set (binary: 1111111111111111), meaning they have all permissions.

To check in the console:

```javascript
// In browser console
console.log(JSON.parse(localStorage.getItem("user_permissions")));
```

## Extending the System

To add new permissions:

1. Add the new bit value to `PERMISSION_BITS` in `lib/permissions.ts`
2. Add a computed property to `getPermissionStatus()` if needed
3. Add the property to the `PermissionStatus` interface in `contexts/AuthContext.tsx`
4. Use the new permission in components via `usePermissions()`
