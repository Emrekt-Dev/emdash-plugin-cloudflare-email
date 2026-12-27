import { cloudflareEmail } from "@emdash-cms/cloudflare/plugins";

/** Same options as EmDash's `cloudflareEmail()`. */
export function cloudflareEmailPlugin(options) {
	return {
		...cloudflareEmail(options),
		entrypoint: "emdash-plugin-cloudflare-email/plugin",
	};
}
