// Small pieces every script is built from.
export const boss = (clip, text) => ({ who: 'boss', clip, text });
export const knight = (clip, text) => ({ who: 'knight', clip, text });
export const hit = (e) => e.type === 'bossHit';
export const below = ({ boss: b }, part) => b.hp / b.maxHp < part;
