export const PLUGIN_ID = "cloudflare-email";
export const VERSION = "0.1.3";
export const ADMIN_ENTRY = "emdash-plugin-cloudflare-email/admin";
export const PAGES = [{ path: "/settings", label: "Cloudflare Email", icon: "settings" }];

/**
 * Takes the options of EmDash's `cloudflareEmail()`, but `from` is optional:
 * it can be entered on the plugin's settings page instead.
 *
 * @returns {import("emdash").PluginDescriptor}
 */
export function cloudflareEmailPlugin(options = {}) {
	return {
		id: PLUGIN_ID,
		displayName: "Cloudflare Email",
		version: VERSION,
		format: "native",
		entrypoint: "emdash-plugin-cloudflare-email/plugin",
		options,
		adminEntry: ADMIN_ENTRY,
		adminPages: PAGES,
	};
}
