# Cloudflare Email for EmDash

EmDash's [Cloudflare Email provider](https://github.com/emdash-cms/emdash/blob/main/packages/cloudflare/src/plugins/cloudflare-email.ts), with a settings page in the admin.

Under **Plugins → Cloudflare Email** you can set the From address and name and send a test. A site with a `send_email` binding needs nothing else. Without one, enter a Cloudflare account ID and an API token with the Email Sending permission. The token is stored as plain text in the site's database, so treat database backups as sensitive.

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
