# Cloudflare Email for EmDash

EmDash's [Cloudflare Email provider](https://github.com/emdash-cms/emdash/blob/main/packages/cloudflare/src/plugins/cloudflare-email.ts), with a settings page in the admin.

Under **Plugins → Cloudflare Email** you can set the From address and name and send a test. A site with a `send_email` binding needs nothing else. Without one, enter a Cloudflare account ID and an API token with the Email Sending permission. The token is never sent back to the browser. It is encrypted in the database (see [Encryption key](#encryption-key)).

Using a coding agent to build your site? Point it at [AGENTS.md](AGENTS.md) (in your project: `node_modules/emdash-plugin-cloudflare-email/AGENTS.md`) for setup instructions.

## Encryption key

An API token saved here is encrypted in the database with no setup: the plugin makes its own key. That key is in the same database, so anyone who can read all of it, or a full backup, can decrypt the token. To keep the key outside the database, add `EMDASH_ENCRYPTION_KEY` to your site. Make one with:

```sh
npx emdash secrets generate
```

On Cloudflare Workers, upload it with `npx wrangler secret put EMDASH_ENCRYPTION_KEY --name <your-worker>`. On a Node server, set it as an environment variable. For local development, put it in `.env`; a site with a `cloudflare.config.ts` also needs `EMDASH_ENCRYPTION_KEY: bindings.secret()` in its `env`.

Tokens already saved move to your key the next time the plugin reads them. Keep the key: a token encrypted with a lost or replaced key has to be entered again.

## Install

```bash
pnpm add github:Emrekt-Dev/emdash-plugin-cloudflare-email
```

In `astro.config.mjs`, use it in place of `cloudflareEmail()`:

```js
import { cloudflareEmailPlugin } from "emdash-plugin-cloudflare-email";

emdash({
  plugins: [cloudflareEmailPlugin()], // or pass { from } as a default sender
});
```

For the email binding, options and troubleshooting, see the [docs](https://emrekt.com/docs/cloudflare-email).
