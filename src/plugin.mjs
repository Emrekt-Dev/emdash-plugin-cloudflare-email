import { definePlugin } from "emdash";
import { ADMIN_ENTRY, PAGES, PLUGIN_ID, VERSION } from "./index.mjs";
import { deliver, readSettings, saveSettings } from "./mail.mjs";

export function createPlugin(options = {}) {
	const admin = (handler) => ({ permission: "plugins:manage", handler });
	return definePlugin({
		id: PLUGIN_ID,
		displayName: "Cloudflare Email",
		description: "Sends EmDash's emails through Cloudflare Email Sending.",
		version: VERSION,
		capabilities: ["hooks.email-transport:register", "network:request"],
		allowedHosts: ["api.cloudflare.com"],
		hooks: {
			"email:deliver": {
				exclusive: true,
				handler: (event, ctx) => deliver(options, event, ctx),
			},
		},
		admin: { entry: ADMIN_ENTRY, pages: PAGES },
		routes: {
			settings: admin(async (ctx) => {
				if (ctx.request.method === "POST") {
					const error = await saveSettings(ctx, ctx.input ?? {});
					if (error) return { ok: false, error };
				}
				return readSettings(ctx, options);
			}),
			test: admin(async (ctx) => {
				const to = String(ctx.input?.to ?? "").trim();
				if (!to.includes("@")) return { ok: false, error: "Enter an address to send the test to." };
				const message = { to, subject: "Test email", text: "Cloudflare Email is working." };
				try {
					await deliver(options, { message, source: PLUGIN_ID }, ctx);
				} catch (error) {
					return { ok: false, error: error.message };
				}
				return { ok: true };
			}),
		},
	});
}

export default createPlugin;
