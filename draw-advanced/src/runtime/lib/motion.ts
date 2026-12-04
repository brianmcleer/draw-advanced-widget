/**
 * Reduced motion: true when the user asked the OS or browser to reduce motion.
 * Map zooms skip their animation and toasts skip their fade when this is on.
 */
export function prefersReducedMotion (): boolean {
	try {
		return !!(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
	} catch {
		return false;
	}
}
