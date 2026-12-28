'use strict';

/* Poland: all data of the Polish units. game.js loads this file (see index.html).
 * Each country has one file like this in public/factions/. The file adds one entry to
 * window.RUST_FACTIONS. game.js joins the entries of all country files into its tables:
 *   factions  country row for the battle setup menu
 *   units     squad stats (UNIT_TYPES)
 *   from      first date in service of each squad (UNIT_FROM)
 *   roles     soldier roles used only by the Polish squads (ROLES)
 *   squads    soldier slots [x, y, role] of each squad (SQUADS)
 *   rosters   Military Intelligence roster rows of each squad (INTEL_ROSTERS)
 *   titles    Military Intelligence titles of each squad (INTEL_SQUAD_TITLES)
 */
(window.RUST_FACTIONS = window.RUST_FACTIONS || []).push({
  id: 'poland',
  name: 'Poland',

  // Battle setup: each side picks a country.
  factions: { poland: { name: 'Poland' } },

  // Squad stats. Real equipment names are labels only. All art is drawn in code.
  // A squad is one order group: cost, build time, speed, sight range and map radius are shared.
  // The ROLES table holds the ammo, weapon, movement speed and AI sight of each soldier.
  units: {
    poland_rifle: {
      name: 'Polish Rifle Squad', short: 'Rifle Squad', icon: 'infantry-mark.png', cost: 80, mp: 9, time: 4, hp: 112, ammo: 800, speed: 96, range: 95, aggro: 170, radius: 12,
      desc: 'Polish Land Forces rifle squad: nine soldiers with MSBS Grot rifles, UKM-2000P machine gun, Carl-Gustaf M4 and MSBS Grot 762N.',
    },
    poland_engineer: {
      name: 'Polish Engineer Squad', short: 'Engineer Squad', cost: 150, mp: 9, time: 6, hp: 112, ammo: 700, speed: 100, range: 88, aggro: 150, radius: 12,
      desc: 'Polish combat engineers. They build FOBs: select the squad, tap FOB, then tap a farm.',
    },
    // Mortar teams are infantry squads. They carry a mortar as equipment (equip: 'mortar').
    // The gunner fires the mortar with the stats of the squad type below. The crew fight as
    // riflemen when they leave the mortar. speed is the squad speed with the mortar, footSpeed
    // is the squad speed after the mortar is left behind. ammo is the number of mortar rounds.
    poland_mortar_lr: { name: 'Mortar Team (LRM vz. 99)', short: 'LRM vz. 99', icon: 'mortar-mark.png', equip: 'mortar', mortarName: 'LRM vz. 99 ANTOS 60.7 mm', sound: 'm224_60', cost: 130, mp: 3, time: 5, ammo: 50, speed: 45, footSpeed: 96, range: 140, aggro: 180, dmg: 14, cd: 4.0, splash: 28, vs: { infantry: 1.2, building: 2.0 }, radius: 12, desc: 'Polish 60.7 mm mortar team: three soldiers with a mortar. Stop to set up the mortar. Leave it to fight on foot.' },
    poland_mortar_lmp: { name: 'Mortar Team (LMP-2017)', short: 'LMP-2017', icon: 'mortar-mark.png', equip: 'mortar', mortarName: 'LMP-2017 60 mm', sound: 'm224_60', cost: 120, mp: 3, time: 5, ammo: 50, speed: 45, footSpeed: 96, range: 135, aggro: 175, dmg: 13, cd: 3.8, splash: 26, vs: { infantry: 1.2, building: 2.0 }, radius: 12, desc: 'Polish 60 mm mortar team: three soldiers with a mortar. Stop to set up the mortar. Leave it to fight on foot.' },
    poland_mortar_lmpm: { name: 'Mortar Team (LMP-2017M)', short: 'LMP-2017M', icon: 'mortar-mark.png', equip: 'mortar', mortarName: 'LMP-2017M 60 mm', sound: 'm224_60', cost: 140, mp: 3, time: 5, ammo: 50, speed: 45, footSpeed: 96, range: 145, aggro: 185, dmg: 15, cd: 3.6, splash: 28, vs: { infantry: 1.2, building: 2.0 }, radius: 12, desc: 'Polish 60 mm mortar team: three soldiers with a mortar. Stop to set up the mortar. Leave it to fight on foot.' },
    poland_mortar_lm60c: { name: 'Mortar Team (LM-60C)', short: 'LM-60C', icon: 'mortar-mark.png', equip: 'mortar', mortarName: 'LM-60C 60 mm', sound: 'm224_60', cost: 125, mp: 3, time: 5, ammo: 50, speed: 45, footSpeed: 96, range: 138, aggro: 178, dmg: 13, cd: 3.9, splash: 26, vs: { infantry: 1.2, building: 2.0 }, radius: 12, desc: 'Polish 60 mm mortar team: three soldiers with a mortar. Stop to set up the mortar. Leave it to fight on foot.' },
    poland_mortar_lm60d: { name: 'Mortar Team (LM-60D)', short: 'LM-60D', icon: 'mortar-mark.png', equip: 'mortar', mortarName: 'LM-60D 60 mm', sound: 'm224_60', cost: 135, mp: 3, time: 5, ammo: 50, speed: 45, footSpeed: 96, range: 142, aggro: 182, dmg: 14, cd: 3.7, splash: 27, vs: { infantry: 1.2, building: 2.0 }, radius: 12, desc: 'Polish 60 mm mortar team: three soldiers with a mortar. Stop to set up the mortar. Leave it to fight on foot.' },
    poland_mortar_m98: { name: 'Mortar Team (M-98)', short: 'M-98', icon: 'mortar-mark.png', equip: 'mortar', mortarName: 'M-98 98 mm', sound: 'm252_81', cost: 190, mp: 4, time: 6, ammo: 35, speed: 40, footSpeed: 96, range: 190, aggro: 230, dmg: 20, cd: 4.5, splash: 35, vs: { infantry: 1.2, building: 2.5 }, radius: 12, desc: 'Polish 98 mm mortar team: four soldiers with a mortar. Stop to set up the mortar. Leave it to fight on foot.' },
    poland_mortar_wz38: { name: 'Mortar Team (Wz. 38/43)', short: 'Wz. 38/43', icon: 'mortar-mark.png', equip: 'mortar', mortarName: 'wz. 38/43 120 mm', sound: 'm120_120', cost: 230, mp: 6, time: 7, ammo: 28, speed: 35, footSpeed: 96, range: 210, aggro: 250, dmg: 26, cd: 5.5, splash: 42, vs: { infantry: 1.2, building: 3.0 }, radius: 14, desc: 'Polish 120 mm mortar team: six soldiers with a mortar. Stop to set up the mortar. Leave it to fight on foot.' },
    poland_mortar_2b11: { name: 'Mortar Team (2B11)', short: '2B11', icon: 'mortar-mark.png', equip: 'mortar', mortarName: '2B11 120 mm', sound: 'm120_120', cost: 250, mp: 6, time: 7, ammo: 26, speed: 33, footSpeed: 96, range: 225, aggro: 265, dmg: 28, cd: 5.8, splash: 45, vs: { infantry: 1.2, building: 3.0 }, radius: 14, desc: 'Polish 120 mm mortar team: six soldiers with a mortar. Stop to set up the mortar. Leave it to fight on foot.' },
  },

  // First date when a unit type is in service. A battle lists only the units in service on its
  // date. All Polish units are in service from the start of the date range for now.
  from: {
    poland_rifle: '2000-01-01', poland_engineer: '2000-01-01',
    poland_mortar_lr: '2000-01-01', poland_mortar_lmp: '2000-01-01', poland_mortar_lmpm: '2000-01-01',
    poland_mortar_lm60c: '2000-01-01', poland_mortar_lm60d: '2000-01-01', poland_mortar_m98: '2000-01-01',
    poland_mortar_wz38: '2000-01-01', poland_mortar_2b11: '2000-01-01',
  },

  // Soldier roles used only by the Polish squads. The shared roles (leader, tl, rifle, auto,
  // gren, eng, e_leader, e_tl, e_auto, e_gren) are in game.js.
  roles: {
    // Polish machine gunner: UKM-2000P, about 850 rounds/min (cd 0.07 s), 200-round M13 belt.
    // dmg and suppress are set so DPS and suppression stay close to the old 0.18 s automatic rifle.
    pl_auto: { name: 'Machine Gunner', weapon: 'UKM-2000P', gun: 'ukm_2000p', ammo: 400, speed: 88, range: 105, aggro: 185, dmg: 0.24, cd: 0.07, acc: 0.52, mag: 200, reload: 5.0, falloff: 0.4, suppress: 0.85, vs: { infantry: 1.4, building: 0.4 } },
    // Polish grenadier: MSBS Grot C16 with the GPBO-40 under-barrel launcher.
    // 6 rounds/min (cd 10 s), single-shot, 5 m lethal radius, no armor penetration.
    pl_gren: { name: 'Grenadier',        weapon: 'MSBS Grot C16 + GPBO-40', gun: 'gpbo_40', ammo: 40, speed: 92, range: 100, aggro: 170, dmg: 1.0, cd: 10, acc: 0.74, mag: 1, reload: 2.0, splash: 5, vs: { infantry: 1.2, building: 1.2 } },
    // Polish mortar team crew. Each man carries a rifle for close fight or for when the mortar is left.
    m_leader: { name: 'Mortar Commander',    weapon: 'MSBS Grot C16', gun: 'grot_c16', ammo: 80, speed: 96, range: 95, aggro: 170, dmg: 0.19, cd: 0.075, acc: 0.8, mag: 30, reload: 2.6, suppress: 0.2, vs: { infantry: 1.5, building: 0.5 } },
    m_gunner: { name: 'Mortar Gunner',       weapon: 'MSBS Grot C16', gun: 'grot_c16', ammo: 60, speed: 90, range: 90, aggro: 160, dmg: 0.14, cd: 0.075, acc: 0.72, mag: 30, reload: 2.6, suppress: 0.2, vs: { infantry: 1.4, building: 0.5 } },
    m_assist: { name: 'Assistant Gunner',    weapon: 'MSBS Grot C16', gun: 'grot_c16', ammo: 80, speed: 96, range: 95, aggro: 170, dmg: 0.17, cd: 0.075, acc: 0.8, mag: 30, reload: 2.6, suppress: 0.2, vs: { infantry: 1.5, building: 0.5 } },
    m_loader: { name: 'Loader',              weapon: 'MSBS Grot C16', gun: 'grot_c16', ammo: 80, speed: 96, range: 95, aggro: 170, dmg: 0.17, cd: 0.075, acc: 0.8, mag: 30, reload: 2.6, suppress: 0.2, vs: { infantry: 1.5, building: 0.5 } },
    m_ammo:   { name: 'Ammunition Bearer',   weapon: 'MSBS Grot C16', gun: 'grot_c16', ammo: 80, speed: 96, range: 95, aggro: 170, dmg: 0.17, cd: 0.075, acc: 0.8, mag: 30, reload: 2.6, suppress: 0.2, vs: { infantry: 1.5, building: 0.5 } },
  },

  // Soldier slots [x, y, role] of each squad. Two fireteams abreast: Alpha team is on top,
  // Bravo team is below, the squad leader in front.
  squads: {
    // Polish Rifle Squad: same formation as the base squad. The grenadiers carry the GPBO-40
    // and the automatic riflemen carry the UKM-2000P machine gun.
    poland_rifle: [
      [-5.6, -10.15, 'pl_gren'], [-5.6, -3.85, 'rifle'],
      [1.2, -10.15, 'tl'], [1.2, -3.85, 'pl_auto'],
      [7.0, -7.0, 'leader'],
      [-5.6, 6.8, 'rifle'], [1.2, 3.65, 'pl_auto'], [1.2, 9.95, 'pl_gren'],
      [7.0, 6.8, 'tl'],
    ],
    // Polish Engineer Squad: the grenadier slots carry the GPBO-40, and the automatic rifleman
    // slots carry the UKM-2000P machine gun.
    poland_engineer: [
      [-5.6, -10.15, 'pl_gren'], [-5.6, -3.85, 'eng'],
      [1.2, -10.15, 'e_tl'], [1.2, -3.85, 'pl_auto'],
      [7.0, -7.0, 'e_leader'],
      [-5.6, 6.8, 'eng'], [1.2, 3.65, 'pl_auto'], [1.2, 9.95, 'pl_gren'],
      [7.0, 6.8, 'e_tl'],
    ],
    // Mortar teams: the crew of each team, as in the rosters. One man is the gunner.
    poland_mortar_lr: [[-6, -4, 'm_leader'], [6, -4, 'm_gunner'], [0, 6, 'm_assist']],
    poland_mortar_lmp: [[-6, -4, 'm_leader'], [6, -4, 'm_gunner'], [0, 6, 'm_assist']],
    poland_mortar_lmpm: [[-6, -4, 'm_leader'], [6, -4, 'm_gunner'], [0, 6, 'm_assist']],
    poland_mortar_lm60c: [[-6, -4, 'm_leader'], [6, -4, 'm_gunner'], [0, 6, 'm_assist']],
    poland_mortar_lm60d: [[-6, -4, 'm_leader'], [6, -4, 'm_gunner'], [0, 6, 'm_assist']],
    poland_mortar_m98: [[-6, -5, 'm_leader'], [6, -5, 'm_gunner'], [-5, 6, 'm_loader'], [5, 6, 'm_ammo']],
    poland_mortar_wz38: [[-7, -7, 'm_leader'], [7, -7, 'm_gunner'], [-7, 1, 'm_loader'], [7, 1, 'm_assist'], [-6, 8, 'm_ammo'], [6, 8, 'm_ammo']],
    poland_mortar_2b11: [[-7, -7, 'm_leader'], [7, -7, 'm_gunner'], [-7, 1, 'm_loader'], [7, 1, 'm_assist'], [-6, 8, 'm_ammo'], [6, 8, 'm_ammo']],
  },

  // Military Intelligence roster rows of each squad: rank, weapon and job of each soldier.
  rosters: {
    // Poland Land Forces riflemen squad roster. Nine soldiers.
    poland_rifle: { rows: [
      { name: 'Squad Leader (SL)', weapon: 'MSBS Grot C16 (or wz. 96 Beryl)', role: 'He commands the whole squad. He leads movement, fire and contact with the platoon.' },
      { name: 'Grenadier / Rifleman', weapon: 'MSBS Grot C16 + GPBO-40 (or wz. 96 Beryl + wz. 74 Pallad)', role: 'He gives rifle fire and grenade launcher fire. He suppresses enemy positions.' },
      { name: 'Machine Gunner', weapon: 'UKM-2000P (or PKM)', role: 'He gives sustained suppressive fire with the squad machine gun.' },
      { name: 'Assistant Machine Gunner', weapon: 'MSBS Grot C16 (or wz. 96 Beryl)', role: 'He carries ammunition and helps the machine gunner. He gives rifle fire.' },
      { name: 'Anti-Tank Gunner', weapon: 'Carl-Gustaf M4 (or RPG-7W) + MSBS Grot C16', role: 'He fights armored targets with the recoilless rifle. He also gives rifle fire.' },
      { name: 'Assistant Anti-Tank Gunner', weapon: 'MSBS Grot C16 + M72 EC Mk 1 (or RPG-75)', role: 'He carries ammunition and helps the anti-tank gunner. He can use the light anti-tank weapon.' },
      { name: 'Designated Marksman', weapon: 'MSBS Grot 762N (or SWD / SWD-M)', role: 'He engages targets at long range with precision fire.' },
      { name: 'Rifleman / Combat Medic', weapon: 'MSBS Grot C16 (or wz. 96 Beryl)', role: 'He gives rifle fire and gives first aid to wounded soldiers.' },
      { name: 'Rifleman', weapon: 'MSBS Grot C16 (or wz. 96 Beryl)', role: 'He gives rifle fire and keeps security.' },
    ], icon: 'infantry-mark.png', alt: 'Infantry squad mark' },
    // Poland Land Forces engineer squad roster. Eight soldiers.
    poland_engineer: { rows: [
      { name: 'Squad Leader (SL)', weapon: 'MSBS Grot C16', role: 'He commands the whole squad. He plans and supervises engineer and obstacle tasks.' },
      { name: 'Senior Sapper / Deputy Squad Leader', weapon: 'MSBS Grot C16 + GPBO-40', role: 'He leads the sappers on the ground. He gives rifle and grenade launcher fire.' },
      { name: 'Machine Gunner', weapon: 'UKM-2000P', role: 'He gives sustained suppressive fire with the squad machine gun.' },
      { name: 'Sapper / Assistant Machine Gunner', weapon: 'MSBS Grot C16', role: 'He carries ammunition and helps the machine gunner. He gives rifle fire.' },
      { name: 'Sapper / Anti-Tank Gunner', weapon: 'Carl-Gustaf M4', role: 'He fights armored targets with the recoilless rifle. He also does engineer tasks.' },
      { name: 'Sapper / Assistant Anti-Tank Gunner', weapon: 'MSBS Grot C16 + M72 EC Mk 1', role: 'He carries ammunition and helps the anti-tank gunner. He can use the light anti-tank weapon.' },
      { name: 'Sapper / Rifleman', weapon: 'MSBS Grot C16', role: 'He gives rifle fire and does engineer tasks.' },
      { name: 'Sapper / Rifleman', weapon: 'MSBS Grot C16', role: 'He gives rifle fire and does engineer tasks.' },
    ], icon: 'engineer-mark.png', alt: 'Engineer squad mark' },
    // Poland Land Forces mortar team roster. Three soldiers.
    poland_mortar: { rows: [
      { name: 'Mortar Commander', weapon: 'MSBS Grot C16', role: 'He commands the mortar team. He aims and controls fire.' },
      { name: 'Mortar Gunner', weapon: 'LRM vz. 99 ANTOS 60.7 mm', role: 'He operates the 60.7 mm mortar and fires the rounds.' },
      { name: 'Assistant Gunner / Ammunition Bearer', weapon: 'MSBS Grot C16', role: 'He carries ammunition and helps the gunner. He gives rifle fire.' },
    ], icon: 'mortar-mark.png', alt: 'Mortar team mark' },
    // Poland Land Forces LMP-2017 60 mm mortar team roster. Three soldiers.
    poland_mortar_lmp: { rows: [
      { name: 'Mortar Commander', weapon: 'MSBS Grot C16', role: 'He commands the mortar team. He aims and controls fire.' },
      { name: 'Mortar Gunner', weapon: 'LMP-2017 60 mm', role: 'He operates the 60 mm mortar and fires the rounds.' },
      { name: 'Assistant Gunner / Ammunition Bearer', weapon: 'MSBS Grot C16', role: 'He carries ammunition and helps the gunner. He gives rifle fire.' },
    ], icon: 'mortar-mark.png', alt: 'Mortar team mark' },
    // Poland Land Forces LMP-2017M 60 mm mortar team roster. Three soldiers.
    poland_mortar_lmpm: { rows: [
      { name: 'Mortar Commander', weapon: 'MSBS Grot C16', role: 'He commands the mortar team. He aims and controls fire.' },
      { name: 'Mortar Gunner', weapon: 'LMP-2017M 60 mm', role: 'He operates the 60 mm mortar and fires the rounds.' },
      { name: 'Assistant Gunner / Ammunition Bearer', weapon: 'MSBS Grot C16', role: 'He carries ammunition and helps the gunner. He gives rifle fire.' },
    ], icon: 'mortar-mark.png', alt: 'Mortar team mark' },
    // Poland Land Forces LM-60C 60 mm mortar team roster. Three soldiers.
    poland_mortar_lm60c: { rows: [
      { name: 'Mortar Commander', weapon: 'wz. 96 Beryl', role: 'He commands the mortar team. He aims and controls fire.' },
      { name: 'Mortar Gunner', weapon: 'LM-60C 60 mm', role: 'He operates the 60 mm mortar and fires the rounds.' },
      { name: 'Assistant Gunner / Ammunition Bearer', weapon: 'wz. 96 Beryl', role: 'He carries ammunition and helps the gunner. He gives rifle fire.' },
    ], icon: 'mortar-mark.png', alt: 'Mortar team mark' },
    // Poland Land Forces LM-60D 60 mm mortar team roster. Three soldiers.
    poland_mortar_lm60d: { rows: [
      { name: 'Mortar Commander', weapon: 'wz. 96 Beryl', role: 'He commands the mortar team. He aims and controls fire.' },
      { name: 'Mortar Gunner', weapon: 'LM-60D 60 mm', role: 'He operates the 60 mm mortar and fires the rounds.' },
      { name: 'Assistant Gunner / Ammunition Bearer', weapon: 'wz. 96 Beryl', role: 'He carries ammunition and helps the gunner. He gives rifle fire.' },
    ], icon: 'mortar-mark.png', alt: 'Mortar team mark' },
    // Poland Land Forces M-98 98 mm mortar team roster. Four soldiers.
    poland_mortar_m98: { rows: [
      { name: 'Mortar Commander', weapon: 'MSBS Grot C16', role: 'He commands the mortar team. He aims and controls fire.' },
      { name: 'Mortar Gunner', weapon: 'M-98 98 mm', role: 'He operates the 98 mm mortar and fires the rounds.' },
      { name: 'Loader', weapon: 'MSBS Grot C16', role: 'He loads the mortar and helps the gunner. He gives rifle fire.' },
      { name: 'Ammunition Bearer', weapon: 'MSBS Grot C16', role: 'He carries ammunition. He gives rifle fire.' },
    ], icon: 'mortar-mark.png', alt: 'Mortar team mark' },
    // Poland Land Forces Wz. 38/43 120 mm mortar team roster. Six soldiers.
    poland_mortar_wz38: { rows: [
      { name: 'Mortar Commander', weapon: 'wz. 96 Beryl', role: 'He commands the mortar team. He aims and controls fire.' },
      { name: 'Mortar Gunner', weapon: 'wz. 38/43 120 mm', role: 'He operates the 120 mm mortar and fires the rounds.' },
      { name: 'Assistant Gunner', weapon: 'wz. 96 Beryl', role: 'He helps the gunner and gives rifle fire.' },
      { name: 'Loader', weapon: 'wz. 96 Beryl', role: 'He loads the mortar and gives rifle fire.' },
      { name: 'Ammunition Bearer', weapon: 'wz. 96 Beryl', role: 'He carries ammunition and gives rifle fire.' },
      { name: 'Ammunition Bearer', weapon: 'wz. 96 Beryl', role: 'He carries ammunition and gives rifle fire.' },
    ], icon: 'mortar-mark.png', alt: 'Mortar team mark' },
    // Poland Land Forces 2B11 120 mm mortar team roster. Six soldiers.
    poland_mortar_2b11: { rows: [
      { name: 'Mortar Commander', weapon: 'wz. 96 Beryl', role: 'He commands the mortar team. He aims and controls fire.' },
      { name: 'Mortar Gunner', weapon: '2B11 120 mm', role: 'He operates the 120 mm mortar and fires the rounds.' },
      { name: 'Assistant Gunner', weapon: 'wz. 96 Beryl', role: 'He helps the gunner and gives rifle fire.' },
      { name: 'Loader', weapon: 'wz. 96 Beryl', role: 'He loads the mortar and gives rifle fire.' },
      { name: 'Ammunition Bearer', weapon: 'wz. 96 Beryl', role: 'He carries ammunition and gives rifle fire.' },
      { name: 'Ammunition Bearer', weapon: 'wz. 96 Beryl', role: 'He carries ammunition and gives rifle fire.' },
    ], icon: 'mortar-mark.png', alt: 'Mortar team mark' },
  },

  // Military Intelligence titles of each squad.
  titles: {
    poland_rifle: 'Riflemen Squad', poland_engineer: 'Engineer Squad',
    poland_mortar: 'Mortar Team (LRM vz. 99)', poland_mortar_lmp: 'Mortar Team (LMP-2017)',
    poland_mortar_lmpm: 'Mortar Team (LMP-2017M)', poland_mortar_lm60c: 'Mortar Team (LM-60C)',
    poland_mortar_lm60d: 'Mortar Team (LM-60D)', poland_mortar_m98: 'Mortar Team (M-98)',
    poland_mortar_wz38: 'Mortar Team (Wz. 38/43)', poland_mortar_2b11: 'Mortar Team (2B11)',
  },
});
