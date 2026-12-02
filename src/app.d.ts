// See https://svelte.dev/docs/kit/types#app.d.ts
declare global {
	namespace App {
		interface PageState {
			/** Deck selected on the Library page, set with pushState */
			deck?: string;
		}
	}
}

export {};
