/**
 * Live motion of Monsieur Pip shared with the stage (StageShadow.svelte):
 * PipPuppet writes it every frame, the contact shadows read it so they
 * shrink and fade while he is in the air. Rig units (1000 = his height),
 * bob < 0 = up. Stays at rest values if nobody writes it.
 */
export const pipMotion = $state({
	bob: 0, // body lift (negative = in the air)
	legKick: 0, // feet splay (rad, mirrored per leg)
	lean: 0, // whole-body rotation around the feet (rad)
	cameraLift: 0, // camera judder lift (rig units, negative = up)
});
