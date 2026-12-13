export type DenimFit =
  | 'Mom Jeans'
  | 'Wide Leg'
  | 'Skinny Push-Up'
  | 'Cargo Denim'
  | 'Flare'
  | 'Straight Cut';

export type JeanStatus = 'available' | 'sold_out';

export type RainMode = 'normal' | 'subtle' | 'paused';

export type AdminInventoryFilter = 'all' | 'available' | 'sold_out';

export const DENIM_FITS: readonly DenimFit[] = [
  'Mom Jeans',
  'Wide Leg',
  'Skinny Push-Up',
  'Cargo Denim',
  'Flare',
  'Straight Cut',
] as const;

export const DENIM_SIZES: readonly string[] = ['26', '28', '30', '32', '34', '36'] as const;

export interface JeanProduct {
  id: string;
  sku: string;
  name: string;
  fit: DenimFit;
  wash: string;
  sizes: string[];
  price: number;
  description: string;
  imageUrl: string;
  status: JeanStatus;
  createdAt: string;
}
