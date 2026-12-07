# API doc updates

Three changes to your API reference. Each says where it goes.

---

## 1. Endpoints table

Append these rows to the table under `## Endpoints`. The Posts rows were missing from the table even though the Posts section exists.

```md
| GET | `/api/posts/list` | Yes | `posts:read` | List posts, newest first |
| POST | `/api/posts/create` | Yes | `posts:create` | Create a post |
| GET | `/api/posts/:id` | Yes | `posts:read` | Get one post |
| PATCH | `/api/posts/:id` | Yes | `posts:update:own` or `posts:update:any` | Update a post |
| DELETE | `/api/posts/:id` | Yes | `posts:delete:own` or `posts:delete:any` | Delete a post |
| GET | `/api/admin/users` | Yes | `ADMIN` role | List users |
| GET | `/api/admin/users/:userId` | Yes | `ADMIN` role | Get one user |
| POST | `/api/admin/users/:userId/roles` | Yes | `ADMIN` role | Add or remove a role |
| DELETE | `/api/admin/users/:userId` | Yes | `ADMIN` role | Delete a user |
```

Also change the first line of the doc to: `All routes are mounted under `/api`, except the welcome route and the static files in `public/`.`

---

## 2. Admin section

Add this between `## Posts` and `## Example: sign up and call a protected route`.

````md
## Admin

All admin routes require authentication (401 otherwise) and the `ADMIN` role (403 otherwise). `:userId` must be a UUID.

### `GET /api/admin/users`

**`200`:** the list of users. **Rate limit:** 30 per 5 minutes.

### `GET /api/admin/users/:userId`

**`200`:** one user. **404** if the user doesn't exist. **Rate limit:** 30 per 5 minutes.

### `POST /api/admin/users/:userId/roles`

```json
{ "role": "ADMIN", "action": "add" }
```

| Field | Rules |
|---|---|
| `role` | A known role name: `USER` or `ADMIN` |
| `action` | `add` or `remove` |

**`200`:** the user's roles after the change.

```json
{ "status": 200, "message": "success", "data": { "userId": "0b9f…", "roles": ["USER", "ADMIN"] } }
```

| Status | When |
|---|---|
| 400 | Invalid `userId`, unknown `role`, or `action` isn't `add` or `remove` |
| 403 | An admin tried to remove their own `ADMIN` role |
| 404 | User or role not found |

Adding a role someone already has, or removing one they don't have, is not an error. The change applies on the target's next request, because roles are reloaded on every request.

### `DELETE /api/admin/users/:userId`

Deletes the user. Their profile, linked providers, codes, refresh tokens and roles are removed with them (cascade). Their posts are handled by the schema's rule for `Post.authorId`.

**`200`:** `data: { "userId": "0b9f…" }`.

| Status | When |
|---|---|
| 400 | Invalid `userId` |
| 403 | An admin tried to delete their own account |
| 404 | User not found |
| 500 | The delete failed |

The target's access token keeps working until it expires (15 minutes by default), unless the user is gone: every authenticated request reloads the user, so a deleted account gets a 401 on its next request.
````

---

## 3. Demo web client

Add this after `## Example: sign up and call a protected route`.

````md
## Demo web client

`public/` holds a small browser client for the API. It has no build step and no dependencies.

| File | Purpose |
|---|---|
| `public/index.html` | Markup for sign-in, sign-up, verification, password reset, posts, profile and the admin user list |
| `public/styles.css` | Styles, with light and dark themes |
| `public/app.js` | Calls the API and renders the results |

**Serve it from the same origin as the API.** The auth cookies are `sameSite=strict` and scoped to `/api` and `/api/auth`, so a page on another origin can't use them. Add this before your routes are mounted:

```ts
import express from "express"
import path from "node:path"

app.use(express.static(path.join(process.cwd(), "public")))
```

`index.html` then replaces the welcome message at `GET /`. Run the server and open `http://localhost:4001/`.

What the client does:

- **Sign-in and sign-up** use the email flow, plus a Continue with Google link to `/api/auth/google/redirect`. An unverified account is sent to the code screen automatically.
- **Session handling:** on a 401 the client calls `/api/auth/refresh` once, shares that result between any parallel requests, and retries. This avoids the replay detection described under `POST /api/auth/refresh`.
- **Controls follow `permissions`:** Edit and Delete appear on a post only if the user holds the matching `:own` or `:any` permission. The Users tab appears only with `users:read`. This is for convenience only, since the server enforces every rule.
- **Safe rendering:** all user content is inserted as text, never as HTML, and the client uses no inline scripts, so it works under a strict `Content-Security-Policy` such as Helmet's default.
````