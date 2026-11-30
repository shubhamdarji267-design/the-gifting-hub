export const catalog = {
  'photo-mug': { name: 'Personalised Photo Mug', price: 499 },
  'photo-frame': { name: 'Custom Photo Frame', price: 799 },
  cushion: { name: 'Personalised Cushion', price: 699 },
  keychain: { name: 'Engraved Wooden Keychain', price: 399 },
} as const;
export type ProductSlug = keyof typeof catalog;
