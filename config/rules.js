// Mechanics only. Artwork, sound and timing never affect a roll.
const rules = {
  startingHP: 12,
  weapons: [4, 6, 8, 10, 20],
  court: ['elf', 'dwarf', 'human', 'android'],
  ranks: [
    { name: 'Jack', hp: 10, attack: 1 },
    { name: 'Queen', hp: 8, attack: 2 },
    { name: 'King', hp: 6, attack: 2 },
    { name: 'Ascended', hp: 4, attack: 12 }
  ],
  frenzyCostPerTyrant: 1,
  alertDamage: 1,
  enragedDamage: 2,
  recoveryPenalty: 1,
  experiments: { embeddedWeapons: true, violentRecovery: true }
};
