import { useEffect, useState } from 'react';
import { onThemeChange, resolvedTheme } from '../../../shared/lib/theme.js';

/** 'dark' | 'light', updated when the student switches (the choice is saved by shared/lib/theme.js). */
export function useTheme() {
  const [theme, setTheme] = useState(resolvedTheme);
  useEffect(() => onThemeChange(() => setTheme(resolvedTheme())), []);
  return theme;
}
