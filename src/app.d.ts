// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
/// <reference path="./global.d.ts" />
declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			/** Authenticated Telegram user, set from the signed session in hooks.server.ts */
			user: { id: string } | null;
			/** True for admin Telegram ids or a valid admin-code session */
			isAdmin: boolean;
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
