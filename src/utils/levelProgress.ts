/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Calculates the XP required to complete a given level and advance to the next.
 * Each level starts small and gets progressively harder (progressive curve).
 * Lvl 1: 100 XP
 * Lvl 2: 150 XP
 * Lvl 3: 231 XP
 * Lvl 4: 332 XP
 * Lvl 5: 448 XP
 * Lvl 6: 575 XP
 */
export function getXPNeededForLevel(level: number): number {
  if (level < 1) return 100;
  return 100 + Math.floor(Math.pow(level - 1, 1.4) * 50);
}

/**
 * Calculates the current level and XP details based on total XP.
 */
export function calculateLevelFromXP(totalXP: number): {
  level: number;
  xpInCurrentLevel: number;
  xpNeededForNextLevel: number;
} {
  let currentLevel = 1;
  let remainingXP = totalXP;
  
  while (true) {
    const needed = getXPNeededForLevel(currentLevel);
    if (remainingXP >= needed) {
      remainingXP -= needed;
      currentLevel++;
    } else {
      break;
    }
  }
  
  return {
    level: currentLevel,
    xpInCurrentLevel: remainingXP,
    xpNeededForNextLevel: getXPNeededForLevel(currentLevel)
  };
}
