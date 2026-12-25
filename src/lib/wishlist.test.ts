import { describe, expect, it } from 'vitest';
import { toggleWishlistId } from './wishlist';

describe('toggleWishlistId', () => {
  it('adds an item that is not saved', () => {
    expect(toggleWishlistId(['a'], 'b')).toEqual(['a', 'b']);
  });

  it('removes an item that is already saved', () => {
    expect(toggleWishlistId(['a', 'b'], 'a')).toEqual(['b']);
  });

  it('does not mutate the original list', () => {
    const original = ['a'];
    toggleWishlistId(original, 'b');
    expect(original).toEqual(['a']);
  });
});
