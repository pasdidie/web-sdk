import { i18n, type Messages } from '@lingui/core';
import { type Language, stateUrlDerived } from './stateUrl.svelte';
import { socialize } from './socialWording';

export const stateI18n = $state({
	i18n
});

export const stateI18nDerived = {
	init: (lang: Language, messages: Messages) => {
		stateI18n.i18n.load(lang, messages as Messages);
		stateI18n.i18n.activate(lang);
	},
	translate: (value: string) => {
		const text = stateI18n.i18n._(stateI18n.i18n.t(value));
		// Stake.US (social=true): every translated string goes through the
		// Engine's restricted-word replacements (guideline 35).
		return stateUrlDerived.social() ? socialize(text) : text;
	},
};