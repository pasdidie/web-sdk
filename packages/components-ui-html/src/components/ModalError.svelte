<script lang="ts">
	import { Popup } from 'components-shared';
	import { zIndex } from 'constants-shared/zIndex';
	import { stateModal } from 'state-shared';

	import BaseContent from './BaseContent.svelte';
</script>

{#if stateModal.modal?.name === 'error'}
	<Popup zIndex={zIndex.modal} persistent onclose={() => (stateModal.modal = null)}>
		<BaseContent maxWidth="100%">
			{@const error = stateModal.modal?.error}
			<span>Sorry, something went wrong.</span>
			<div class="scrollY error-text">
				{#if error?.message && typeof error.message === 'string' && !error.message.startsWith('{')}
					<p>{error.message}</p>
				{:else if error instanceof TypeError || String(error).includes('fetch')}
					<p>Connection problem. Please check your connection and reload the game.</p>
				{:else if error?.error}
					<p>{String(error.error)}</p>
				{:else}
					<p>Please reload the game.</p>
				{/if}
			</div>
		</BaseContent>
	</Popup>
{/if}

<style lang="scss">
	.error-text {
		max-height: 100px;
		max-width: 480px;
		border-radius: 8px;
		border: 1px solid red;
		white-space: normal;
		padding: 1rem;
	}
</style>
