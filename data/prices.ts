import type { PackSize } from './flavours';

/** Price of one bottle, in rupees. The flavour pages, the cart and Google's product data all read this. */
export const SIZE_PRICES: Record<PackSize, number> = {
  '250ml': 80,
  '750ml': 150,
  '1.5L': 300,
};
