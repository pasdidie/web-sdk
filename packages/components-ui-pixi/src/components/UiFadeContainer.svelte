<script lang="ts">
	import type { Snippet } from 'svelte';

	import { waitForResolve } from 'utils-shared/wait';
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

<FadeContainer persistent {show} {oncomplete} duration={getUiSkin().uiFadeMs}>
	{@render props.children()}
</FadeContainer>
