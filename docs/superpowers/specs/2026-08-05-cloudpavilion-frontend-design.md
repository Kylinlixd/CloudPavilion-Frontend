# CloudPavilion Frontend Design

## Goal

Create a standalone React frontend for the CloudPavilion family library API, covering the complete MVP flow: authentication, family dashboard, catalog, book details, lending, reservations, notifications, and annual reports.

## Product direction

The product is a calm, editorial family-library workspace rather than a generic admin dashboard. The visual language uses warm paper white, deep ink green, terracotta action color, Outfit typography, dense but readable data cards, and deliberate GSAP motion. The dashboard is the main narrative surface: it explains the family library state, highlights circulation, and leads members to the next useful action.

The gpt-taste deterministic design selection is fixed as follows:

- Hero: Cinematic Center
- Font: Outfit
- Components: Feedback/Testimonial Carousel, Inline Typography Images, Horizontal Accordions
- GSAP: Scrubbing Text Reveals, Image Scale & Fade Scroll

## Architecture

The frontend is a Vite + React + TypeScript single-page application in its own repository. React Router owns route transitions. A small typed API client wraps `fetch`, injects the JWT access token and `X-Family-ID`, refreshes access tokens once on 401, and converts API errors into a single `ApiError` shape. Auth and family selection live in a context backed by localStorage; server data is loaded by focused page hooks so screens remain easy to test.

The first release uses CSS variables and Tailwind utility classes for styling, GSAP with `@gsap/react` for scroll motion, and Recharts for annual report visualizations. It does not introduce a server-rendering layer, generated SDK, or global state library because the backend is already a standalone API and the MVP state surface is small.

## Routes and screens

- `/login`: JWT login form with clear API error states.
- `/`: authenticated dashboard with hero, dense library metrics, popular books, reading activity, and action panel.
- `/catalog`: searchable, filterable book grid with copy counts and add-book entry point.
- `/catalog/:bookId`: book details, copy status, comments and lending actions.
- `/loans`: active and historical loans with return and renew actions.
- `/reservations`: reservation queue with cancel actions.
- `/notifications`: unread/read notification inbox and mark-all-read action.
- `/reports`: annual report with monthly loan chart, category breakdown and recommendations.
- `/settings`: family members, role display and family context summary.

## API contract

The client targets `/api/v1/` and sends `Authorization: Bearer <access-token>` for protected calls. Family-scoped calls also send `X-Family-ID: <family-id>`.

- Auth: `POST auth/token/`, `POST auth/token/refresh/`, `POST auth/logout/`
- Families: `GET/PATCH families/`, `GET/PATCH memberships/`, invitation list/create/accept/revoke
- Catalog: books, book-copies, tags, shelf-locations, comments, reading-records
- Lending: loan list, checkout, return, renew, reservation list/create/cancel
- Notifications: list, mark-read, mark-all-read
- Reports: dashboard, annual, recommendations

## Error and loading behavior

Each screen has explicit loading skeletons, empty states, and retryable error states. A 401 attempts one token refresh; if it fails, the session is cleared and the user returns to `/login`. A missing family context presents a family-selection prompt instead of issuing a family-scoped request. Mutating actions disable their button while pending and show an inline confirmation or error toast.

## Accessibility and responsive behavior

All interactive controls have visible focus states, accessible names, keyboard support, and color contrast suitable for light surfaces. Dense grids collapse to a single column below 768px; the navigation becomes a compact top bar; tables become stacked cards. Reduced-motion users receive static transitions and no scroll-scrub transforms.

## Acceptance criteria

1. A new user can log in, select a family, view the dashboard, browse/search books, open book details, and complete checkout/return/renew or reservation actions against the backend API.
2. Notifications can be marked individually or in bulk, and reports render annual data returned by the API.
3. Refreshing the page preserves the session and family context until logout or refresh-token failure.
4. `npm run build`, `npm run lint`, and `npm test` pass.
5. The repository has a public GitHub remote named `Kylinlixd/CloudPavilion-Frontend`.
