[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/supabase/middleware](../README.md) / updateSession

# Function: updateSession()

> **updateSession**(`request`): `Promise`\<`NextResponse`\<`unknown`\>\>

Defined in: [frontend/lib/supabase/middleware.ts:45](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/supabase/middleware.ts#L45)

Refreshes the Supabase auth session from request cookies and enforces login
for protected routes. Unauthenticated requests to non-public paths are
redirected to `/auth/login`. Public paths: `/`, `/auth/*`, `/traffic` (kiosk
check-in for anyone, signed-in or not — no role redirect on this path), and
static assets (`/_next`, favicon, common image/font extensions).

Side effects: reads session cookies from the request and may write refreshed
session cookies onto the response.

## Parameters

### request

`NextRequest`

Incoming Next.js request (carries Supabase session cookies)

## Returns

`Promise`\<`NextResponse`\<`unknown`\>\>

Next.js response with refreshed session cookies, or a redirect to
  `/auth/login` when the session is missing on a protected path
