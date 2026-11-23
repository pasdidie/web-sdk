import { stateMeta } from 'state-shared';

export const stateBonus = $state({
	selectedBetModeKey: 'BASE',
	// a game rendering its own Buy Bonus screen sets this: Modals then skips
	// the shared ModalBuyBonus / ModalBuyBonusConfirm
	replaced: false,
	// same opt-in for the bet amount menu (ModalBetMenu)
	betMenuReplaced: false,
});

export const stateBonusDerived = {
	selectedBetModeData: () => stateMeta.betModeMeta[stateBonus.selectedBetModeKey],
};
