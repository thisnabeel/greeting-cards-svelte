// @ts-nocheck
// Builds the front / back / inside preview images for a greeting card.
// Shared by the product page and the wholesale catalog so they always match.
import {
	createCardImage,
	createMockFrontFromPrint,
	createMockBackFromPrint,
	createMockInsidePanelsFromPrint
} from '$lib/cardStudio/mocks.js';

export const IMPRINT = {
	imprintLine1: 'lamha paper co.',
	imprintLine2: 'a design studio',
	imprintLine3: 'www.lamhapaper.co  •  Handmade in Fremont, CA'
};

/**
 * @returns {Promise<{front: string, back: string, insideLeft: string, insideRight: string}>}
 * Any view that can't be built comes back as an empty string.
 */
export async function buildCardViews(card) {
	const views = { front: '', back: '', insideLeft: '', insideRight: '' };
	if (!card) return views;
	const sheetFormat = card.sheet_format || 'letter';

	const outside = (async () => {
		if (!card.front_image_url) return;
		try {
			const frontPrint = await createCardImage(card.front_image_url, {
				place: 'front',
				scaleOverride: card.front_scale ?? 1,
				offsetX: card.front_offset_x ?? 0,
				offsetY: card.front_offset_y ?? 0,
				cardTitle: card.title,
				...IMPRINT,
				clipAtFold: true,
				foldRatioFront: card.fold_ratio_front ?? 0.5,
				sheetFormat,
				frontLayers: card.front_layers || []
			});
			const source = frontPrint || card.front_image_url;
			views.front = await createMockFrontFromPrint(source);
			views.back = await createMockBackFromPrint(source);
		} catch (e) {
			console.error('Error building card front/back', e);
		}
	})();

	const inside = (async () => {
		if (!card.inside_image_url) return;
		try {
			const insidePrint = await createCardImage(card.inside_image_url, {
				place: 'inside',
				scaleOverride: card.inside_scale ?? 1,
				offsetX: card.inside_offset_x ?? 0,
				offsetY: card.inside_offset_y ?? 0,
				sheetFormat,
				layers: card.inside_layers || []
			});
			const { left, right } = await createMockInsidePanelsFromPrint(
				insidePrint || card.inside_image_url
			);
			views.insideLeft = left;
			views.insideRight = right;
		} catch (e) {
			console.error('Error building card inside', e);
		}
	})();

	await Promise.all([outside, inside]);
	return views;
}
