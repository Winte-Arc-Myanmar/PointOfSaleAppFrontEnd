# Vision AI POS

This is the point of sale (POS) app for shops on the Linkits platform. Staff take orders, take payment, print slips, and close the day from a browser tab. The Winterarc backend stores every record, and the app runs on Next.js 16.

Production site: [visionproduction.mmlnkits.com](https://visionproduction.mmlnkits.com)

## What staff do with it

The till covers service at the counter and at the table.

- Take counter and table orders, choose options and add-ons, and take cash, card, wallet, or gift-card payment.
- Print kitchen slips and receipts on thermal printers that accept ESC/POS commands, and send tickets to kitchen displays.
- Open and close tables, karaoke rooms, and spa rooms, including prepaid sessions and running clocks.
- Read gift and membership cards with a phone that supports Web NFC or with a USB card reader.
- Look up customers, memberships, and loyalty balances.
- Print sales, shift, and item reports, and export them to Excel.

## Requirements

Install these before you start:

- Node.js 22, the version the Dockerfile pins.
- npm with the committed `package-lock.json`.
- Network access to the backend, plus an account the backend accepts.

## Configure the environment

Write `.env.local` with a session secret and the backend address:

```bash
printf 'AUTH_SECRET=%s\nNEXT_PUBLIC_API_URL=%s\n' \
  "$(openssl rand -base64 32)" \
  'https://api1.mmlnkits.com/api' > .env.local
```

| Variable | When you need it | What it does |
| --- | --- | --- |
| `AUTH_SECRET` | Always | Signs the NextAuth session cookie. Use a different value per environment. |
| `NEXT_PUBLIC_API_URL` | Always | Base address of the backend. Next.js reads it at build time, so rebuild after a change. |
| `AUTH_URL` | Production | Public site address, for example `https://visionproduction.mmlnkits.com`. |
| `AUTH_TRUST_HOST` | Production behind a proxy | Set to `true` so NextAuth trusts the forwarded host header. |

In production, the container reads these values from `/etc/visionproduction/app.env`, which `deployment/compose.yml` mounts.

## Run it locally

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The root page redirects to `/login`, or to `/dashboard` when a session exists.

## Scripts

Use npm for every task.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server on port 3000. |
| `npm run build` | Build for production. The build also type-checks every route. |
| `npm run start` | Serve the production build. |
| `npm run lint` | Run ESLint over the project. |

The repository has no unit tests. Continuous integration builds the image and smoke-tests `/login`, `/api/auth/session`, and `/api/auth/providers`.

## How the code is organized

The code follows an onion layout, with routing at the edge and rules in the core.

- `app/`: routes, layouts, and the loading shell for the App Router.
- `proxy.ts`: sign-in gate and the route-to-permission map.
- `src/core/domain`: entities, repository interfaces, service interfaces, and shared rules.
- `src/core/application`: data transfer objects, services, and mappers.
- `src/core/infrastructure`: Axios client, repositories that call the backend, and the dependency injection container.
- `src/features/*`: one folder per screen area, holding components, tables, and forms.
- `src/presentation`: shared components, hooks, providers, and translations.
- `src/server`: NextAuth configuration.
- `src/lib`: helpers such as the app version, money formatting, and the acting tenant store.
- `deployment`: server scripts, compose file, and smoke test used by the deploy workflow.

Read [ARCHITECTURE.md](ARCHITECTURE.md) for the dependency rules and the backend contract.

## Sign-in and permissions

NextAuth v5 posts credentials to `/v1/auth/signin` and keeps the backend access token plus the user type, tenant, branch, and permission list in the session.

- `proxy.ts` checks each route prefix against a permission and sends an account without it to `/no-access`.
- `usePermissions()` returns `can()`, `canAny()`, `hasRole()`, `tenantId`, and `activeBranch`, so screens hide actions the account cannot run.
- Platform admins switch shop in the header. `src/lib/acting-tenant.ts` sends that choice as `X-Tenant-Id` and skips `/v1/system-admin`, `/v1/tenants`, and `/v1/auth`.

## Conventions

- Render money with the helpers in `src/lib/money.ts`; the backend exchanges decimal strings.
- Format dates with `Intl.DateTimeFormat` or the helpers in `src/features/reports/presentation/report-utils.ts`.
- Paginate lists with `usePagination`, `DataTable`, and the `page`/`limit` query pair.
- Add or change endpoints in `src/core/infrastructure/api/constants.ts`, then expose them through a repository and a service in `src/core`.

## Version

`src/lib/app-version.ts` holds `APP_VERSION` and a changelog comment. The sidebar footer shows the value with a `v` prefix. Add one line to the comment and raise the version number with each user-visible release.

## Deploy

A push to `main` runs `.github/workflows/production.yml`. The workflow builds the Docker image and checks three auth routes. It then streams the image to the server and restarts the `visionproduction-web` container. Pull requests run the same build and checks, without a deploy.

Read [deployment/README.md](deployment/README.md) for secrets, server setup, and rollback steps.

## Troubleshooting

Start with these checks.

- Sign-in returns you to `/login`: set `AUTH_SECRET`, keep the value identical across instances, and check the server clock.
- Calls fail with 401: the stored token expired. Sign out, then sign in again.
- A screen lands on `/no-access`: the role lacks the permission that `proxy.ts` maps to that path.
- Images or uploads stay blank: media URLs use `NEXT_PUBLIC_API_URL`, so check that the browser can reach that host.
