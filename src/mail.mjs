import { createCloudflareEmailDeliver } from "@emdash-cms/cloudflare/plugins/cloudflare-email";
import { hasSiteKey, readSecret, secretState, writeSecret } from "./secrets.mjs";

// The token is saved apart from these and is never sent back to the browser.
const KEYS = ["from", "fromName", "accountId"];
const TOKEN = "email:token";

async function stored(ctx) {
	const values = await Promise.all(KEYS.map((key) => ctx.kv.get(`email:${key}`)));
	return Object.fromEntries(KEYS.map((key, i) => [key, values[i] ?? ""]));
}

/** The sender saved in the admin, or the one in astro.config. */
function sender(saved, options) {
	const config = typeof options.from === "string" ? { email: options.from } : (options.from ?? {});
	const email = saved.from || config.email || "";
	const name = saved.fromName || config.name || "";
	return { email, ...(name ? { name } : {}) };
}

export async function readSettings(ctx, options) {
	const saved = await stored(ctx);
	const tokenState = await secretState(ctx.kv, TOKEN);
	const fallback = sender({ from: "", fromName: "" }, options);
	return {
		from: saved.from,
		fromName: saved.fromName,
		accountId: saved.accountId,
		hasToken: tokenState !== "none",
		tokenState,
		siteKey: await hasSiteKey(),
		configFrom: fallback.email,
		configFromName: fallback.name ?? "",
	};
}

/** Returns a message when the input cannot be saved. */
export async function saveSettings(ctx, data) {
	const text = (key) => String(data[key] ?? "").trim();
	const from = text("from");
	const fromName = text("fromName").replace(/[<>",\r\n]/g, "").slice(0, 100);
	const accountId = text("accountId");
	const token = data.removeToken ? "" : text("token");
	const hasToken = !data.removeToken && Boolean(token || (await ctx.kv.get(TOKEN)));

	if (from && !/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(from)) return "Enter a valid From address.";
	if (accountId && !/^[a-f0-9]{32}$/i.test(accountId)) return "The account ID is 32 letters and numbers.";
	if (hasToken && !accountId) return "Enter your Cloudflare account ID to send with a token.";

	const next = { from, fromName, accountId };
	for (const key of KEYS) await ctx.kv.set(`email:${key}`, next[key]);
	if (token) await writeSecret(ctx.kv, TOKEN, token);
	else if (data.removeToken) await ctx.kv.set(TOKEN, "");
	return null;
}

/** Sends with the saved token, or through the Worker's email binding without one. */
export async function deliver(options, event, ctx) {
	const saved = await stored(ctx);
	const from = sender(saved, options);
	if (!from.email) throw new Error("Enter a From address on the Cloudflare Email settings page.");
	const token = await readSecret(ctx.kv, TOKEN);
	if (!token) return createCloudflareEmailDeliver({ ...options, from })(event, ctx);

	const { to, cc, subject, html, text, replyTo = options.replyTo } = event.message;
	const response = await ctx.http.fetch(
		`https://api.cloudflare.com/client/v4/accounts/${saved.accountId}/email/sending/send`,
		{
			method: "POST",
			headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
			body: JSON.stringify({
				from: from.name ? { address: from.email, name: from.name } : from.email,
				to,
				cc,
				subject,
				html,
				text,
				reply_to: replyTo,
			}),
		},
	);
	if (response.ok) return;
	const body = await response.json().catch(() => null);
	throw new Error(`Cloudflare answered ${response.status} ${body?.errors?.[0]?.message ?? ""}`.trim());
}
