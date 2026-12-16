<script lang="ts">
	import type { Snippet } from 'svelte';

	import { waitForResolve } from 'utils-shared/wait';
	import { Tween } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import { Container } from 'pixi-svelte';
	import { FadeContainer } from 'components-pixi';

	import { getContext } from '../context';
	import { getUiSkin } from '../uiSkin';

	type Props = {
		children: Snippet;
	};

	const props: Props = $props();
	const context = getContext();

	let show = $state(true);
	let oncomplete = $state(() => {});
	// opt-in slide (uiSkin.uiSlidePx): 0 when the skin does not ask for it
	const slidePx = getUiSkin().uiSlidePx ?? 0;
	const slideIn = getUiSkin().uiSlideInEasing;
	const slide = new Tween(0, { duration: getUiSkin().uiFadeMs ?? 300, easing: cubicInOut });
	$effect(() => {
		if (slidePx) void slide.set(show ? 0 : slidePx, show && slideIn ? { easing: slideIn } : undefined);
	});

	context.eventEmitter.subscribeOnMount({
		uiShow: async () => {
			if (show === false) {
				show = true;
				await waitForResolve((resolve) => (oncomplete = resolve));
			}
		},
		uiHide: async () => {
			const keep = getUiSkin().uiHideKeep;
			if (keep?.includes(context.stateLayoutDerived.layoutType() as any)) return;
			if (show === true) {
				show = false;
				await waitForResolve((resolve) => (oncomplete = resolve));
			}
		},
	});
</script>

{#if slidePx}
	<Container y={slide.current}>
		<FadeContainer persistent {show} {oncomplete} duration={getUiSkin().uiFadeMs}>
			{@render props.children()}
		</FadeContainer>
	</Container>
{:else}
	<FadeContainer persistent {show} {oncomplete} duration={getUiSkin().uiFadeMs}>
		{@render props.children()}
	</FadeContainer>
{/if}
