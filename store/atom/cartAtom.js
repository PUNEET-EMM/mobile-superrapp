// store/atom/cartAtom.js
import { atomWithStorage } from 'jotai/utils';
import { storage } from '../storage';

export const cartAtom = atomWithStorage(
  'cartAtom',
  { items: [] },
  storage
);