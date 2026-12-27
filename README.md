# Cloudflare Email for EmDash

EmDash's [Cloudflare Email provider](https://github.com/emdash-cms/emdash/blob/main/packages/cloudflare/src/plugins/cloudflare-email.ts), shown as "Cloudflare Email" on the admin's Plugins page instead of "cloudflare-email".

The EmDash team wrote the provider, which ships in `@emdash-cms/cloudflare` and does all the sending. This package only adds the name and description.

## Install

```bash
pnpm add github:Emrekt-Dev/emdash-plugin-cloudflare-email
```

In `astro.config.mjs`, use it in place of `cloudflareEmail()`:

```js
import { cloudflareEmailPlugin } from "emdash-plugin-cloudflare-email";

emdash({
  plugins: [cloudflareEmailPlugin({ from: { email: "cms@example.com", name: "My Site" } })],
});
```

For the email binding, options and troubleshooting, see the [docs](https://emrekt.com/docs/cloudflare-email).
