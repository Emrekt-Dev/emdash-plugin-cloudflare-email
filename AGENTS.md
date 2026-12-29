# Setting up Cloudflare Email (instructions for coding agents)

You are helping someone send their EmDash site's emails (invites, sign-in links) through Cloudflare Email Sending, using `emdash-plugin-cloudflare-email`.

## Ask the user first

- Is their domain on Cloudflare and onboarded to Email Sending? Sending fails without it.
- What From address and name should the site use?
- Does the site run on Cloudflare Workers? If so use the `send_email` binding. If not, they need an account ID and an API token with the Email Sending permission.

Do not ask for the token in chat or write it into files. The user enters it in the admin.

## Install and register

```sh
pnpm add github:Emrekt-Dev/emdash-plugin-cloudflare-email
```

```js
// astro.config.mjs
import { cloudflareEmailPlugin } from "emdash-plugin-cloudflare-email";
emdash({ plugins: [cloudflareEmailPlugin({ from: { email: "no-reply@example.com", name: "Example" } })] });
```

`from` is optional; it can be set in the admin, which wins over the config. **Remove `cloudflareEmail()`** if the site uses it: this replaces it.

## Binding (Cloudflare Workers)

The binding is named `EMAIL`. Add it to whichever config the site uses:

```ts
// cloudflare.config.ts, inside env
EMAIL: bindings.sendEmail(),
```

```jsonc
// wrangler.jsonc
"send_email": [{ "name": "EMAIL" }]
```

Restart the dev server, then redeploy.

## In the admin

**Plugins → Cloudflare Email**: check the From address and name, add the account ID and token if there is no binding, save, then send a test.

`EMDASH_ENCRYPTION_KEY` is recommended when a token is saved: see "Encryption key" in the README.

## If the test fails

- "Enter a From address": set one in the admin or in `from`.
- A Cloudflare 4xx error: the From domain is not onboarded, the token lacks the permission, or the account ID is wrong.
- Cloudflare limits who you can email on some plans. Check its current Email Sending terms before promising delivery to any address.
- A test in local development may not deliver a real email with the binding. Confirm on the deployed site.
