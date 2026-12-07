'use client';
import { createContext, useContext } from 'react';
export const SiteLocale = createContext('is');
export function useLocale() { return useContext(SiteLocale); }
const english = (is, en) => en;
const icelandic = is => is;
export function useCopy() { return useLocale() === 'en' ? english : icelandic; }
