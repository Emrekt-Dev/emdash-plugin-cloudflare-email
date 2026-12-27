import { createPlugin as createCloudflareEmail } from "@emdash-cms/cloudflare/plugins/cloudflare-email";

// Without a display name, EmDash's admin shows the plugin ID, "cloudflare-email".
export function createPlugin(options) {
	return {
		...createCloudflareEmail(options),
		displayName: "Cloudflare Email",
		description: "Sends EmDash's emails through Cloudflare Email Sending.",
	};
}
