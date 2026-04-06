# Beyond Isla Web - Registration & Onboarding Flow Analysis

## Executive Summary

The Beyond Isla web application implements a sophisticated dual-role registration and onboarding system that cleanly separates **Traveller** and **Merchant** signup flows. Role-specific data is collected during dedicated onboarding screens rather than signup forms, enabling a lightweight initial registration process.

### Key Architectural Patterns

✅ **Deferred Role-Specific Complexity** — Both roles collect identical signup data; business details collected during onboarding  
✅ **Centralized Redirect Logic** — Single `resolveRedirect()` function determines post-login destination based on flags  
✅ **Cross-Registration Support** — Users can add a second role later (traveller → merchant or vice versa)  
✅ **Intent-Based OAuth** — Google OAuth flow uses query parameter to track which role user is signing up for  
✅ **Flag-Driven State Management** — Backend returns boolean flags that drive all routing decisions  

---

## 1. REGISTRATION SCREENS

### **Screen 1a: Traveller Registration** (`/register`)

**File**: [pages/User/Register/RegisterPage.tsx](pages/User/Register/RegisterPage.tsx)

**Visual Design**:
- Background gradient: Dark blue (`from-[#0e2a47] to-[#0a192f]`)
- Badge: "👤 Traveller Account" (emerald green)
- CTA button: Emerald green
- Accent color: `#82f7e0` (teal)

**Form Component**: [features/(auth)/components/UserRegisterForm.tsx](features/(auth)/components/UserRegisterForm.tsx)

**Data Collected**:
```typescript
{
  name: string              // "John Doe"
  email: string             // Validation: must be valid email
  password: string          // Min 6 characters
  contactNumber: string     // Optional, "+94 77 123 4567"
}
```

**Actions**:
1. Form validation with Zod schema
2. Call `useRegisterUser()` hook
3. Submit to `POST /auth/register/user`
4. **Redirect**: `/login` (user must log in after signup)

**Buttons**:
- ✅ "Create traveller account" (primary emerald)
- "Sign up with Google" (secondary)
- "Register as Merchant instead" (toggle to `/register/merchant`)
- "Sign In" link (toggle to `/login`)

---

### **Screen 1b: Merchant Registration** (`/register/merchant`)

**File**: [pages/Merchant/Register/index.tsx](pages/Merchant/Register/index.tsx)

**Visual Design**:
- Background gradient: Dark purple (`from-[#1a1145] to-[#0f0a2e]`)
- Badge: "🏢 Merchant Account" (indigo)
- CTA button: Indigo
- Accent color: Indigo 300

**Form Component**: [features/(auth)/components/MerchantRegisterForm.tsx](features/(auth)/components/MerchantRegisterForm.tsx)

**Data Collected** (identical to traveller):
```typescript
{
  name: string
  email: string
  password: string
  contactNumber: string
}
```

**Key Difference**: Info note displayed:
> 📋 **Note:** Business details will be collected during merchant onboarding after you sign in.

**Actions**:
1. Form validation with Zod
2. Call `useRegisterMerchant()` hook
3. Submit to `POST /auth/register/merchant`
4. **Redirect**: `/login`

**Buttons**:
- ✅ "Create merchant account" (primary indigo)
- "Sign up with Google" (secondary)
- "Register as Traveller instead" (toggle to `/register`)
- "Sign In" link (toggle to `/login`)

---

## 2. DATA COLLECTION & API CALLS

### **Frontend Form Flow**

```
UserRegisterForm
    ↓
handleSubmit(form)
    ↓
useRegisterUser() hook
    ↓
registerUser(data: RegisterUserDto)  [auth.api.ts]
```

### **Registration API Call**

**File**: [features/(auth)/api/auth.api.ts](features/(auth)/api/auth.api.ts)

#### For Traveller:

```typescript
export const registerUser = async (data: RegisterUserDto): Promise<IUserRegisterResponse> => {
  // Step 1: Check if user already exists in Supabase (cross-registration)
  const existingId = await checkSupabaseUserExists(data.email, data.password);

  let supabaseUserId: string;
  if (existingId) {
    // User already in Supabase → just register in our DB
    supabaseUserId = existingId;
  } else {
    // New user → sign up with Supabase
    supabaseUserId = await signUpWithSupabase(data.email, data.password);
  }

  // Step 2: Remove password, add supabaseUserId
  const payload: RegisterUserApiDto = {
    name: data.name,
    email: data.email,
    contactNumber: data.contactNumber,
    supabaseUserId: supabaseUserId,  // ← Password omitted
  };

  // Step 3: Call backend
  const res = await api.post("/auth/register/user", payload);
  
  return res.data;
};
```

**Payload sent to backend**:
```json
POST /auth/register/user
{
  "name": "John Doe",
  "email": "john@example.com",
  "contactNumber": "+94 77 123 4567",
  "supabaseUserId": "12345-67890-abcdef"
}
```

#### For Merchant (identical flow):
```typescript
export const registerMerchant = async (data: RegisterMerchantDto): Promise<IMerchantRegisterResponse> => {
  // Same logic, but calls:
  const res = await api.post("/auth/register/merchant", payload);
  return res.data;
};
```

---

## 3. GOOGLE OAUTH INTEGRATION

### **Initiation**

**File**: [features/(auth)/api/auth.api.ts](features/(auth)/api/auth.api.ts)

```typescript
export const signInWithGoogle = async (intent: 'login' | 'register_user' | 'register_merchant') => {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback?intent=${intent}`
    }
  });
  if (error) throw new Error(error.message);
};
```

**Usage**:
```tsx
// From registration page
onClick={() => signInWithGoogle('register_user')}  // Traveller
onClick={() => signInWithGoogle('register_merchant')}  // Merchant

// From login page
onClick={() => signInWithGoogle('login')}
```

### **OAuth Callback Handler**

**File**: [pages/AuthCallback/index.tsx](pages/AuthCallback/index.tsx)

The callback page processes the OAuth response and implements complex logic:

```typescript
export default function AuthCallback() {
  useEffect(() => {
    const processGoogleAuth = async () => {
      try {
        // 1. Get Supabase session from URL hash
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        const token = session.access_token;
        const supabaseUser = session.user;
        const intent = searchParams.get('intent') || 'login';

        // 2. Try to log in to our backend
        try {
          const loginRes = await api.post('/auth/login', { token });
          const userData = loginRes.data;

          // 3a. User exists in DB → Check if need to add role (cross-registration)
          if (intent === 'register_merchant' && !userData.isMerchant) {
            await api.post('/auth/add-role', { role: 'merchant' }, {
              headers: { Authorization: `Bearer ${token}` }
            });
          } else if (intent === 'register_user' && !userData.isTraveller) {
            await api.post('/auth/add-role', { role: 'traveller' }, {
              headers: { Authorization: `Bearer ${token}` }
            });
          }

          // 4. Fetch updated user state
          const { data: updatedData } = await api.get('/auth/me');
          await fetchUser();  // Update global context

          // 5. Resolve redirect
          const route = resolveRedirect(updatedData);
          navigate(route, { replace: true });

        } catch (err) {
          // 3b. User NOT in DB (404) → Auto-register based on intent
          if (axios.isAxiosError(err) && err.response?.status === 404) {
            
            // Register user based on intent
            if (intent === 'register_merchant') {
              await api.post('/auth/register/merchant', {
                name: supabaseUser.user_metadata?.full_name || supabaseUser.email?.split('@')[0],
                email: supabaseUser.email,
                contactNumber: '',
                supabaseUserId: supabaseUser.id,
              });
            } else {
              // 'login' or 'register_user' → register as traveller
              await api.post('/auth/register/user', { /* same payload */ });
            }

            // Retry login
            const retryLogin = await api.post('/auth/login', { token });
            await fetchUser();
            const route = resolveRedirect(retryLogin.data);
            navigate(route, { replace: true });
          } else {
            throw err;
          }
        }

      } catch (err) {
        setError(err instanceof Error ? err.message : 'Authentication failed');
      }
    };

    processGoogleAuth();
  }, []);
}
```

**OAuth Flow Summary**:

| Intent | User Exists? | Action | Next |
|--------|---|--------|------|
| `register_user` | No | Auto-register as traveller | Login → `/onboarding/user` |
| `register_user` | Yes (already traveller) | Skip | Login → `/` |
| `register_user` | Yes (as merchant) | Add traveller role | Login → `/onboarding/user` |
| `register_merchant` | No | Auto-register as merchant | Login → `/onboarding/merchant` |
| `register_merchant` | Yes (already merchant) | Skip | Login → `/merchant-dashboard` |
| `register_merchant` | Yes (as traveller) | Add merchant role | Login → `/onboarding/merchant` |
| `login` | Yes | Skip | Login → Based on flags |
| `login` | No | Auto-register as traveller | Login → `/onboarding/user` |

---

## 4. LOGIN & POST-AUTH FLOW

### **Login Page** (`/login`)

**File**: [pages/User/Login/LoginPage.tsx](pages/User/Login/LoginPage.tsx)

**Component**: [features/(auth)/components/LoginForm.tsx](features/(auth)/components/LoginForm.tsx)

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  const res = await login(form);  // Call useLogin hook

  if (res) {
    await fetchUser();  // Refresh auth context

    // Determine redirect based on auth flags
    const redirectPath = resolveRedirect({
      user: res.user,
      isTraveller: res.isTraveller,
      isMerchant: res.isMerchant,
      isAdmin: res.isAdmin,
      hasPreferences: res.hasPreferences,
      hasMerchantProfile: res.hasMerchantProfile,
    });

    navigate(redirectPath);
  }
};
```

### **Login API Call**

```typescript
export const loginUser = async (data: LoginDto): Promise<ILoginResponse> => {
  // 1. Sign in with Supabase
  const token = await signInWithSupabase(data.email, data.password);

  // 2. Send token to backend
  const res = await api.post("/auth/login", { token });

  return res.data;
};
```

**Backend Response** includes redirect flags:

```typescript
interface ILoginResponse {
  message: string
  user: IUser
  isTraveller: boolean
  isMerchant: boolean
  isAdmin: boolean
  hasPreferences: boolean        // ← Determines if onboarding needed
  hasMerchantProfile: boolean    // ← Determines if merchant onboarding needed
}
```

---

## 5. STATE MANAGEMENT & AUTH CONTEXT

### **Auth Context** (`context/auth.context.tsx`)

**State Shape**:
```typescript
type AuthState = {
  user: IUser | null
  isTraveller: boolean
  isMerchant: boolean
  isAdmin: boolean
  hasPreferences: boolean        // Set by: POST /user-preferences
  hasMerchantProfile: boolean    // Set by: POST /merchant-profile
}
```

**Provider Methods**:

1. **`fetchUser()`** — Refreshes auth state from backend
   ```typescript
   const fetchUser = useCallback(async () => {
     const res = await api.get<IGetMeResponse>("/auth/me");
     setAuthState({
       user: res.data.user,
       isTraveller: res.data.isTraveller,
       isMerchant: res.data.isMerchant,
       isAdmin: res.data.isAdmin,
       hasPreferences: res.data.hasPreferences,
       hasMerchantProfile: res.data.hasMerchantProfile,
     });
   }, []);
   ```

2. **`logout()`** — Clears auth state
   ```typescript
   const logout = useCallback(async () => {
     await api.post("/auth/logout");
     setAuthState(defaultState);
     navigate("/login");
   }, [navigate]);
   ```

3. **`resolveRedirect(state)`** — Centralized redirect logic (see Section 6)

### **Session Management**

1. **Token Refresh** — Listens to Supabase auth events:
   ```typescript
   supabase.auth.onAuthStateChange(async (event, session) => {
     if (event === "TOKEN_REFRESHED" || event === "SIGNED_IN") {
       const token = session?.access_token;
       if (token) {
         await api.post("/auth/refresh", { token });
         await fetchUser();
       }
     }
   });
   ```

2. **Inactivity Timeout** — 15 minutes of no activity → auto-logout
   ```typescript
   const resetTimeout = () => {
     timeoutId = setTimeout(() => {
       logout();
     }, 15 * 60 * 1000);  // 15 minutes
   };
   
   // Reset on: mousemove, keydown, scroll, click
   ```

---

## 6. REDIRECT LOGIC (CENTRALIZED)

### **`resolveRedirect()` Function** 

**File**: [context/auth.context.tsx](context/auth.context.tsx#L47)

```typescript
const resolveRedirect = (state: AuthState): string => {
  const { isAdmin, isTraveller, isMerchant, hasPreferences, hasMerchantProfile } = state;

  // Case 1: Admin always goes to admin
  if (isAdmin) return "/admin";

  // Case 2: Both Traveller & Merchant
  if (isTraveller && isMerchant) {
    if (!hasPreferences) return "/onboarding/user";        // Complete traveller first
    if (!hasMerchantProfile) return "/onboarding/merchant"; // Then merchant
    return "/merchant-dashboard";  // Both done → merchant dashboard (takes precedence)
  }

  // Case 3: Traveller only
  if (isTraveller) {
    if (!hasPreferences) return "/onboarding/user";
    return "/";  // Home page
  }

  // Case 4: Merchant only
  if (isMerchant) {
    if (!hasMerchantProfile) return "/onboarding/merchant";
    return "/merchant-dashboard";
  }

  return "/";  // Fallback
};
```

### **Decision Tree**

```
Login/Signup
    ↓
Backend returns flags
    ↓
    ├─ isAdmin=true
    │   └─ → /admin
    │
    ├─ isTraveller=true + isMerchant=true
    │   ├─ hasPreferences=false → /onboarding/user
    │   ├─ hasMerchantProfile=false → /onboarding/merchant
    │   └─ both=true → /merchant-dashboard
    │
    ├─ isTraveller=true only
    │   ├─ hasPreferences=false → /onboarding/user
    │   └─ hasPreferences=true → /
    │
    ├─ isMerchant=true only
    │   ├─ hasMerchantProfile=false → /onboarding/merchant
    │   └─ hasMerchantProfile=true → /merchant-dashboard
    │
    └─ no role found → /
```

---

## 7. ONBOARDING FLOWS

### **Traveller Onboarding** (`/onboarding/user`)

**File**: [pages/User/Onboarding/UserOnboardingPage.tsx](pages/User/Onboarding/UserOnboardingPage.tsx)

**6-Step Multi-Screen Form** with progress bar:

| Step | Title | Options | Required | Type |
|------|-------|---------|----------|------|
| 1 | "What's your travel style?" | adventure, relaxation, cultural, luxury, backpacking, eco | ≥1 selected | Multi-select |
| 2 | "Set your budget range" | $50–$10,000 range | Min < Max | Dual slider |
| 3 | "Where do you dream of going?" | Maldives, Bali, Sri Lanka, Thailand, Caribbean, Hawaii, Greece, Japan | ≥1 selected | Multi-select |
| 4 | "Where would you like to stay?" | resort, villa, hotel, hostel, homestay, camping | ≥1 selected | Multi-select |
| 5 | "What activities excite you?" | snorkeling, surfing, hiking, yoga, food tours, photography, nightlife, fishing | ≥1 selected | Multi-select |
| 6 | "Trip planning" | Duration (weekend/week/two_weeks/month) + Group type (solo/couple/family/friends/group) | Both required | Dropdowns |

**Validation**: `canProceed()` checks each step before allowing next button

**API Call**:
```typescript
POST /user-preferences {
  travelStyle: string[]
  budgetMin: number
  budgetMax: number
  preferredLocations: string[]
  accommodationTypes: string[]
  activityInterests: string[]
  tripDuration: string
  travelGroupType: string
}
```

**After Submit**:
```typescript
const handleSubmit = async () => {
  await api.post('/user-preferences', {...});
  await fetchUser();  // Refreshes auth context (sets hasPreferences=true)
  navigate('/');      // Redirect to home
};
```

**UI/UX Features**:
- Progress bar shows step/6
- Animate-in fade transitions between steps
- Visual feedback on selected items (emerald highlight)
- Back button to previous step
- Disabled next button if validation fails

---

### **Merchant Onboarding** (`/onboarding/merchant`)

**File**: [pages/Merchant/Onboarding/index.tsx](pages/Merchant/Onboarding/index.tsx)

**3-Step Form**:

| Step | Title | Fields | Required |
|------|-------|--------|----------|
| 1 | "Tell us about your business" | Business Name, Business Description (textarea) | Both |
| 2 | "Contact Details" | Business Phone | ≥10 digits |
| 3 | "Business Location" | Address, City, Country | Optional |

**API Call**:
```typescript
POST /merchant-profile {
  businessName: string
  businessDescription: string
  contactNumber: string
  address?: string             // Optional
  city?: string                // Optional
  country?: string             // Optional
}
```

**After Submit**:
```typescript
const handleSubmit = async () => {
  await api.post('/merchant-profile', {...});
  await fetchUser();  // Sets hasMerchantProfile=true
  navigate('/merchant-dashboard');
};
```

**UI/UX Features**:
- Progress bar shows step/3
- Icons for each step (building, phone, location)
- Optional fields explanation
- Back button
- Final button: "Launch My Business ✓"

---

## 8. CROSS-REGISTRATION FEATURE

### **One User, Multiple Roles**

**Scenario 1: User registers as Traveller, later adds Merchant role**

```
Traveller signup → isTraveller=true, isMerchant=false
                ↓
User sees: "Register as Merchant instead" button on login page
                ↓
Click → Go to /register/merchant
                ↓
Submit (same data as traveller)
                ↓
Backend tries POST /auth/login → Finds existing user with isTraveller=true
                ↓
Checks intent=register_merchant → Calls POST /auth/add-role { role: 'merchant' }
                ↓
Backend updates: isMerchant=true (keeps isTraveller=true)
                ↓
resolveRedirect() → isTraveller=true + isMerchant=true
                  ↓
                  → Check hasPreferences? No → /onboarding/user
                  → Or if hasPreferences? Check hasMerchantProfile? No → /onboarding/merchant
```

**Scenario 2: User registers as Merchant, later adds Traveller role**

```
Similar flow, but:
- Backend checks: isMerchant=true already exists
- Adds role: traveller
- Result: isTraveller=true + isMerchant=true
```

**API**: `POST /auth/add-role { role: 'traveller' | 'merchant' }`

---

## 9. HTTP INTERCEPTORS & SECURITY

### **API Client Configuration** (`lib/api.ts`)

```typescript
export const api = axios.create({
  baseURL: import.meta.env.VITE_PUBLIC_API_BASE_URL,
  withCredentials: true,  // Allows cookies
  headers: {
    "Content-Type": "application/json",
  },
});
```

### **Request Interceptor** — CSRF Protection

```typescript
api.interceptors.request.use((config) => {
  // Extract CSRF token from cookie
  const csrfToken = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith("csrf_token="));
  
  if (csrfToken) {
    config.headers["X-CSRF-Token"] = csrfToken.split("=")[1];
  }
  
  return config;
});
```

### **Response Interceptor** — Silent Session Refresh

```typescript
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;

    // On 401 → attempt silent refresh
    if (status === 401) {
      try {
        const { data, error: refreshError } = await supabase.auth.refreshSession();
        
        if (!refreshError && data.session?.access_token) {
          // Call backend refresh
          await api.post("/auth/refresh", { token: data.session.access_token });
          
          // Retry original request
          error.config._retry = true;
          return api(error.config);
        }
      } catch {
        // Refresh failed → user will be logged to login
      }
    }

    return Promise.reject(error);
  }
);
```

---

## 10. SCREEN HIERARCHY & ROUTES

### **Protected Routes** (require auth + specific role)

```
/ (Home)
  └─ Traveller role required
  └─ Only shows if hasPreferences=true
  └─ Displays traveller feed

/profile
  └─ Traveller route

/community, /my-deals, /bookings
  └─ Traveller routes

/merchant-dashboard
  └─ Merchant role required
  └─ Shows only if hasMerchantProfile=true
  └─ Full merchant dashboard with sidebar

/admin
  └─ Admin role required
```

### **Unprotected Routes**

```
/register              → UserRegisterPage (traveller signup)
/register/merchant     → MerchantRegisterPage (merchant signup)
/login                 → LoginPage (email/password + Google)
```

### **Internal Routes**

```
/auth/callback         → AuthCallback (OAuth handler - internal)
/onboarding/user       → UserOnboardingPage (traveller preferences)
/onboarding/merchant   → MerchantOnboardingPage (merchant profile)
```

---

## 11. DATA TYPES & SCHEMAS

### **User Object** (Safe version)

```typescript
interface IUser {
  id: string
  name: string
  email: string
  contactNumber?: string | null
  isTraveller: boolean
  isMerchant: boolean
  isAdmin: boolean
  status: UserStatus
  createdAt: string
}
```

### **Registration DTOs** (Zod schemas)

```typescript
// Traveller signup
interface RegisterUserDto {
  name: string
  email: string
  password: string
  contactNumber?: string
}

// Merchant signup (identical)
interface RegisterMerchantDto {
  name: string
  email: string
  password: string
  contactNumber?: string
}

// What gets sent to backend (password removed)
interface RegisterUserApiDto {
  name: string
  email: string
  contactNumber?: string
  supabaseUserId: string
}
```

### **User Preferences** (Traveller onboarding)

```typescript
interface UserPreferences {
  travelStyle: string[]          // "adventure", "relaxation", etc.
  budgetMin: number
  budgetMax: number
  preferredLocations: string[]
  accommodationTypes: string[]
  activityInterests: string[]
  tripDuration: string           // "weekend", "week", etc.
  travelGroupType: string        // "solo", "couple", etc.
}
```

### **Merchant Profile** (Merchant onboarding)

```typescript
interface IMerchantProfile {
  id: string
  userId: string
  businessName: string
  businessDescription: string
  contactNumber: string
  logoUrl?: string | null
  address?: string | null
  city?: string | null
  country?: string | null
  createdAt: string
}
```

---

## 12. KEY FILES & LOCATIONS

**File Organization**:
```
beyond-isla-web/
├── src/
│   ├── pages/
│   │   ├── User/
│   │   │   ├── Register/
│   │   │   │   └── RegisterPage.tsx ──────────── Traveller signup page
│   │   │   ├── Onboarding/
│   │   │   │   └── UserOnboardingPage.tsx ────── Traveller onboarding
│   │   │   └── Login/ (inherited file)
│   │   │       └── LoginPage.tsx ──────────────── Login page
│   │   ├── Merchant/
│   │   │   ├── Register/
│   │   │   │   └── index.tsx ───────────────── Merchant signup page
│   │   │   └── Onboarding/
│   │   │       └── index.tsx ───────────────── Merchant onboarding
│   │   └── AuthCallback/
│   │       └── index.tsx ─────────────────────── OAuth handler
│   │
│   ├── features/(auth)/
│   │   ├── api/
│   │   │   └── auth.api.ts ───────────────── Registration & login functions
│   │   ├── components/
│   │   │   ├── UserRegisterForm.tsx ──── Traveller form
│   │   │   ├── MerchantRegisterForm.tsx ─ Merchant form
│   │   │   └── LoginForm.tsx ──────────── Login form
│   │   ├── hooks/
│   │   │   └── auth.hooks.ts ───────────── useRegisterUser, useLogin, etc.
│   │   ├── dtos/
│   │   │   └── auth.dto.ts ────────────── Zod schemas & types
│   │   └── types/
│   │       └── auth.types.ts ───────────── TypeScript interfaces
│   │
│   ├── context/
│   │   ├── auth.context.tsx ───────────────── Auth state & resolveRedirect
│   │   └── useAuth.ts ──────────────────────── Hook to use auth context
│   │
│   ├── lib/
│   │   ├── api.ts ────────────────────────────── Axios client + interceptors
│   │   └── supabase.ts ───────────────────────── Supabase client
│   │
│   └── App.tsx ─────────────────────────────── Route definitions
```

---

## 13. DESIGN DECISIONS & RATIONALE

### ✅ Why Deferred Business Details Collection?

**Problem**: Asking for 10+ business fields during signup is friction-heavy and abandonment-prone.

**Solution**: Collect only email/password/phone at signup (generic). Collect business-specific details (businessName, description, logo, address) during dedicated onboarding screen.

**Benefit**: Lightweight initial registration + better conversion rates.

---

### ✅ Why Common Signup Form for Both Roles?

**Observation**: Traveller and Merchant registration forms collect identical data (`name`, `email`, `password`, `contactNumber`).

**Implementation**: Single DTO for both roles. Differentiation happens at API endpoint:
- `POST /auth/register/user` → sets `isTraveller=true`
- `POST /auth/register/merchant` → sets `isMerchant=true`

**Benefit**: Leads to code reuse opportunity (forms are almost identical, just button colors/text differ) and enable cross-registration later.

---

### ✅ Why Centralized `resolveRedirect()` Function?

**Problem**: Without centralization, every login location would have custom redirect logic, leading to inconsistency and bugs.

**Solution**: Single function in auth context that takes auth state flags and returns the next route. Used in:
- Login form
- OAuth callback
- After onboarding completion

**Benefit**: Single source of truth for redirect logic. Easy to modify if requirements change.

---

### ✅ Why Intent Query Parameter in OAuth?

**Problem**: When user clicks "Sign up with Google", backend doesn't know if they want to register as traveller or merchant.

**Solution**: Pass `intent` query parameter through OAuth flow:
```
signInWithGoogle('register_merchant')
  ↓
redirectTo: /auth/callback?intent=register_merchant
  ↓
Callback handler knows: Auto-register as merchant
```

**Benefit**: Stateless OAuth — entire context is in the URL, no session state needed.

---

### ✅ Why "Try Login, Then Register" Pattern in OAuth Callback?

**Flow**:
```
1. Try POST /auth/login (user might exist)
2. If 404 → POST /auth/register/[user|merchant]
3. Retry /auth/login
```

**Benefit**: Handles both new signups AND cross-registration with single OAuth flow.

**Example**: User previously registered as traveller, now Google signing up as merchant role:
- Login attempt succeeds (existing user found)
- Check intent: `register_merchant` but `isMerchant=false`
- Call `POST /auth/add-role { role: 'merchant' }`
- Update succeeds → both roles now active

---

### ✅ Why Two Separate Onboarding Pages?

**Rationale**: 
- **Traveller onboarding** (6 steps) — collect preferences to personalize feed
- **Merchant onboarding** (3 steps) — collect business details

Keeping them separate:
- Reduces perceived burden (3-step vs 6-step)
- Separates concerns (traveller preferences vs merchant business info)
- Allows skipping merchant onboarding if they only register as traveller

---

## 14. TESTING SCENARIOS

### **Test Case 1: Traveller Registration**
```
1. Go to /register
2. Fill form (name, email, password, phone)
3. Click "Create traveller account"
4. Backend: POST /auth/register/user
5. Assert: Redirect to /login
6. Login with created credentials
7. Assert: hasPreferences=false
8. Assert: Redirect to /onboarding/user
9. Complete 6-step onboarding
10. Assert: hasPreferences=true, redirect to /
```

### **Test Case 2: Merchant Registration + Cross-Registration**
```
1. Register as merchant (same as above, but /register/merchant)
2. POST /auth/register/merchant
3. Login
4. Assert: hasMerchantProfile=false
5. Complete onboarding
6. Assert: hasMerchantProfile=true, redirect to /merchant-dashboard
7. Now add traveller role via login page button
8. /register → signup as same email
9. OAuth flow detects: isMerchant=true already, adds traveller
10. Assert: isTraveller=true + isMerchant=true
```

### **Test Case 3: Google OAuth New User (Traveller)**
```
1. Click "Sign up with Google" with intent=register_user
2. Redirect to Google login
3. Return to /auth/callback?intent=register_user
4. Callback tries: POST /auth/login → 404 (not in DB)
5. Auto-register: POST /auth/register/user with Supabase user_metadata
6. Retry login → success
7. Assert: Redirect to /onboarding/user
```

### **Test Case 4: Google OAuth Existing User (Add Merchant Role)**
```
1. User logged out, but previously registered as traveller
2. Click "Sign up with Google" with intent=register_merchant
3. OAuth callback extracts token
4. POST /auth/login → success (user exists)
5. Check intent: register_merchant, but isMerchant=false
6. Call: POST /auth/add-role { role: 'merchant' }
7. Fetch updated user: isTraveller=true + isMerchant=true
8. Assert: hasPreferences=true (already has from before), hasMerchantProfile=false
9. Assert: Redirect to /onboarding/merchant
```

---

## 15. ENVIRONMENT & CONFIGURATION

**Required Environment Variables** (`.env`):
```bash
VITE_PUBLIC_API_BASE_URL=http://localhost:3000  # Backend API URL
# Supabase credentials are configured in lib/supabase.ts
```

**Dependencies**:
- `react` (19.2.4)
- `react-router-dom` (7.13.1)
- `axios` (1.13.6)
- `@supabase/supabase-js` (2.100.1)
- `zod` (4.3.6) — For schema validation

---

## Summary

The Beyond Isla web registration system exemplifies a **clean, scalable architecture** for managing multiple user roles with deferred complexity collection. By separating signup (minimal data) from onboarding (role-specific data), the application achieves:

✅ Low friction initial signup  
✅ Role-specific data collection  
✅ Cross-registration support  
✅ Centralized redirect logic  
✅ Intent-based OAuth handling  
✅ Consistent state management  

The implementation is maintainable, testable, and extensible for future role additions or onboarding enhancements.
