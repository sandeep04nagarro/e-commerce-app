# Registration Page Design

## Overview

Add a dedicated `/register` page to allow new users to create an account. The backend `/register` endpoint and `useAuthStore.register()` already exist. This spec covers the frontend page and the auto-login flow.

## Architecture

### New File: `app/register/page.tsx`

A client component mirroring the login page structure:

- Centered card layout matching `app/login/page.tsx`
- `Suspense` wrapper with loading fallback
- Form with 4 fields: Name, Email, Password, Confirm Password
- Client-side validation before submission

### Flow

1. User fills in Name, Email, Password, Confirm Password
2. On submit: validate fields match and meet minimum requirements
3. Call `useAuthStore.register(email, name, password)`
4. If registration succeeds, call `useAuthStore.login(email, password)` to auto-login
5. On successful login, redirect to `/` (home page)
6. Show success/error toasts via `useToastStore`

### Validation Rules

| Field | Rule |
|-------|------|
| Name | Required, non-empty |
| Email | Required, valid format (HTML5 `type="email"`) |
| Password | Required, minimum 4 characters |
| Confirm Password | Required, must match Password |

### Error Handling

- **Password mismatch**: inline error "Passwords do not match"
- **User already exists**: error from backend (400) → "An account with this email already exists"
- **Network error**: generic "Registration failed. Please try again."

### UI Components Used (existing)

- `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`
- `Input`
- `Button`
- `useToastStore` for notifications

### Redirect Behavior

- If user is already authenticated when visiting `/register`, redirect to `/`
- After successful registration + login, redirect to `/`

## No Backend Changes Needed

The following already exist and are functional:

- `POST /register` endpoint in `backend/main.py`
- `UserCreate` schema in `backend/schemas.py`
- `db_service.create_user()` in `backend/services/db_service.py`
- `useAuthStore.register()` in `lib/store/useAuthStore.ts`

## Files to Create

- `app/register/page.tsx` — registration page component

## Files to Modify

None. The existing `useAuthStore` already has `register()` and `login()` methods that can be called sequentially from the page component.
