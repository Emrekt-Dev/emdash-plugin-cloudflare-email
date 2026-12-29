import * as React from "react";
import { Banner, Button, Input, Loader, Surface, Text } from "@cloudflare/kumo";
import { apiFetch } from "emdash/plugin-utils";
import type { PluginAdminExports } from "emdash";

const API = "/_emdash/api/plugins/cloudflare-email";

// Inline styles: the admin ships precompiled CSS, so new utility classes would not exist in it.
const page: React.CSSProperties = { maxWidth: 700, display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 20 };
const card: React.CSSProperties = { padding: 20, display: "grid", gap: 16, justifyItems: "start" };

async function call(route: string, body?: unknown): Promise<any> {
	const res = await apiFetch(
		`${API}/${route}`,
		body === undefined
			? { method: "GET" }
			: { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) },
	);
	const json: any = await res.json().catch(() => null);
	if (!res.ok) throw new Error(json?.error?.message ?? `Request failed (${res.status})`);
	if (json?.data?.ok === false) throw new Error(json.data.error);
	return json?.data;
}

// What to say under a token field once one is saved.
const SAVED_TOKEN: Record<string, string> = {
	site: "A token is saved and encrypted. Leave empty to keep it.",
	own: "A token is saved and encrypted. Add EMDASH_ENCRYPTION_KEY to the site to keep the key out of the database. Leave empty to keep it.",
	plain: "A token is saved but could not be encrypted. Check EMDASH_ENCRYPTION_KEY. Leave empty to keep it.",
	unreadable: "The saved token cannot be read with this site’s encryption key. Enter it again.",
};

function SettingsPage() {
	const [settings, setSettings] = React.useState<any>(null);
	const [token, setToken] = React.useState("");
	const [to, setTo] = React.useState("");
	const [busy, setBusy] = React.useState(false);
	const [note, setNote] = React.useState<{ kind: "default" | "error"; text: string } | null>(null);

	const run = async (task: () => Promise<string | void>) => {
		setBusy(true);
		setNote(null);
		try {
			const text = await task();
			if (text) setNote({ kind: "default", text });
		} catch (error: any) {
			setNote({ kind: "error", text: error.message });
		} finally {
			setBusy(false);
		}
	};

	React.useEffect(() => {
		run(async () => setSettings(await call("settings")));
	}, []);

	const banner = note && <Banner role="alert" variant={note.kind} description={note.text} />;
	if (!settings) return <div style={page}>{banner ?? <Loader />}</div>;

	const set = (patch: object) => setSettings({ ...settings, ...patch });
	const save = (extra: object, done: string) =>
		run(async () => {
			setSettings(await call("settings", { ...settings, token, ...extra }));
			setToken("");
			return done;
		});

	return (
		<div style={page}>
			<Text variant="heading1" as="h1">Cloudflare Email</Text>
			{banner}
			<Surface style={card}>
				<Input
					label="From address"
					type="email"
					placeholder={settings.configFrom || "no-reply@yourdomain.com"}
					description={settings.configFrom ? `Leave empty to use ${settings.configFrom}.` : "Its domain must be set up for Cloudflare Email Sending."}
					value={settings.from}
					onChange={(e) => set({ from: e.target.value })}
				/>
				<Input label="From name" placeholder={settings.configFromName} value={settings.fromName} onChange={(e) => set({ fromName: e.target.value })} />
				<Text variant="secondary">
					A site with the Cloudflare email binding needs no token. Otherwise, enter both of these.
				</Text>
				<Input label="Cloudflare account ID" description="The long code after dash.cloudflare.com/ in your browser." value={settings.accountId} onChange={(e) => set({ accountId: e.target.value })} />
				<Input
					label="API token"
					type="password"
					autoComplete="off"
					description={SAVED_TOKEN[settings.tokenState] ?? `A token with the Email Sending permission.${settings.siteKey ? "" : " Add EMDASH_ENCRYPTION_KEY to the site to keep the key out of the database."}`}
					placeholder={settings.hasToken ? "••••••••••••••••" : ""}
					value={token}
					onChange={(e) => setToken(e.target.value)}
				/>
				<div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
					<Button type="button" variant="primary" disabled={busy} onClick={() => save({}, "Saved.")}>Save settings</Button>
					{settings.hasToken && (
						<Button type="button" disabled={busy} onClick={() => save({ removeToken: true }, "Token removed.")}>Remove token</Button>
					)}
				</div>
			</Surface>
			<Surface style={card}>
				<Input label="Send a test to" type="email" description="The test uses your saved settings." value={to} onChange={(e) => setTo(e.target.value)} />
				<Button type="button" disabled={busy || !to} onClick={() => run(async () => { await call("test", { to }); return `Test sent to ${to}.`; })}>
					Send test
				</Button>
			</Surface>
		</div>
	);
}

export const pages: PluginAdminExports["pages"] = {
	"/settings": SettingsPage,
};
