'use strict';

/* ===================== Config ===================== */
const WORLD_W = 20000, WORLD_H = 20000;
const BUILD_RANGE = 520;
const MAX_PLAYER_UNITS = 40;
const MAX_ENEMY_UNITS = 24;
const MAX_FOBS = 5;
const MAX_ENGINEERS = 2;   // engineer squads per team
const FOB_BUILD_TIME = 20; // seconds for an engineer squad to build a FOB
const FOB_ENEMY_GAP = 420; // a FOB must stay this far from enemy buildings
const AI_INCOME_MULT = 0.75;
const GUARD_RADIUS = 260;  // an idle squad does not chase an enemy farther than this from its guard point

const TEAM = {
  player: { main: '#3fa9ff', light: '#a6d9ff', dark: '#194b78', ring: '#7dffb2', glow: 'rgba(63,169,255,' },
  enemy:  { main: '#ff5a5a', light: '#ffb3b3', dark: '#7a2626', ring: '#ff9d85', glow: 'rgba(255,90,90,' },
};

// United States roster. Real equipment names are labels only. All art is drawn in code.
// A squad is one order group: cost, build time, speed, sight range and map radius are shared.
// ROLES below holds the ammo, weapon, movement speed and AI sight of each soldier.
const UNIT_TYPES = {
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
};


// Battle setup: each side picks a country. Only Poland can be picked for now.
const FACTIONS = { poland: { name: 'Poland' } };
// A battle date is a string 'YYYY-MM-DD'. Its range is the range of the date field.
const DATE_MIN = '2000-01-01';
const DATE_MAX = '2099-12-31';
// First date when a unit type is in service. A battle lists only the units in service on its
// date. All Polish units are in service from the start of the date range for now.
const UNIT_FROM = {
  poland_rifle: '2000-01-01', poland_engineer: '2000-01-01',
  poland_mortar_lr: '2000-01-01', poland_mortar_lmp: '2000-01-01', poland_mortar_lmpm: '2000-01-01',
  poland_mortar_lm60c: '2000-01-01', poland_mortar_lm60d: '2000-01-01', poland_mortar_m98: '2000-01-01',
  poland_mortar_wz38: '2000-01-01', poland_mortar_2b11: '2000-01-01',
};
function validDate(s) {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && s >= DATE_MIN && s <= DATE_MAX;
}
function todayIso() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
// 2024-05-08 shows as 2024/5/8.
function dateText(iso) {
  const p = String(iso).split('-');
  return (+p[0]) + '/' + (+p[1]) + '/' + (+p[2]);
}
// True when the unit type is in service on the battle date.
function unitAvailable(type, date) {
  return !UNIT_FROM[type] || date >= UNIT_FROM[type];
}

// One soldier of a Rifle Squad. Each man has his own ammo, weapon, speed, sight and fire rate.
// Infantry have body parts (BODY_PARTS) in place of hit points.
// dmg is damage per shot. vs is a damage multiplier against infantry and buildings.
// falloff is the share of damage lost at full range (0.4 = 60% damage at max range).
// splash is the radius of a small area hit on impact (grenades).
// acc is the hit chance of one shot at short range. It falls with range, hurt arms,
// suppression, a moving target and cover near the target (see shotHitChance).
// mag is the size of one magazine. reload is the time in seconds to load a new magazine.
// ammo is the total rounds a soldier carries: the loaded magazine and his spare rounds.
// Gun data. Each gun lists its calibers, rate of fire (rounds per minute), magazine size,
// effective range (metres), muzzle velocity (m/s) and its armor penetration data.
// pen = published test data: mm of RHA (rolled homogeneous armor, a standard armor steel) per range
// in metres. noArmorPen marks a weapon that cannot hurt armor. armingMin is the arming distance.
const GUNS = {
  grot_c16: {
    name: 'MSBS Grot C16',
    users: 'Polish riflemen, squad leaders, team leaders and mortar crews',
    calibers: ['5.56\u00d745mm NATO'],
    rpm: [700, 900],
    mag: 30,
    effRange: [500, 800],
    muzzleVelocity: 890,
    pen: [{ range: 232, rha: 3.5 }],
    note: 'Standard Polish assault rifle. Its rounds pierce 3.5 mm of steel at 232 m. Past that distance the penetration falls in a straight line to 0 at three times that distance.',
  },
  grot_762n: {
    name: 'MSBS Grot 762N',
    users: 'Polish designated marksmen (Rifle Squad)',
    calibers: ['7.62\u00d751mm NATO'],
    // Semi-automatic rifle: it has a fire mode label and no rate of fire range.
    fireMode: 'Semi-automatic',
    mag: 20,
    effRange: [900, 1000],
    maxRange: 1200,
    muzzleVelocity: 840,
    note: 'Designated marksman rifle (weight about 4.5\u20135.4 kg, barrel 406 mm or 508 mm). It fires one aimed shot at a time at long-range targets.',
  },
  ukm_2000p: {
    name: 'UKM-2000P',
    users: 'Polish machine gunners (Rifle Squad and Engineer Squad)',
    calibers: ['7.62\u00d751mm NATO'],
    rpm: [700, 850],
    practicalRpm: 250,
    mag: 200,
    feed: 'Disintegrating M13 belt, 200 rounds',
    effRange: [1500, 1500],
    muzzleVelocity: 840,
    pen: [{ range: 550, rha: 3.5 }],
    note: 'General-purpose machine gun (weight 8.4 kg, barrel 547 mm). Its rounds pierce about 3.5 mm of mild steel at 550 m. Past that distance the penetration falls in a straight line to 0 at three times that distance.',
  },
  carl_gustaf_m4: {
    name: 'Carl-Gustaf M4',
    users: 'Polish anti-tank gunners (Rifle Squad and Engineer Squad)',
    calibers: ['84 mm (84\u00d7246mmR)'],
    rpm: [6, 6],
    mag: 1,
    effRange: [700, 700],
    muzzleVelocity: 254,
    armingDistance: '5\u20138 m (some sources state 5\u201315 m)',
    armingMin: 5,
    pen: [{ range: 700, rha: 350 }],
    note: '84 mm recoilless rifle (weight 6.6 kg, length 950 mm, about 6 rounds/min). It pierces about 350\u2013400 mm of armor, so it can pierce every armored target in the game. Past 700 m the penetration falls in a straight line to 0 at three times that distance. The round must fly at least its arming distance to work.',
  },
  m72_ec_mk1: {
    name: 'M72 EC Mk 1',
    users: 'Polish assistant anti-tank gunners (Rifle Squad and Engineer Squad)',
    calibers: ['66 mm'],
    // No rpm: the launcher fires one rocket only.
    singleUse: true,
    mag: 1,
    effRange: [20, 350],
    maxRange: 1200,
    muzzleVelocity: 200,
    pen: [{ range: 350, rha: 450 }],
    note: 'Light anti-tank rocket launcher (the US M72 LAW; the M72 EC Mk 1 is the Polish version). Single-use launcher: it fires one rocket and is then thrown away. It pierces about 450 mm of armor, so it can pierce every armored target in the game. Past 350 m the penetration falls in a straight line to 0 at three times that distance.',
  },
  gpbo_40: {
    name: 'GPBO-40',
    users: 'Polish grenadiers and senior sappers (under-barrel launcher on the MSBS Grot C16)',
    calibers: ['40\u00d746mm LV'],
    rpm: [5, 7],
    mag: 1,
    effRange: [50, 430],
    muzzleVelocity: 82,
    lethalRadius: 5,
    noArmorPen: true,
    note: 'Single-shot under-barrel grenade launcher (barrel 250 mm, weight 1.9 kg). Maximum range 430 m. No armor penetration: the grenade does no damage to armored targets (the HQ and the FOB).',
  },
};

// Weapon labels (NGSW program): M7 rifle with M157 fire control optic and suppressor for the
// leaders and riflemen, M250 automatic rifle with the M157 optic and suppressor for the auto
// gunners, M7 with M320 grenade launcher for the grenadiers.
const ROLES = {
  // MSBS Grot C16: 800 rounds/min (cd 0.075 s), 30-round magazine, 5.56x45mm NATO caliber.
  // dmg is set so the damage per second stays close to the old 0.35 s rifle. suppress is lower
  // because each man now fires about 4.7 times more rounds in the same time.
  leader: { name: 'Squad Leader',       weapon: 'MSBS Grot C16', gun: 'grot_c16', ammo: 80,  speed: 96, range: 95,  aggro: 170, dmg: 0.19, cd: 0.075, acc: 0.8, mag: 30, reload: 2.6, suppress: 0.2, vs: { infantry: 1.5, building: 0.5 } },
  tl:     { name: 'Team Leader',        weapon: 'MSBS Grot C16', gun: 'grot_c16', ammo: 80,  speed: 96, range: 105, aggro: 180, dmg: 0.17, cd: 0.075, acc: 0.8, mag: 30, reload: 2.6, suppress: 0.2, vs: { infantry: 1.5, building: 0.5 } },
  rifle:  { name: 'Rifleman',           weapon: 'MSBS Grot C16', gun: 'grot_c16', ammo: 80,  speed: 96, range: 95,  aggro: 170, dmg: 0.17, cd: 0.075, acc: 0.8, mag: 30, reload: 2.6, suppress: 0.2, vs: { infantry: 1.5, building: 0.5 } },
  auto:   { name: 'Automatic Rifleman', weapon: 'M250 automatic rifle, M157 optic, suppressor', ammo: 160, speed: 88, range: 105, aggro: 185, dmg: 0.6, cd: 0.18, acc: 0.52, mag: 100, reload: 4.5, falloff: 0.4, suppress: 2.2, vs: { infantry: 1.4, building: 0.4 } },
  // Polish machine gunner: UKM-2000P, about 850 rounds/min (cd 0.07 s), 200-round M13 belt.
  // dmg and suppress are set so DPS and suppression stay close to the old 0.18 s automatic rifle.
  pl_auto: { name: 'Machine Gunner', weapon: 'UKM-2000P', gun: 'ukm_2000p', ammo: 400, speed: 88, range: 105, aggro: 185, dmg: 0.24, cd: 0.07, acc: 0.52, mag: 200, reload: 5.0, falloff: 0.4, suppress: 0.85, vs: { infantry: 1.4, building: 0.4 } },
  gren:   { name: 'Grenadier',          weapon: 'M7 rifle, M320 launcher', ammo: 40,  speed: 92, range: 100, aggro: 170, dmg: 1.0, cd: 0.55, acc: 0.74, mag: 1, reload: 2.2, splash: 26, vs: { infantry: 1.2, building: 1.2 } },
  // Polish grenadier: MSBS Grot C16 with the GPBO-40 under-barrel launcher.
  // 6 rounds/min (cd 10 s), single-shot, 5 m lethal radius, no armor penetration.
  pl_gren: { name: 'Grenadier',        weapon: 'MSBS Grot C16 + GPBO-40', gun: 'gpbo_40', ammo: 40, speed: 92, range: 100, aggro: 170, dmg: 1.0, cd: 10, acc: 0.74, mag: 1, reload: 2.0, splash: 5, vs: { infantry: 1.2, building: 1.2 } },
  eng:    { name: 'Combat Engineer',    weapon: 'M4A1 Carbine', ammo: 60, speed: 106, range: 82, aggro: 145, dmg: 0.65, cd: 0.38, acc: 0.76, mag: 30, reload: 2.4, vs: { infantry: 1.4, building: 0.5 } },
  // Engineer Squad roles: carbines, M249 SAW and M320 launchers. A little weaker than the Rifle Squad.
  e_leader: { name: 'Squad Leader',       weapon: 'M4A1 Carbine', ammo: 60,  speed: 102, range: 85,  aggro: 160, dmg: 0.75, cd: 0.36, acc: 0.78, mag: 30, reload: 2.4, vs: { infantry: 1.4, building: 0.5 } },
  e_tl:     { name: 'Team Leader',        weapon: 'M4A1 Carbine', ammo: 60,  speed: 102, range: 90,  aggro: 170, dmg: 0.7,  cd: 0.36, acc: 0.78, mag: 30, reload: 2.4, vs: { infantry: 1.4, building: 0.5 } },
  e_auto:   { name: 'Automatic Rifleman', weapon: 'M249 SAW',      ammo: 160, speed: 94,  range: 100, aggro: 175, dmg: 0.55, cd: 0.18, acc: 0.5, mag: 100, reload: 4.5, falloff: 0.4, suppress: 2.2, vs: { infantry: 1.35, building: 0.4 } },
  e_gren:   { name: 'Grenadier',          weapon: 'M4A1 Carbine, M320 launcher', ammo: 40, speed: 98, range: 95, aggro: 160, dmg: 0.9, cd: 0.58, acc: 0.72, mag: 1, reload: 2.2, splash: 26, vs: { infantry: 1.2, building: 1.1 } },
  // Polish mortar team crew. Each man carries a rifle for close fight or for when the mortar is left.
  m_leader: { name: 'Mortar Commander',    weapon: 'MSBS Grot C16', gun: 'grot_c16', ammo: 80, speed: 96, range: 95, aggro: 170, dmg: 0.19, cd: 0.075, acc: 0.8, mag: 30, reload: 2.6, suppress: 0.2, vs: { infantry: 1.5, building: 0.5 } },
  m_gunner: { name: 'Mortar Gunner',       weapon: 'MSBS Grot C16', gun: 'grot_c16', ammo: 60, speed: 90, range: 90, aggro: 160, dmg: 0.14, cd: 0.075, acc: 0.72, mag: 30, reload: 2.6, suppress: 0.2, vs: { infantry: 1.4, building: 0.5 } },
  m_assist: { name: 'Assistant Gunner',    weapon: 'MSBS Grot C16', gun: 'grot_c16', ammo: 80, speed: 96, range: 95, aggro: 170, dmg: 0.17, cd: 0.075, acc: 0.8, mag: 30, reload: 2.6, suppress: 0.2, vs: { infantry: 1.5, building: 0.5 } },
  m_loader: { name: 'Loader',              weapon: 'MSBS Grot C16', gun: 'grot_c16', ammo: 80, speed: 96, range: 95, aggro: 170, dmg: 0.17, cd: 0.075, acc: 0.8, mag: 30, reload: 2.6, suppress: 0.2, vs: { infantry: 1.5, building: 0.5 } },
  m_ammo:   { name: 'Ammunition Bearer',   weapon: 'MSBS Grot C16', gun: 'grot_c16', ammo: 80, speed: 96, range: 95, aggro: 170, dmg: 0.17, cd: 0.075, acc: 0.8, mag: 30, reload: 2.6, suppress: 0.2, vs: { infantry: 1.5, building: 0.5 } },
  // Stryker ICV RWS gunners. One crew member drives and fires the remote weapon station.
  rws_m2:   { name: 'RWS Gunner', weapon: 'M2HB .50 cal (Protector M151 RWS)', hp: 360, ammo: 600, speed: 100, range: 130, aggro: 240, dmg: 2.0, cd: 0.11, falloff: 0.3, vs: { infantry: 1.4, building: 0.9 } },
  rws_mk19: { name: 'RWS Gunner', weapon: 'Mk 19 40 mm launcher (Protector M151 RWS)', hp: 360, ammo: 120, speed: 100, range: 120, aggro: 220, dmg: 4.0, cd: 0.55, splash: 34, vs: { infantry: 1.3, building: 1.2 } },
  rws_m240: { name: 'RWS Gunner', weapon: 'M240B 7.62 mm MG (Protector M151 RWS)', hp: 360, ammo: 700, speed: 100, range: 115, aggro: 210, dmg: 1.2, cd: 0.12, falloff: 0.35, vs: { infantry: 1.45, building: 0.55 } },
  mgs_105: { name: 'Gunner', weapon: 'M68A2 105 mm cannon', hp: 400, ammo: 30, speed: 90, range: 160, aggro: 260, dmg: 12, cd: 3.0, splash: 24, vs: { infantry: 1.0, building: 2.0 } },
  mortar_120: { name: 'Gunner', weapon: 'RMS6L 120 mm mortar', hp: 360, ammo: 40, speed: 90, range: 220, aggro: 280, dmg: 10, cd: 4.0, splash: 45, vs: { infantry: 1.2, building: 1.8 } },
  tow: { name: 'Gunner', weapon: 'BGM-71 TOW launcher', hp: 360, ammo: 10, speed: 95, range: 250, aggro: 300, dmg: 20, cd: 6.0, splash: 12, vs: { infantry: 0.8, building: 2.5 } },
  dragoon_30: { name: 'Gunner', weapon: '30 mm autocannon', hp: 360, ammo: 200, speed: 100, range: 140, aggro: 230, dmg: 2.5, cd: 0.4, falloff: 0.2, vs: { infantry: 1.3, building: 1.0 } },
  abrams_120: { name: 'Gunner', weapon: 'M256 120 mm smoothbore cannon', hp: 1150, ammo: 40, speed: 80, range: 180, aggro: 300, dmg: 18, cd: 4.0, splash: 28, vs: { infantry: 1.0, building: 2.5 } },
  booker_105: { name: 'Gunner', weapon: 'M35 105 mm cannon', hp: 600, ammo: 30, speed: 90, range: 170, aggro: 280, dmg: 14, cd: 3.5, splash: 24, vs: { infantry: 1.0, building: 2.0 } },
  bradley_25: { name: 'Gunner', weapon: 'M242 25 mm Bushmaster', hp: 600, ammo: 300, speed: 90, range: 150, aggro: 250, dmg: 1.6, cd: 0.2, falloff: 0.25, vs: { infantry: 1.3, building: 0.8 } },
  paladin_155: { name: 'Gunner', weapon: 'M185 155 mm howitzer', hp: 420, ammo: 30, speed: 65, range: 300, aggro: 350, dmg: 25, cd: 6.0, splash: 50, vs: { infantry: 1.2, building: 3.0 } },
  m119_105: { name: 'Gunner', weapon: 'M20A1 105 mm howitzer', hp: 200, ammo: 40, speed: 40, range: 250, aggro: 300, dmg: 18, cd: 5.0, splash: 40, vs: { infantry: 1.2, building: 2.5 } },
  m777_155: { name: 'Gunner', weapon: 'M777 155 mm howitzer', hp: 220, ammo: 40, speed: 40, range: 320, aggro: 360, dmg: 22, cd: 6.0, splash: 45, vs: { infantry: 1.2, building: 3.0 } },
  mlrs_rocket: { name: 'Gunner', weapon: 'M26/M31 rocket pod', hp: 450, ammo: 12, speed: 60, range: 400, aggro: 450, dmg: 35, cd: 8.0, splash: 60, vs: { infantry: 1.5, building: 4.0 } },
  m224_60: { name: 'Gunner', weapon: 'M224 60 mm mortar', hp: 120, ammo: 40, speed: 40, range: 150, aggro: 200, dmg: 6, cd: 3.0, splash: 25, vs: { infantry: 1.2, building: 1.5 } },
  m252_81: { name: 'Gunner', weapon: 'M252 81 mm mortar', hp: 150, ammo: 40, speed: 40, range: 190, aggro: 250, dmg: 9, cd: 3.5, splash: 38, vs: { infantry: 1.2, building: 1.8 } },
  cardom_81: { name: 'Gunner', weapon: 'Cardom 81 mm mortar', hp: 180, ammo: 40, speed: 40, range: 190, aggro: 250, dmg: 9, cd: 3.5, splash: 38, vs: { infantry: 1.2, building: 1.8 } },
  cardom_120: { name: 'Gunner', weapon: 'Cardom 120 mm mortar', hp: 200, ammo: 30, speed: 40, range: 230, aggro: 290, dmg: 12, cd: 4.5, splash: 50, vs: { infantry: 1.2, building: 2.0 } },
  m120_120: { name: 'Gunner', weapon: 'M120 120 mm mortar', hp: 180, ammo: 30, speed: 40, range: 220, aggro: 280, dmg: 11, cd: 4.0, splash: 48, vs: { infantry: 1.2, building: 1.8 } },
  acv_30: { name: 'Gunner', weapon: 'Mk44 30 mm cannon', hp: 440, ammo: 200, speed: 90, range: 160, aggro: 260, dmg: 2.0, cd: 0.25, falloff: 0.3, vs: { infantry: 1.3, building: 0.9 } },
  tank_125: { name: 'Gunner', weapon: '125 mm smoothbore cannon', hp: 1100, ammo: 40, speed: 80, range: 180, aggro: 300, dmg: 18, cd: 4.0, splash: 28, vs: { infantry: 1.0, building: 2.5 } },
  tank_115: { name: 'Gunner', weapon: '115 mm cannon', hp: 700, ammo: 40, speed: 70, range: 170, aggro: 290, dmg: 16, cd: 4.0, splash: 26, vs: { infantry: 1.0, building: 2.5 } },
  tank_100: { name: 'Gunner', weapon: '100 mm cannon', hp: 650, ammo: 43, speed: 70, range: 170, aggro: 280, dmg: 14, cd: 4.5, splash: 24, vs: { infantry: 1.0, building: 2.0 } },
  bcl_90: { name: 'Gunner', weapon: '90 mm cannon', hp: 320, ammo: 30, speed: 80, range: 160, aggro: 250, dmg: 12, cd: 4.0, splash: 30, vs: { infantry: 1.0, building: 2.0 } },
  kornet_em: { name: 'Gunner', weapon: 'Kornet-EM ATGM', hp: 250, ammo: 8, speed: 95, range: 300, aggro: 350, dmg: 24, cd: 6.5, splash: 14, vs: { infantry: 0.8, building: 3.0 } },
  konkurs: { name: 'Gunner', weapon: '9M113 Konkurs', hp: 220, ammo: 8, speed: 95, range: 250, aggro: 300, dmg: 20, cd: 6.0, splash: 12, vs: { infantry: 0.8, building: 2.5 } },
  barq: { name: 'Gunner', weapon: 'Barq ATGM', hp: 300, ammo: 2, speed: 95, range: 260, aggro: 310, dmg: 22, cd: 7.0, splash: 14, vs: { infantry: 0.8, building: 3.0 } },
  plz45_155: { name: 'Gunner', weapon: 'PLZ-45 155 mm howitzer', hp: 400, ammo: 30, speed: 60, range: 300, aggro: 350, dmg: 22, cd: 6.0, splash: 45, vs: { infantry: 1.2, building: 3.0 } },
  gvozdika_122: { name: 'Gunner', weapon: '2S1 Gvozdika 122 mm', hp: 320, ammo: 40, speed: 60, range: 250, aggro: 300, dmg: 18, cd: 5.0, splash: 40, vs: { infantry: 1.2, building: 2.5 } },
  akatsiya_152: { name: 'Gunner', weapon: '2S3 Akatsiya 152 mm', hp: 380, ammo: 30, speed: 55, range: 300, aggro: 350, dmg: 22, cd: 6.0, splash: 45, vs: { infantry: 1.2, building: 3.0 } },
  d44_85: { name: 'Gunner', weapon: 'D-44 85 mm', hp: 180, ammo: 40, speed: 40, range: 180, aggro: 240, dmg: 12, cd: 4.0, splash: 28, vs: { infantry: 1.2, building: 2.0 } },
  mt12_100: { name: 'Gunner', weapon: 'MT-12 100 mm', hp: 200, ammo: 40, speed: 40, range: 200, aggro: 260, dmg: 14, cd: 4.5, splash: 30, vs: { infantry: 1.2, building: 2.0 } },
  d30_122: { name: 'Gunner', weapon: 'D-30 122 mm', hp: 180, ammo: 40, speed: 40, range: 250, aggro: 300, dmg: 18, cd: 5.0, splash: 40, vs: { infantry: 1.2, building: 2.5 } },
  m30_122: { name: 'Gunner', weapon: 'M-30 122 mm', hp: 180, ammo: 40, speed: 40, range: 250, aggro: 300, dmg: 18, cd: 5.0, splash: 40, vs: { infantry: 1.2, building: 2.5 } },
  m1931_152: { name: 'Gunner', weapon: 'M-1931/37 152 mm', hp: 200, ammo: 30, speed: 40, range: 300, aggro: 350, dmg: 22, cd: 6.0, splash: 45, vs: { infantry: 1.2, building: 3.0 } },
  d74_122: { name: 'Gunner', weapon: 'D-74 122 mm', hp: 180, ammo: 40, speed: 40, range: 250, aggro: 300, dmg: 18, cd: 5.0, splash: 40, vs: { infantry: 1.2, building: 2.5 } },
  m46_130: { name: 'Gunner', weapon: 'M-46 130 mm', hp: 200, ammo: 35, speed: 40, range: 280, aggro: 330, dmg: 20, cd: 5.5, splash: 42, vs: { infantry: 1.2, building: 2.5 } },
  ml20_152: { name: 'Gunner', weapon: 'ML-20 152 mm', hp: 200, ammo: 30, speed: 40, range: 300, aggro: 350, dmg: 22, cd: 6.0, splash: 45, vs: { infantry: 1.2, building: 3.0 } },
  wa021_155: { name: 'Gunner', weapon: 'WA-021 155 mm', hp: 350, ammo: 30, speed: 55, range: 300, aggro: 350, dmg: 22, cd: 6.0, splash: 45, vs: { infantry: 1.2, building: 3.0 } },
};

// Body parts replace hit points for infantry. Each hit strikes one part and adds damage to it.
// A part is hurt after the first hit. When damage reaches its limit, the part is broken.
// A broken head or torso kills the soldier. A broken arm stops his fire. A broken leg slows him.
// Vehicle crews keep their hull hit points.
const BODY_PARTS = {
  head:  { name: 'Head',      limit: 2, weight: 6,  vital: true },
  torso: { name: 'Torso',     limit: 6, weight: 34, vital: true },
  armL:  { name: 'Left arm',  limit: 4, weight: 10 },
  armR:  { name: 'Right arm', limit: 4, weight: 10 },
  legL:  { name: 'Left leg',  limit: 5, weight: 20 },
  legR:  { name: 'Right leg', limit: 5, weight: 20 },
};
const BODY_PART_KEYS = ['head', 'torso', 'armL', 'armR', 'legL', 'legR'];

// Wounds and bleeding. A hurt body part bleeds. A bleeding part gets worse over time: its damage
// grows at BLEED_RATE points per second until it reaches the limit and breaks. A broken arm or
// leg stops its bleeding. Each bleeding part also costs blood: at 0 blood the soldier dies from
// blood loss, even when no vital part is broken. Field aid stops the bleeding of all his parts.
const BLEED_RATE = { head: 0.035, torso: 0.08, armL: 0.06, armR: 0.06, legL: 0.07, legR: 0.07 };
const BLEED_BLOOD = 0.9;  // blood points lost per second for each bleeding part
const BLOOD_MAX = 100;    // blood points; at 0 the soldier dies from blood loss
const DRESSINGS = 2;      // field dressings each soldier carries
const AID_TIME = 6;       // seconds to bandage his own wounds
const BUDDY_TIME = 4;     // seconds when a squadmate helps
const AID_RADIUS = 18;    // metres: a helper must stand this close

// Suppression and morale. A bullet that lands close to a soldier builds his pressure. Near rounds
// from many rifles, and much more from automatic fire, pin him: he keeps his head down, shoots
// less often and moves slower. A squad with half or more of its men pinned holds its ground. A
// squad that has lost half or more of its men falls back away from the enemy for a time.
const SUPPRESS_RADIUS = 24;  // metres: a round that lands this close shakes a soldier
const SUPPRESS_ROUND = 0.16; // pressure from one near round of a rifle; an automatic rifle adds more
const SUPPRESS_PIN = 3;      // seconds a pinned soldier keeps his head down after the trigger
const SUPPRESS_RECOVER = 2;  // seconds to shed full pressure after the fire stops
const SUPPRESS_MOVE = 0.6;   // move speed factor of a pinned soldier
const SUPPRESS_FIRE = 1.8;   // fire cooldown factor of a pinned soldier
const FALLBACK_SHARE = 0.5;  // a squad that loses this share of its table falls back
const FALLBACK_TIME = 12;    // seconds a broken squad keeps moving away from the enemy
const FALLBACK_DIST = 130;   // metres a broken squad tries to put between itself and the enemy

// Two buildings: the HQ (fixed, cannot be built) and the FOB (forward base, buildable).
const BUILDING_TYPES = {
  // armor is the protection in mm of RHA (rolled homogeneous armor). A bullet that cannot pierce it does no damage.
  hq:  { name: 'HQ',  cost: 0,   hp: 1600, radius: 36, income: 20, ammo: 1400, ammoCap: 3000, armor: 6, desc: 'Your headquarters. It gives money and ammo and is the default rally point. Lose it and you lose the game.' },
  fob: { name: 'FOB', cost: 250, hp: 500,  radius: 24, income: 12, ammo: 0,   ammoCap: 1500, armor: 3, desc: 'Forward Operating Base. It gives money and stores ammo. It goes only in a farm, and an Engineer Squad builds it in 20 s. Set it as a rally point to bring new units to the front.' },
};
// Supply rules. Supply trucks bring manpower and ammo to the HQ. Ammo trucks take ammo from the HQ to the FOBs.
const SUPPLY = {
  interval: 8,      // seconds between supply truck dispatches
  manpower: 25,     // manpower per supply truck
  ammo: 700,        // ammo per supply truck
  mpCap: 300,       // manpower storage limit
  ammoCarry: 600,   // ammo one ammo truck can carry
  fobNeed: 0.6,     // a FOB asks for ammo when its store is below this share
  ammoMin: 200,     // the HQ keeps this much before it sends an ammo truck
  ammoTruckMax: 2,  // ammo trucks on the road per team
};
const TRUCK_SPEED = 120;

const SHOTS = {
  bullet: { speed: 800, width: 2, len: 12, color: '#ffe08a' },
};

/* ===================== DOM ===================== */
const canvas = document.getElementById('game');
let ctx = canvas.getContext('2d');
const mini = document.getElementById('minimap');
const mctx = mini.getContext('2d');
const els = {
  credits: document.getElementById('credits'),
  income: document.getElementById('income'),
  manpower: document.getElementById('manpower'),
  ammo: document.getElementById('ammo'),
  army: document.getElementById('army'),
  selinfo: document.getElementById('selinfo'),
  toast: document.getElementById('toast'),
  overlay: document.getElementById('overlay'),
  overTitle: document.getElementById('overTitle'),
  overText: document.getElementById('overText'),
  againBtn: document.getElementById('againBtn'),
  overMenuBtn: document.getElementById('overMenuBtn'),
  menu: document.getElementById('menu'),
  viewMain: document.getElementById('viewMain'),
  viewSkirmish: document.getElementById('viewSkirmish'),
  viewSetup: document.getElementById('viewSetup'),
  setupPlayer: document.getElementById('setupPlayer'),
  setupEnemy: document.getElementById('setupEnemy'),
  setupStart: document.getElementById('setupStart'),
  setupStartNote: document.getElementById('setupStartNote'),
  matchInfo: document.getElementById('matchInfo'),
  viewSaves: document.getElementById('viewSaves'),
  viewSettings: document.getElementById('viewSettings'),
  mContinue: document.getElementById('mContinue'),
  mContinueNote: document.getElementById('mContinueNote'),
  mMultiplayer: document.getElementById('mMultiplayer'),
  mSkirmish: document.getElementById('mSkirmish'),
  mSaves: document.getElementById('mSaves'),
  mSettings: document.getElementById('mSettings'),
  campaignList: document.getElementById('campaignList'),
  savesTitle: document.getElementById('savesTitle'),
  savesSub: document.getElementById('savesSub'),
  savesList: document.getElementById('savesList'),
  setPan: document.getElementById('setPan'),
  setPanVal: document.getElementById('setPanVal'),
  setInvertPan: document.getElementById('setInvertPan'),
  setEffects: document.getElementById('setEffects'),
  setBars: document.getElementById('setBars'),
  pauseBtn: document.getElementById('pauseBtn'),
  saveBtn: document.getElementById('saveBtn'),
  menuBtn: document.getElementById('menuBtn'),
  zoomSlider: document.getElementById('zoomSlider'),
  goalbar: document.getElementById('goalbar'),
  setSound: document.getElementById('setSound'),
  mHelp: document.getElementById('mHelp'),
  viewHelp: document.getElementById('viewHelp'),
  mIntel: document.getElementById('mIntel'),
  viewIntel: document.getElementById('viewIntel'),
};

/* ===================== State ===================== */
let state;
let toastTimer = 0;
let touch = null;
const tipQueue = [];   // short tips that wait for the current toast to end

/* ===================== Small helpers ===================== */
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function rand(a, b) { return a + Math.random() * (b - a); }
function edgeDist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y) - b.radius; }

function screenToWorld(sx, sy) {
  const c = state.cam;
  return { x: c.x + sx / c.zoom, y: c.y + sy / c.zoom };
}

function toast(msg) {
  els.toast.textContent = msg;
  els.toast.style.opacity = '1';
  toastTimer = 1.8;
}

function isTouch() {
  return !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
}

/* ===================== Sound ===================== */
// All sounds are made in code with the Web Audio API. No audio files are loaded.
// Sound starts on the first click, tap or key press, as web browsers require.
const audio = { ctx: null, master: null, noise: null, lastShot: 0, lastBoom: 0 };

function initAudio() {
  if (audio.ctx) return audio.ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try {
    const c = new AC();
    audio.ctx = c;
    audio.master = c.createGain();
    audio.master.gain.value = 0.55;
    audio.master.connect(c.destination);
    // One second of white noise, shared by all gun and blast sounds.
    const buf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    audio.noise = buf;
  } catch (e) { audio.ctx = null; audio.master = null; audio.noise = null; }
  return audio.ctx;
}

function unlockAudio() {
  const c = initAudio();
  if (!c) return;
  if (c.state === 'suspended') {
    try { const p = c.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* no audio */ }
  }
}

// Sound level for a point on the map: full near the middle of the view, zero outside the view.
// Leave x out for sounds with no place on the map (menus, chimes).
function sfxGain(x, y) {
  if (!settings.sound) return 0;
  const c = audio.ctx;
  if (!c || c.state !== 'running') return 0;
  if (x == null) return 1;
  const cam = state.cam, vw = canvas.clientWidth / cam.zoom, vh = canvas.clientHeight / cam.zoom;
  const d = Math.hypot(x - (cam.x + vw / 2), y - (cam.y + vh / 2));
  const reach = Math.max(vw, vh) * 0.75 + 300;
  return clamp(1 - d / reach, 0, 1);
}

// Short burst of filtered noise: gun shots and blasts.
function noiseBurst(dur, gain, freq, q, type, slideTo) {
  const c = audio.ctx, t = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = audio.noise;
  src.playbackRate.value = 0.85 + Math.random() * 0.3;
  const f = c.createBiquadFilter();
  f.type = type || 'bandpass'; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (slideTo) f.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(audio.master);
  const off = Math.random() * Math.max(0.01, 0.99 - dur);
  src.start(t, off, dur + 0.02);
  src.onended = () => { try { src.disconnect(); f.disconnect(); g.disconnect(); } catch (e) { /* done */ } };
}

// A tone with a quick attack and a fade: chimes and UI ticks.
function beep(freq, dur, gain, type, at, toFreq) {
  const c = audio.ctx, t = c.currentTime + (at || 0);
  const o = c.createOscillator();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, t);
  if (toFreq) o.frequency.exponentialRampToValueAtTime(toFreq, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(audio.master);
  o.start(t); o.stop(t + dur + 0.03);
  o.onended = () => { try { o.disconnect(); g.disconnect(); } catch (e) { /* done */ } };
}

// One shot from one soldier. The automatic rifleman sounds heavier than the M7 riflemen.
function sfxShot(x, y, role) {
  const g = sfxGain(x, y);
  if (g <= 0.02) return;
  const c = audio.ctx, now = c.currentTime;
  if (now - audio.lastShot < 0.035) return;
  audio.lastShot = now;
  if (role === 'rws_m2') {
    noiseBurst(0.1, 0.42 * g, 520, 0.8);
    beep(95, 0.09, 0.16 * g, 'triangle', 0, 40);
  } else if (role === 'rws_mk19') {
    noiseBurst(0.14, 0.42 * g, 380, 1.0);
    beep(80, 0.14, 0.20 * g, 'triangle', 0, 35);
  } else if (role === 'rws_m240') {
    noiseBurst(0.07, 0.32 * g, 760, 0.9);
    beep(130, 0.06, 0.10 * g, 'triangle', 0, 55);
  } else if (role === 'mgs_105') {
    noiseBurst(0.35, 0.55 * g, 180, 0.6);
    beep(60, 0.25, 0.30 * g, 'sawtooth', 0, 25);
  } else if (role === 'mortar_120') {
    noiseBurst(0.4, 0.5 * g, 160, 0.5);
    beep(50, 0.3, 0.25 * g, 'sine', 0, 20);
  } else if (role === 'm224_60' || role === 'm252_81' || role === 'cardom_81') {
    noiseBurst(0.3, 0.4 * g, 180, 0.5);
    beep(55, 0.25, 0.2 * g, 'sine', 0, 18);
  } else if (role === 'cardom_120' || role === 'm120_120') {
    noiseBurst(0.4, 0.5 * g, 160, 0.5);
    beep(50, 0.3, 0.25 * g, 'sine', 0, 20);
  } else if (role === 'tow') {
    noiseBurst(0.12, 0.35 * g, 400, 0.9);
    beep(220, 0.18, 0.18 * g, 'square', 0, 90);
  } else if (role === 'dragoon_30') {
    noiseBurst(0.08, 0.34 * g, 620, 0.9);
    beep(110, 0.07, 0.12 * g, 'triangle', 0, 45);
  } else if (role === 'abrams_120') {
    noiseBurst(0.5, 0.6 * g, 140, 0.5);
    beep(45, 0.35, 0.35 * g, 'sawtooth', 0, 18);
  } else if (role === 'booker_105') {
    noiseBurst(0.4, 0.5 * g, 170, 0.6);
    beep(55, 0.3, 0.28 * g, 'sawtooth', 0, 22);
  } else if (role === 'bradley_25') {
    noiseBurst(0.07, 0.32 * g, 700, 0.85);
    beep(140, 0.05, 0.10 * g, 'triangle', 0, 50);
  } else if (role === 'acv_30') {
    noiseBurst(0.08, 0.34 * g, 650, 0.85);
    beep(135, 0.05, 0.11 * g, 'triangle', 0, 45);
  } else if (role === 'bcl_90') {
    noiseBurst(0.35, 0.45 * g, 200, 0.55);
    beep(60, 0.25, 0.22 * g, 'sawtooth', 0, 16);
  } else if (role === 'barq') {
    noiseBurst(0.2, 0.4 * g, 300, 0.7);
    beep(180, 0.15, 0.15 * g, 'square', 0, 80);
  } else if (role === 'kornet_em' || role === 'konkurs') {
    noiseBurst(0.2, 0.4 * g, 300, 0.7);
    beep(180, 0.15, 0.15 * g, 'square', 0, 80);
  } else if (role === 'plz45_155' || role === 'gvozdika_122' || role === 'akatsiya_152' || role === 'd44_85' || role === 'mt12_100' || role === 'd30_122' || role === 'm30_122' || role === 'm1931_152' || role === 'd74_122' || role === 'm46_130' || role === 'ml20_152' || role === 'wa021_155') {
    noiseBurst(0.45, 0.55 * g, 120, 0.6);
    beep(55, 0.3, 0.28 * g, 'sawtooth', 0, 16);
  } else if (role === 'tank_125' || role === 'tank_115' || role === 'tank_100') {
    noiseBurst(0.5, 0.6 * g, 140, 0.5);
    beep(45, 0.35, 0.35 * g, 'sawtooth', 0, 18);
  } else if (role === 'paladin_155' || role === 'm777_155') {
    noiseBurst(0.7, 0.7 * g, 90, 0.7);
    beep(38, 0.45, 0.4 * g, 'sawtooth', 0, 12);
  } else if (role === 'm119_105') {
    noiseBurst(0.5, 0.55 * g, 120, 0.65);
    beep(48, 0.35, 0.3 * g, 'sawtooth', 0, 14);
  } else if (role === 'mlrs_rocket') {
    noiseBurst(0.8, 0.8 * g, 80, 0.9);
    beep(32, 0.5, 0.45 * g, 'sawtooth', 0, 10);
  } else if (role === 'auto' || role === 'e_auto' || role === 'pl_auto') {
    noiseBurst(0.075, 0.34 * g, 900, 0.9);
    beep(150, 0.06, 0.10 * g, 'triangle', 0, 60);
  } else if (role === 'gren' || role === 'e_gren' || role === 'pl_gren') {
    noiseBurst(0.11, 0.34 * g, 620, 1.1);
    beep(105, 0.12, 0.16 * g, 'triangle', 0, 45);
  } else {
    noiseBurst(0.06, 0.28 * g, 1900 + Math.random() * 500, 0.8);
    beep(190, 0.045, 0.07 * g, 'triangle', 0, 80);
  }
}

function sfxExplosion(x, y, r) {
  const g = sfxGain(x, y);
  if (g <= 0.02) return;
  const c = audio.ctx, now = c.currentTime;
  if (now - audio.lastBoom < 0.06) return;
  audio.lastBoom = now;
  const size = clamp(r / 40, 0.6, 1.6);
  noiseBurst(0.45 * size, 0.5 * g, 340, 0.7, 'lowpass', 70);
  beep(110, 0.4 * size, 0.3 * g, 'sine', 0, 32);
}

function sfxOrder() { if (sfxGain() > 0) beep(620, 0.05, 0.09, 'square', 0, 780); }
function sfxReady() { if (sfxGain() > 0) { beep(520, 0.09, 0.10, 'triangle'); beep(780, 0.12, 0.10, 'triangle', 0.09); } }
function sfxBuild() { if (sfxGain() > 0) { beep(170, 0.14, 0.22, 'triangle', 0, 70); beep(660, 0.08, 0.08, 'triangle', 0.13); } }
function sfxDeliver(role) {
  if (sfxGain() <= 0) return;
  if (role === 'ammo') beep(430, 0.1, 0.09, 'triangle');
  else { beep(660, 0.08, 0.09, 'sine'); beep(880, 0.12, 0.09, 'sine', 0.08); }
}
function sfxEnd(win) {
  if (sfxGain() <= 0) return;
  const notes = win ? [523, 659, 784, 1047] : [392, 330, 262, 196];
  notes.forEach((f, i) => beep(f, 0.28, 0.16, 'triangle', i * 0.16));
}
function sfxAlert() { if (sfxGain() > 0) { beep(880, 0.09, 0.10, 'square'); beep(880, 0.09, 0.10, 'square', 0.14); } }

function incomeRate(team) {
  let sum = 0;
  for (const b of state.buildings) {
    if (b.dead || b.team !== team) continue;
    sum += BUILDING_TYPES[b.type].income || 0;
  }
  if (team !== 'enemy') return sum;
  const mult = state.ai && typeof state.ai.incomeMult === 'number' ? state.ai.incomeMult : AI_INCOME_MULT;
  return sum * mult;
}

function countArmy(team) {
  let n = 0;
  for (const u of state.units) if (!u.dead && u.team === team) n++;
  return n;
}

function queuedCount(team) {
  return state.prod[team].queue.length;
}

/* ===================== Body parts ===================== */
// A fresh set of body parts. Damage on each part starts at 0.
function freshParts() {
  return { head: 0, torso: 0, armL: 0, armR: 0, legL: 0, legR: 0 };
}

// State of one body part: 0 = OK, 1 = hurt, 2 = broken.
function partState(m, key) {
  const d = (m.parts && m.parts[key]) || 0;
  return d >= BODY_PARTS[key].limit ? 2 : d > 0 ? 1 : 0;
}

// Pick the body part that a hit strikes. The torso is the most likely, the head the least likely.
function hitBodyPart() {
  let r = Math.random() * 100;
  for (const key of BODY_PART_KEYS) {
    r -= BODY_PARTS[key].weight;
    if (r < 0) return key;
  }
  return 'torso';
}

// Value of one living infantry soldier for the squad bar and the target picker.
function memberCondition(m) {
  let c = 1;
  for (const key of BODY_PART_KEYS) {
    const s = partState(m, key);
    if (s === 1) c -= 0.08;
    else if (s === 2) c -= 0.2;
  }
  return Math.max(0.1, c);
}

// Cold words for a soldier's body parts: hurt parts and broken parts.
function bodyText(m) {
  const broken = [], hurt = [];
  for (const key of BODY_PART_KEYS) {
    const s = partState(m, key);
    if (s === 2) broken.push(BODY_PARTS[key].name);
    else if (s === 1) hurt.push(BODY_PARTS[key].name);
  }
  if (broken.length) return 'Broken: ' + broken.join(', ');
  if (hurt.length) return 'Hurt: ' + hurt.join(', ');
  return 'Body: OK';
}

// A broken arm stops his fire. A hurt arm slows his fire.
function armBroken(m) {
  return partState(m, 'armL') === 2 || partState(m, 'armR') === 2;
}
function armFireFactor(m) {
  return 1 + 0.3 * ((partState(m, 'armL') === 1 ? 1 : 0) + (partState(m, 'armR') === 1 ? 1 : 0));
}
// Hurt legs slow him. Broken legs slow him more.
function legSpeedFactor(m) {
  let f = 1;
  for (const key of ['legL', 'legR']) {
    const s = partState(m, key);
    if (s === 1) f *= 0.75;
    else if (s === 2) f *= 0.35;
  }
  return f;
}
// A soldier pulls back when his head is hurt, his torso is badly hurt, or both legs are broken.
function soldierShaken(m) {
  if (partState(m, 'head') > 0) return true;
  if ((m.parts.torso || 0) >= BODY_PARTS.torso.limit * 0.6) return true;
  return partState(m, 'legL') === 2 && partState(m, 'legR') === 2;
}

// Bleeding state of a fresh soldier: no part bleeds.
function freshBleed() {
  return { head: false, torso: false, armL: false, armR: false, legL: false, legR: false };
}
// True when at least one body part of the soldier bleeds.
function isBleeding(m) {
  if (!m.bleed) return false;
  for (const key of BODY_PART_KEYS) if (m.bleed[key]) return true;
  return false;
}
// Stop all field aid that involves this soldier: his own treatment and a soldier he helps.
function clearAid(m) {
  if (m.treatBy) m.treatBy.treating = null;
  m.treatBy = null; m.treat = 0;
  if (m.treating) { m.treating.treat = 0; m.treating.treatBy = null; m.treating = null; }
}
// End the treatment of a wounded soldier. When done, all his parts stop bleeding and the
// soldier (or the helper) uses one field dressing.
function endAid(m, done) {
  const helper = m.treatBy;
  clearAid(m);
  if (!done) return;
  for (const key of BODY_PART_KEYS) m.bleed[key] = false;
  const who = helper || m;
  who.aid = Math.max(0, (who.aid || 0) - 1);
}
// A wounded soldier starts field aid when he has no target, no enemy in sight and is not
// under fire. A free squadmate with a dressing and no enemy in sight helps: the aid is faster.
function startAid(m) {
  if (m.treat > 0 || !(m.aid > 0) || !isBleeding(m) || m.target || m.suppressed > 0) return false;
  if (findTarget(m, ROLES[m.role].aggro)) return false;
  const sq = m.squad;
  let helper = null;
  if (sq && !UNIT_TYPES[sq.type].vehicle) {
    for (const o of sq.members) {
      if (o === m || o.dead || o.treat > 0 || o.treating || o.target || o.suppressed > 0) continue;
      if (!(o.aid > 0)) continue;
      if (Math.hypot(o.x - m.x, o.y - m.y) > AID_RADIUS) continue;
      if (findTarget(o, ROLES[o.role].aggro)) continue;
      helper = o; break;
    }
  }
  m.treat = helper ? BUDDY_TIME : AID_TIME;
  m.treatBy = helper;
  if (helper) helper.treating = m;
  return true;
}
// Wounds of one infantry soldier for one tick: field aid, worse wounds and blood loss.
// Returns true when the soldier dies from a wound.
function updateWounds(m, dt) {
  if (m.treat > 0) {
    const helper = m.treatBy;
    let ok = !m.target && m.suppressed <= 0 && !findTarget(m, ROLES[m.role].aggro);
    if (ok && helper) {
      ok = !helper.dead && !helper.target && helper.suppressed <= 0 && helper.treating === m
        && !findTarget(helper, ROLES[helper.role].aggro)
        && Math.hypot(helper.x - m.x, helper.y - m.y) <= AID_RADIUS + 4;
    }
    if (!ok) endAid(m, false);
    else {
      m.treat = Math.max(0, m.treat - dt);
      if (m.treat === 0) endAid(m, true);
    }
  } else if (isBleeding(m)) {
    startAid(m);
  }
  let bleeding = 0, died = false;
  if (m.bleed) {
    for (const key of BODY_PART_KEYS) {
      if (!m.bleed[key]) continue;
      if (partState(m, key) === 2) { m.bleed[key] = false; continue; }
      bleeding++;
      const lim = BODY_PARTS[key].limit;
      m.parts[key] = Math.min(lim, (m.parts[key] || 0) + BLEED_RATE[key] * dt);
      if (m.parts[key] >= lim) {
        m.bleed[key] = false;
        if (BODY_PARTS[key].vital) died = true;
      }
    }
  }
  if (bleeding) {
    m.blood = Math.max(0, m.blood - BLEED_BLOOD * bleeding * dt);
    if (m.blood <= 0) died = true;
  }
  if (died) {
    m.dead = true; m.target = null; m.autoTarget = false;
    clearAid(m);
    if (m.squad) m.squad.losses = (m.squad.losses || 0) + 1;
    puff(m.x, m.y, TEAM[m.team].light);
  }
  return died;
}

/* ===================== Suppression and morale ===================== */
// A round that lands close to a soldier builds his suppression pressure. Pressure from many
// rounds, and more from automatic fire, pins him: he gets down, shoots less and moves slower.
// Pressure falls again when the fire stops. skip is a soldier who must not get pressure from
// this round (the man who was hit).
function suppressNear(x, y, team, power, skip) {
  for (const u of state.units) {
    if (u.dead || u.team === team || UNIT_TYPES[u.type].vehicle) continue;
    for (const m of u.members) {
      if (m.dead || m === skip) continue;
      const d = Math.hypot(m.x - x, m.y - y);
      if (d >= SUPPRESS_RADIUS) continue;
      m.pressure = Math.min(1, m.pressure + power * (1 - d / SUPPRESS_RADIUS));
      if (m.pressure >= 1) {
        // Pinned. The pressure drops a little, so a short pause in the fire lets him recover.
        m.pressure = 0.85;
        m.suppressed = Math.max(m.suppressed, SUPPRESS_PIN);
      }
    }
  }
}
// True when at least half of the living men of an infantry squad are pinned. Such a squad holds
// its ground.
function squadPinned(u) {
  if (UNIT_TYPES[u.type].vehicle) return false;
  let alive = 0, pinned = 0;
  for (const m of u.members) {
    if (m.dead) continue;
    alive++;
    if (m.suppressed > 0) pinned++;
  }
  return alive > 0 && pinned * 2 >= alive;
}
// True when a squad has lost half or more of the men in its table.
function squadBroken(u) {
  if (UNIT_TYPES[u.type].vehicle) return false;
  const alive = aliveMembers(u);
  return alive > 0 && alive <= Math.floor(u.members.length * FALLBACK_SHARE);
}
// After soldiers join or leave a squad, the change is not a combat loss. A broken squad does not
// fall back again until it loses another man. A squad that is no longer broken stops falling back.
function settleMorale(u) {
  if (squadBroken(u)) u.brokenLosses = u.losses;
  else u.fallback = 0;
}
// Where a broken squad falls back to: away from the nearest enemy, or toward its own HQ when
// no enemy is near.
function fallbackPoint(u) {
  let near = null, nd = Infinity;
  for (const e of state.units) {
    if (e.dead || e.team === u.team) continue;
    const d = Math.hypot(e.x - u.x, e.y - u.y);
    if (d < nd) { nd = d; near = e; }
  }
  let ax = 0, ay = 0;
  if (near && nd < 600) { ax = u.x - near.x; ay = u.y - near.y; }
  else {
    const hq = state.buildings.find(b => !b.dead && b.team === u.team && b.type === 'hq');
    if (hq) { ax = hq.x - u.x; ay = hq.y - u.y; }
  }
  const d = Math.hypot(ax, ay);
  if (d < 1) return null;
  return {
    x: clamp(u.x + ax / d * FALLBACK_DIST, 30, WORLD_W - 30),
    y: clamp(u.y + ay / d * FALLBACK_DIST, 30, WORLD_H - 30),
  };
}

/* ===================== Entities ===================== */
function addBuilding(type, team, x, y) {
  const def = BUILDING_TYPES[type];
  const b = {
    id: state.nextId++, kind: 'building', type, team, x, y,
    hp: def.hp, maxHp: def.hp, radius: def.radius,
    ammo: def.ammo || 0,
    flash: 0, dead: false, target: null,
    angle: Math.atan2(WORLD_H / 2 - y, WORLD_W / 2 - x),
  };
  state.buildings.push(b);
  return b;
}

// One soldier. x, y are his own map position. The slot is his place in the squad formation (squad local x, y).
// kind marks him as a soldier so he can be selected and ordered on his own, like a sub-unit.
function makeMember(team, role, slotX, slotY, vehicle) {
  const r = ROLES[role];
  const m = {
    kind: 'soldier', team, role, slotX, slotY, x: 0, y: 0, angle: 0, radius: 3,
    mag: Math.min(magSizeOf(r), r.ammo), ammo: r.ammo - Math.min(magSizeOf(r), r.ammo), reload: 0,
    cd: 0, flash: 0, recoil: 0, walk: 0, phase: Math.random() * Math.PI * 2, moving: false,
    target: null, autoTarget: false, dead: false,
    order: null, squad: null, id: 0,
    suppressed: 0, pressure: 0,
    bleed: freshBleed(), blood: BLOOD_MAX, aid: DRESSINGS, treat: 0, treatBy: null, treating: null,
  };
  // A vehicle crew member uses the hull hit points. Infantry use body parts.
  if (vehicle) { m.hp = r.hp; m.maxHp = r.hp; }
  else m.parts = freshParts();
  return m;
}

// Put the soldiers at their formation slots around the squad center.
function placeSquadMembers(u) {
  const c = Math.cos(u.angle), s = Math.sin(u.angle);
  for (const m of u.members) {
    if (m.dead) continue;
    m.x = u.x + c * m.slotX - s * m.slotY;
    m.y = u.y + s * m.slotX + c * m.slotY;
    m.angle = u.angle;
  }
}

function aliveMembers(u) {
  let n = 0;
  for (const m of u.members) if (!m.dead) n++;
  return n;
}

/* ===================== Mortar equipment ===================== */
// A mortar team is an infantry squad with a mortar as equipment. The squad carries the mortar
// when it moves, sets it up when it stops, and can leave it on the ground to fight on foot.
const MORTAR_PICKUP = 80; // metres: a mortar squad can take a left mortar within this distance

function isMortarSquad(u) {
  return !!(u && UNIT_TYPES[u.type] && UNIT_TYPES[u.type].equip === 'mortar');
}
// The soldier who fires the mortar: the gunner, or the first living man when the gunner is down.
function mortarOperator(u) {
  let other = null;
  for (const m of u.members) {
    if (m.dead) continue;
    if (m.role === 'm_gunner') return m;
    if (!other) other = m;
  }
  return other;
}
// Squad speed: slow with the mortar, normal infantry speed when the mortar is left behind.
function squadSpeed(u) {
  const def = UNIT_TYPES[u.type];
  if (isMortarSquad(u) && !u.hasMortar && def.footSpeed) return def.footSpeed;
  return def.speed;
}
// Fire range and sight of a squad: the mortar when it is used, the rifles when it is left behind.
function squadRange(u) {
  const def = UNIT_TYPES[u.type];
  if (!isMortarSquad(u) || u.hasMortar) return def.range;
  let r = 0;
  for (const m of u.members) if (!m.dead) r = Math.max(r, ROLES[m.role].range);
  return r || def.range;
}
function squadAggro(u) {
  const def = UNIT_TYPES[u.type];
  if (!isMortarSquad(u) || u.hasMortar) return def.aggro;
  let r = 0;
  for (const m of u.members) if (!m.dead) r = Math.max(r, ROLES[m.role].aggro);
  return r || def.aggro;
}
// Full ammo of a squad: personal ammo, plus the mortar rounds for a squad that has its mortar.
function squadAmmoMax(u) {
  const def = UNIT_TYPES[u.type];
  if (!isMortarSquad(u)) return def.ammo;
  let n = 0;
  for (const m of u.members) if (!m.dead) n += ROLES[m.role].ammo;
  return n + (u.hasMortar ? def.ammo : 0);
}
// Leave the squad's mortar on the ground where the squad stands.
function dropMortar(u) {
  if (!isMortarSquad(u) || !u.hasMortar) return null;
  const g = {
    id: state.nextId++, kind: 'mortar', type: u.type, team: u.team,
    x: u.x, y: u.y, angle: u.angle, ammo: Math.max(0, Math.floor(u.mortarAmmo || 0)),
  };
  state.gear.push(g);
  u.hasMortar = false;
  u.mortarAmmo = 0;
  u.mortarSetup = false;
  return g;
}
// Nearest left mortar of the same type that a squad without a mortar can take now.
function nearestGearFor(u) {
  if (!isMortarSquad(u) || u.hasMortar) return null;
  let best = null, bd = MORTAR_PICKUP;
  for (const g of state.gear) {
    if (g.dead || g.kind !== 'mortar' || g.team !== u.team || g.type !== u.type) continue;
    const d = Math.hypot(g.x - u.x, g.y - u.y);
    if (d <= bd) { bd = d; best = g; }
  }
  return best;
}
function canLeaveMortar() {
  return selectedSquads().some(u => isMortarSquad(u) && u.hasMortar);
}
function canTakeMortar() {
  return selectedSquads().some(u => !!nearestGearFor(u));
}
  // Stop the squad where it stands and clear its target.
function haltSquad(u) {
  u.order = null; u.target = null; u.autoTarget = false; u.focus = null; u.anchor = null; u.fallback = 0;
  for (const m of u.members) { m.target = null; m.autoTarget = false; }
}
// Player action: leave the mortar to fight on foot, or take a left mortar when the squad is near it.
function toggleMortarEquipment() {
  if (!state || screen !== 'game' || state.over || state.paused) return;
  const list = selectedSquads();
  const leavers = list.filter(u => isMortarSquad(u) && u.hasMortar);
  if (leavers.length) {
    for (const u of leavers) {
      if (!dropMortar(u)) continue;
      haltSquad(u);
      const t = squadTotals(u);
      u.hp = t.hp; u.maxHp = t.maxHp; u.ammo = t.ammo;
    }
    sfxOrder();
    toast('Mortar left behind. The squad fights on foot.');
    return;
  }
  const takers = list.filter(u => !!nearestGearFor(u));
  if (takers.length) {
    let n = 0;
    for (const u of takers) {
      const g = nearestGearFor(u);
      if (!g) continue;
      state.gear = state.gear.filter(x => x !== g);
      u.hasMortar = true;
      u.mortarAmmo = clamp(Math.floor(g.ammo || 0), 0, UNIT_TYPES[u.type].ammo);
      haltSquad(u);
      const t = squadTotals(u);
      u.hp = t.hp; u.maxHp = t.maxHp; u.ammo = t.ammo;
      n++;
    }
    if (n) { sfxOrder(); toast('Mortar taken. The squad can fire it again.'); }
    return;
  }
  toast('Select a mortar squad. Tap Leave mortar to fight on foot. Move a mortar squad to its left mortar to take it.');
}

// Totals of a squad: summed condition (body parts for infantry, hull hit points for vehicles),
// the full value, ammo, number of men who are alive, number with no ammo.
function squadTotals(u) {
  const def = UNIT_TYPES[u.type];
  const t = { hp: 0, maxHp: 0, ammo: 0, alive: 0, dry: 0 };
  for (const m of u.members) {
    if (m.dead) continue;
    t.alive++; t.ammo += memberAmmo(m);
    t.hp += def.vehicle ? m.hp : memberCondition(m);
    if (memberAmmo(m) <= 0) t.dry++;
  }
  // The mortar rounds travel with the mortar.
  if (isMortarSquad(u) && u.hasMortar && t.alive) t.ammo += Math.max(0, Math.floor(u.mortarAmmo || 0));
  t.maxHp = def.vehicle ? def.hp : u.members.length;
  return t;
}

function addUnit(type, team, x, y, order) {
  const def = UNIT_TYPES[type];
  const u = {
    id: state.nextId++, kind: 'unit', type, team, x, y,
    hp: def.hp || 0, maxHp: def.hp || 0, radius: def.radius, ammo: def.ammo,
    angle: team === 'player' ? -Math.PI / 2 : Math.PI / 2,
    flash: 0, dead: false,
    order: order || null, target: null, autoTarget: false,
    hasMortar: def.equip === 'mortar',
    mortarAmmo: def.equip === 'mortar' ? def.ammo : 0,
    mortarSetup: false, movingNow: false,
    losses: 0, brokenLosses: 0, fallback: 0, fallbackX: x, fallbackY: y,
    members: SQUADS[type].map(([sx, sy, role]) => makeMember(team, role, sx, sy, !!def.vehicle)),
  };
  for (const m of u.members) {
    m.squad = u; m.id = state.nextId++;
    if (def.vehicle) { m.radius = 10; m.hp = def.hp; m.maxHp = def.hp; } // the gunner sits in the hull
  }
  const t = squadTotals(u);
  u.hp = t.hp; u.maxHp = t.maxHp; u.ammo = t.ammo;
  placeSquadMembers(u);
  state.units.push(u);
  return u;
}

function placeBuilding(type, team, x, y) {
  puff(x, y, TEAM[team].light);
  return addBuilding(type, team, x, y);
}

// Best enemy squad to shoot for a team at (x, y): the nearest one in range. A hurt squad scores
// better than a fresh one, because it is easier to finish.
function pickEnemySquad(team, x, y, range) {
  let best = null, bestScore = Infinity;
  for (const u of state.units) {
    if (u.dead || u.team === team) continue;
    const d = Math.hypot(u.x - x, u.y - y) - u.radius;
    if (d > range) continue;
    const score = d + (u.hp / Math.max(1, u.maxHp)) * 30;
    if (score < bestScore) { bestScore = score; best = u; }
  }
  return best;
}

// Target for a soldier or a squad. Enemy soldiers come first. Buildings are shot only when no
// enemy soldiers are in range. A FOB scores better than the HQ.
function findTarget(owner, range) {
  const unit = pickEnemySquad(owner.team, owner.x, owner.y, range);
  if (unit) return unit;
  let best = null, bestScore = Infinity;
  for (const b of state.buildings) {
    if (b.dead || b.team === owner.team) continue;
    const d = Math.hypot(b.x - owner.x, b.y - owner.y) - b.radius;
    if (d > range) continue;
    const score = d + (b.type === 'hq' ? 60 : 0);
    if (score < bestScore) { bestScore = score; best = b; }
  }
  return best;
}

function pickEntityAt(wx, wy, team) {
  let best = null, bestD = Infinity;
  // At far zoom the click area keeps a minimum size on screen, like the far-zoom markers.
  const pad = 14 / state.cam.zoom;
  // Soldiers are checked first, so a tap on a man selects the man, not his squad.
  for (const u of state.units) {
    if (u.dead || (team && u.team !== team)) continue;
    if (UNIT_TYPES[u.type].vehicle) continue; // a vehicle selects as one unit, not as its gunner
    for (const m of u.members) {
      if (m.dead) continue;
      const d = Math.hypot(m.x - wx, m.y - wy);
      if (d <= Math.max(m.radius + 6, pad * 0.5) && d < bestD) { bestD = d; best = m; }
    }
  }
  if (best) return best;
  for (const u of state.units) {
    if (u.dead || (team && u.team !== team)) continue;
    const d = Math.hypot(u.x - wx, u.y - wy);
    if (d <= Math.max(u.radius + 8, pad) && d < bestD) { bestD = d; best = u; }
  }
  if (best) return best;
  for (const b of state.buildings) {
    if (b.dead || (team && b.team !== team)) continue;
    const d = Math.hypot(b.x - wx, b.y - wy);
    if (d <= Math.max(b.radius + 6, pad) && d < bestD) { bestD = d; best = b; }
  }
  return best;
}

/* ===================== Combat ===================== */
function targetClass(t) {
  return t.kind === 'building' ? 'building' : 'infantry';
}

function damageMult(def, target) {
  if (!def.vs) return 1;
  const m = def.vs[targetClass(target)];
  return typeof m === 'number' ? m : 1;
}

// Weapon magazine rules. A role without its own numbers gets a 10-round magazine and a 2.5 s reload.
function magSizeOf(role) { return role.mag || 10; }
function reloadTimeOf(role) { return role.reload || 2.5; }
// Rounds a soldier has left: the loaded magazine plus his spare rounds.
function memberAmmo(m) { return (m.mag || 0) + (m.ammo || 0); }

// Gun of a role, or null when the role has no gun data yet.
function gunOf(role) { return role && role.gun && GUNS[role.gun] ? GUNS[role.gun] : null; }
// Farthest distance a soldier can fire: his role range, capped by the gun maximum range.
// A gun with no maximum range listed uses the role range only.
function fireRangeOf(role) {
  const gun = gunOf(role);
  return gun && gun.maxRange ? Math.min(role.range, gun.maxRange) : role.range;
}
// Armor penetration of a gun at a distance, in mm of RHA.
// Inside the listed test data the value is interpolated. At a shorter distance the nearest listed
// value applies. Past the last test range the value falls in a straight line to 0 at three times it.
function penetrationAt(gun, dist) {
  const pts = gun && gun.pen;
  if (!pts || !pts.length) return 0;
  if (dist <= pts[0].range) return pts[0].rha;
  for (let i = 1; i < pts.length; i++) {
    if (dist <= pts[i].range) {
      const a = pts[i - 1], b = pts[i];
      return a.rha + (b.rha - a.rha) * (dist - a.range) / (b.range - a.range);
    }
  }
  const last = pts[pts.length - 1];
  const end = last.range * 3;
  return dist >= end ? 0 : last.rha * (1 - (dist - last.range) / (end - last.range));
}
// Armor of a target in mm RHA. Infantry and soft targets have no armor.
function targetArmor(t) {
  if (!t) return 0;
  if (t.kind === 'building') return (BUILDING_TYPES[t.type] && BUILDING_TYPES[t.type].armor) || 0;
  if (t.kind === 'unit') { const d = UNIT_TYPES[t.type]; return d && d.vehicle ? (d.armor || 0) : 0; }
  if (t.kind === 'soldier' && t.squad) { const d = UNIT_TYPES[t.squad.type]; return d && d.vehicle ? (d.armor || 0) : 0; }
  return 0;
}

// A target on the move is harder to hit.
function targetMoving(t) {
  if (t.kind === 'unit') return !!t.movingNow;
  if (t.kind === 'soldier') return !!t.moving;
  return false;
}

// Cover: a tree or rock that sits close to the target, on the side that faces the shooter,
// lowers the hit chance to 60%.
function coverFactor(shooter, target) {
  const dx = target.x - shooter.x, dy = target.y - shooter.y;
  const d = Math.hypot(dx, dy);
  if (d < 1) return 1;
  const ux = dx / d, uy = dy / d;
  for (const c of TMAP.circles) {
    const cx = c.x - target.x, cy = c.y - target.y;
    const along = -(cx * ux + cy * uy);          // distance of the circle from the target, toward the shooter
    if (along < 0 || along > 26 + c.r) continue;  // the circle must sit near the target, toward the shooter
    const side = Math.abs(cx * uy - cy * ux);     // distance of the circle from the line of fire
    if (side < c.r * 0.9) return 0.6;
  }
  return 1;
}

// Hit chance of one aimed shot. A bullet round can miss; grenades and mortar rounds always land
// on the target area. A building is too large to miss.
function shotHitChance(shooter, target, def, dist) {
  let ch = def.acc || 0.8;
  // Long range: the chance falls from full at 40% of range to 55% at full range.
  ch *= 1 - 0.45 * clamp((dist - def.range * 0.4) / (def.range * 0.6), 0, 1);
  // Hurt arms make his aim less steady.
  if (shooter.parts) {
    let hurt = 0;
    if (partState(shooter, 'armL') === 1) hurt++;
    if (partState(shooter, 'armR') === 1) hurt++;
    ch *= 1 - 0.12 * hurt;
  }
  // Under fire he keeps his head down and shoots less well.
  if (shooter.suppressed > 0) ch *= 0.7;
  // A target on the move is harder to hit.
  if (targetMoving(target)) ch *= 0.75;
  // Cover near the target.
  ch *= coverFactor(shooter, target);
  return clamp(ch, 0.05, 0.95);
}

function fire(shooter, target, def, sound) {
  const shot = SHOTS.bullet;
  const ang = Math.atan2(target.y - shooter.y, target.x - shooter.x);
  const mx = shooter.x + Math.cos(ang) * (shooter.radius + 4);
  const my = shooter.y + Math.sin(ang) * (shooter.radius + 4);
  const dist = Math.hypot(target.x - shooter.x, target.y - shooter.y);
  // An automatic rifleman loses accuracy at long range: less damage near his max range.
  let mult = damageMult(def, target);
  if (def.falloff) {
    mult *= 1 - def.falloff * clamp((dist - def.range * 0.55) / (def.range * 0.45), 0, 1);
  }
  // A Stryker hull stops most bullet damage. A grenade round does full damage to it.
  const tdef = target.kind === 'unit' ? UNIT_TYPES[target.type] : null;
  if (tdef && tdef.vehicle && tdef.bulletArmor && !def.splash) mult *= tdef.bulletArmor;
  // Armor and arming distance. A round that hits closer than the arming distance does not arm.
  // Armor stops a round with no armor penetration, or with less penetration (mm RHA) than the
  // armor at this distance.
  const gun = gunOf(def);
  let blocked = false;
  if (gun) {
    const armor = targetArmor(target);
    blocked = !!((gun.armingMin && dist < gun.armingMin) || (armor > 0 && (gun.noArmorPen || penetrationAt(gun, dist) < armor)));
    if (blocked) mult = 0;
  }
  // A miss flies past the target to a spot beside or behind it and hits the ground there.
  let miss = false, tgt = target;
  if (!def.splash && target.kind !== 'building') {
    if (Math.random() > shotHitChance(shooter, target, def, dist)) {
      miss = true;
      const off = rand(10, 26) + target.radius;
      const side = (Math.random() < 0.5 ? -1 : 1) * rand(6, 22);
      tgt = {
        x: target.x + Math.cos(ang) * off - Math.sin(ang) * side,
        y: target.y + Math.sin(ang) * off + Math.cos(ang) * side,
        radius: target.radius, dead: false,
      };
    }
  }
  state.projectiles.push({
    x: mx, y: my, ox: mx, oy: my, px: mx, py: my, target: tgt, miss, lx: target.x, ly: target.y, dmg: def.dmg * mult,
    team: shooter.team, type: 'bullet', speed: gun ? gun.muzzleVelocity : shot.speed, splash: def.splash || 0, dead: false, blocked,
    noArmorPen: !!(gun && gun.noArmorPen),
    power: SUPPRESS_ROUND * (def.suppress || 1),
  });
  for (let i = 0; i < 2; i++) {
    state.particles.push({
      x: mx, y: my,
      vx: Math.cos(ang + rand(-0.4, 0.4)) * rand(40, 110),
      vy: Math.sin(ang + rand(-0.4, 0.4)) * rand(40, 110),
      life: 0.12, maxLife: 0.12, size: 2.2, color: '#ffe9b0',
    });
  }
  sfxShot(shooter.x, shooter.y, sound || shooter.role);
}

function updateProjectiles(dt) {
  for (const p of state.projectiles) {
    if (p.dead) continue;
    p.px = p.x; p.py = p.y;
    const t = p.target;
    let tx, ty, hitR;
    if (t && !t.dead) {
      // A live target: the round flies toward it and remembers its last position.
      tx = t.x; ty = t.y; hitR = t.radius * 0.6;
      p.lx = tx; p.ly = ty;
    } else if (typeof p.lx === 'number') {
      // The target fell before the round landed: the round flies on to that spot and hits the ground.
      tx = p.lx; ty = p.ly; hitR = 0;
    } else { p.dead = true; continue; }
    const dx = tx - p.x, dy = ty - p.y;
    const d = Math.hypot(dx, dy);
    const step = p.speed * dt;
    if (d <= step + hitR) {
      p.dead = true;
      if (p.miss || !t || t.dead) {
        // A miss or a round with no live target hits the ground and hurts nothing. The round
        // still shakes enemy soldiers who stand close to the impact.
        impact(p.x, p.y, p.team);
        suppressNear(p.x, p.y, p.team, (p.power || 0) * 0.8);
      } else {
        impact(t.x, t.y, p.team);
        suppressNear(t.x, t.y, p.team, (p.power || 0) * 0.5);
        if (p.blocked) {
          // The armor stopped the round: no damage, just sparks.
          puff(p.x, p.y, '#c9d4e0');
        } else {
          damage(t, p.dmg, p.ox, p.oy);
          if (p.splash) splashHit(p, t);
        }
      }
    } else {
      p.x += dx / d * step;
      p.y += dy / d * step;
    }
  }
}

// A grenade round hurts other enemy soldiers close to the point of impact for half damage.
function splashHit(p, main) {
  puff(p.x, p.y, '#ffd27a');
  suppressNear(p.x, p.y, p.team, 0.6); // a grenade or mortar round pins the men close to the blast
  for (const u of state.units) {
    if (u.dead || u.team === p.team || u === main) continue;
    if (Math.hypot(u.x - p.x, u.y - p.y) - u.radius > p.splash) continue;
    if (p.noArmorPen && targetArmor(u) > 0) continue; // no armor penetration: armor stops the blast
    damage(u, p.dmg * 0.5, p.x, p.y);
  }
}

// Apply one hit to a soldier. Infantry lose body-part condition. Vehicle crews lose hull hit points.
// A broken head or torso kills an infantry soldier. Returns true when the soldier dies.
function hitSoldier(m, amount) {
  if (m.dead) return false;
  const sq = m.squad;
  const veh = !!(sq && UNIT_TYPES[sq.type].vehicle);
  m.flash = 0.12;
  if (!veh) {
    m.suppressed = Math.max(m.suppressed, SUPPRESS_PIN); // pinned after taking fire
    m.pressure = 0; // fresh pressure builds again after he recovers
    suppressNear(m.x, m.y, m.team, 0.25, m); // men close to a hit man go to ground too
  }
  let died = false;
  if (veh) {
    m.hp -= amount;
    if (m.hp <= 0) { m.hp = 0; m.dead = true; m.target = null; died = true; }
  } else {
    const key = hitBodyPart();
    m.parts[key] = Math.min(BODY_PARTS[key].limit, (m.parts[key] || 0) + amount);
    if (!m.bleed) m.bleed = freshBleed();
    if (BODY_PARTS[key].vital && m.parts[key] >= BODY_PARTS[key].limit) {
      m.dead = true; m.target = null; m.autoTarget = false; died = true;
    } else if (m.parts[key] >= BODY_PARTS[key].limit) {
      // A broken arm or leg stops the bleeding of that part.
      m.bleed[key] = false;
    } else if (m.parts[key] > 0) {
      // A hurt part bleeds until field aid stops it.
      m.bleed[key] = true;
    }
  }
  if (died) {
    clearAid(m);
    if (sq) sq.losses = (sq.losses || 0) + 1;
    puff(m.x, m.y, TEAM[m.team].light);
  }
  if (sq && !sq.dead) {
    const t = squadTotals(sq);
    sq.hp = t.hp; sq.maxHp = t.maxHp;
    if (!t.alive) {
      sq.hp = 0; sq.dead = true;
      notifyLost(sq);
      explode(sq.x, sq.y, sq.radius);
    }
  }
  return died;
}

// A hit on a squad lands on one soldier. The soldier nearest to the shot is the most likely one.
function damageSquad(u, amount, ax, ay) {
  const alive = u.members.filter(m => !m.dead);
  if (!alive.length) {
    u.hp = 0;
    if (!u.dead) { u.dead = true; notifyLost(u); }
    explode(u.x, u.y, u.radius);
    return;
  }
  let hit = alive[Math.floor(Math.random() * alive.length)];
  if (typeof ax === 'number') {
    let near = null, bd = Infinity;
    for (const m of alive) {
      const d = Math.hypot(m.x - ax, m.y - ay);
      if (d < bd) { bd = d; near = m; }
    }
    if (near && Math.random() < 0.65) hit = near;
  }
  u.flash = 0.12;
  hitSoldier(hit, amount);
}

function damage(target, amount, ax, ay) {
  if (target.dead) return;
  if (target.kind === 'soldier') { hitSoldier(target, amount); return; }
  if (target.kind === 'unit') { damageSquad(target, amount, ax, ay); return; }
  target.hp -= amount;
  target.flash = 0.12;
  if (target.kind === 'building' && target.team === 'player' && target.hp > 0) notifyAttack(target);
  if (target.hp <= 0) {
    target.hp = 0;
    target.dead = true;
    explode(target.x, target.y, target.radius);
    if (target.kind === 'building' && target.type === 'fob' && state.rally && state.rally.fobId === target.id) {
      state.rally = null;
      if (target.team === 'player') toast('Rally FOB lost. New units go to the HQ.');
    }
    if (target.kind === 'building' && target.type === 'hq' && !state.over) {
      state.over = target.team === 'player' ? 'lose' : 'win';
      showOver();
    }
  }
}

/* ===================== Effects ===================== */
function explode(x, y, r) {
  const count = Math.round(clamp(r * 0.8, 8, 30));
  const colors = ['#ffd27a', '#ff9a3c', '#ff5a2a', '#fff2c4'];
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = rand(30, 80 + r * 5);
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: rand(0.3, 0.75), maxLife: 0.75, size: rand(2, 4.5),
      color: colors[(Math.random() * colors.length) | 0],
    });
  }
  for (let i = 0; i < 4; i++) {
    const a = Math.random() * Math.PI * 2;
    state.particles.push({
      x, y, vx: Math.cos(a) * rand(10, 40), vy: Math.sin(a) * rand(10, 40),
      life: rand(0.6, 1.1), maxLife: 1.1, size: rand(5, 9),
      color: 'rgba(70,78,86,0.55)',
    });
  }
  if (state.particles.length > 800) state.particles.splice(0, state.particles.length - 800);
  sfxExplosion(x, y, r);
}

function impact(x, y, team) {
  const c = team === 'player' ? ['#ffd27a', '#ffe9b0'] : ['#ffb0a0', '#ff8f7a'];
  for (let i = 0; i < 3; i++) {
    const a = Math.random() * Math.PI * 2;
    state.particles.push({
      x, y, vx: Math.cos(a) * rand(30, 90), vy: Math.sin(a) * rand(30, 90),
      life: 0.16, maxLife: 0.16, size: 2, color: c[i % 2],
    });
  }
}

function puff(x, y, color) {
  for (let i = 0; i < 10; i++) {
    const a = Math.random() * Math.PI * 2;
    state.particles.push({
      x, y, vx: Math.cos(a) * rand(20, 70), vy: Math.sin(a) * rand(20, 70),
      life: rand(0.2, 0.45), maxLife: 0.45, size: 2.5, color,
    });
  }
}

function addMarker(x, y, color) {
  state.markers.push({ x, y, color, life: 0.45, maxLife: 0.45 });
}

// Short ping on the minimap, with a message for the player. Used for base attacks and squad losses.
function addPing(x, y, color) {
  state.pings.push({ x, y, color, t: 0 });
  if (state.pings.length > 8) state.pings.shift();
}

function notifyAttack(b) {
  if (state.time - state.alert.base < 6) return;
  state.alert.base = state.time;
  addPing(b.x, b.y, '#ff5a5a');
  toast('Your ' + BUILDING_TYPES[b.type].name + ' is under attack');
  sfxAlert();
}

function notifyLost(u) {
  const player = u.team === 'player';
  state.stats.lost[u.team]++;
  addPing(u.x, u.y, player ? '#ffd24a' : '#7dffb2');
  if (state.time - state.alert.lost < 6) return;
  state.alert.lost = state.time;
  const veh = !!UNIT_TYPES[u.type].vehicle;
  toast(player ? (veh ? 'Vehicle lost' : 'Squad lost') : (veh ? 'Enemy vehicle destroyed' : 'Enemy squad destroyed'));
}

/* ===================== Movement ===================== */
function moveToward(u, tx, ty, speed, dt, stopDist) {
  const dx = tx - u.x, dy = ty - u.y;
  const d = Math.hypot(dx, dy);
  if (d <= stopDist + 0.5) return false;
  const step = Math.min(speed * dt, d - stopDist);
  u.x += dx / d * step;
  u.y += dy / d * step;
  u.angle = Math.atan2(dy, dx);
  return true;
}

// The bridge a point is on, or 0. Used to guide squads over a bridge in two straight legs.
function bridgeAt(x, y) {
  for (const bx of BRIDGE_X) {
    const ry = riverY(bx), a = Math.atan2(riverSlope(bx), 1);
    const dx = x - bx, dy = y - ry;
    const u = dx * Math.cos(a) + dy * Math.sin(a);
    const v = -dx * Math.sin(a) + dy * Math.cos(a);
    if (Math.abs(u) <= BRIDGE_HALF && Math.abs(v) <= RIVER_BLOCK + 44) return bx;
  }
  return 0;
}

// Walk toward (tx, ty). When the target is across the river, the unit first walks to the bridge mouth
// on its own side, then across the bridge, then to the target. A straight diagonal line jams units
// on the bridge corners.
// Walk one step toward (gx, gy). If the straight step gets pushed back by terrain, try a fan of
// other angles and keep the nearest one that is free after the terrain pushes. This frees a squad
// that would jam in a corner between two obstacles.
function walkTo(o, gx, gy, speed, dt, sd) {
  const dx = gx - o.x, dy = gy - o.y, d = Math.hypot(dx, dy);
  if (d <= sd + 0.5) return false;
  const step = Math.min(speed * dt, d - sd);
  const base = Math.atan2(dy, dx);
  let ang = base;
  // River banks and bridges have their own route. Do not steer there.
  if (Math.abs(o.y - riverY(o.x)) > RIVER_BLOCK + 100) {
    const probe = { x: 0, y: 0, radius: o.radius };
    // A direction works when the unit still travels about one full step after the terrain pushes.
    const go = a => {
      probe.x = o.x + Math.cos(a) * step; probe.y = o.y + Math.sin(a) * step;
      resolveTerrain(probe, 0);
      return { mx: probe.x - o.x, my: probe.y - o.y };
    };
    const s0 = go(base);
    const straight = Math.hypot(s0.mx, s0.my) >= step * 0.9
      && s0.mx * Math.cos(base) + s0.my * Math.sin(base) >= step * 0.7;
    if (!straight) {
      const need = step * 0.9;
      for (let k = 1; k <= 8; k++) {
        const off = k * Math.PI / 8;
        let found = false;
        for (const s of [1, -1]) {
          const m = go(base + s * off);
          if (Math.hypot(m.mx, m.my) >= need) { ang = base + s * off; found = true; break; }
        }
        if (found) break;
      }
    }
  }
  o.x += Math.cos(ang) * step;
  o.y += Math.sin(ang) * step;
  o.angle = ang;
  return true;
}

function stepTo(o, tx, ty, speed, dt, stopDist) {
  const su = o.y - riverY(o.x);
  const st = ty - riverY(clamp(tx, 0, WORLD_W));
  const across = (su > 0) !== (st > 0) && Math.abs(st) > 30;
  if (across) {
    let bx = bridgeAt(o.x, o.y);
    if (!bx) {
      // Bridge nearest to the point where the straight line to the target meets the river.
      let a = 0, b = 1;
      for (let i = 0; i < 14; i++) {
        const t = (a + b) / 2;
        const y = o.y + (ty - o.y) * t - riverY(o.x + (tx - o.x) * t);
        if ((y > 0) === (su > 0)) a = t; else b = t;
      }
      bx = nearestBridge(o.x + (tx - o.x) * (a + b) / 2);
      // Next to a bank: the nearest bridge is the one to use.
      if (Math.abs(su) < RIVER_BLOCK + 60) {
        let nd = 900;
        for (const b2 of BRIDGE_X) { const d = Math.abs(b2 - o.x); if (d < nd) { nd = d; bx = b2; } }
      }
    }
    const ry = riverY(bx), ang = Math.atan2(riverSlope(bx), 1);
    const ax = -Math.sin(ang), ay = Math.cos(ang);
    const endV = st > 0 ? 1 : -1;
    const ex = bx + ax * endV * (RIVER_BLOCK + 34), ey = ry + ay * endV * (RIVER_BLOCK + 34);
    if (!bridgeAt(o.x, o.y)) {
      // Walk to the bridge mouth on this side of the river.
      const inV = su > 0 ? 1 : -1;
      return walkTo(o, bx + ax * inV * (RIVER_BLOCK + 40), ry + ay * inV * (RIVER_BLOCK + 40), speed, dt, 2);
    }
    // On the bridge: walk straight along it to the mouth on the far side.
    if (Math.hypot(o.x - ex, o.y - ey) > 4) return walkTo(o, ex, ey, speed, dt, 2);
  }
  return walkTo(o, tx, ty, speed, dt, stopDist);
}

// Every soldier of the squad is out of ammo. The squad walks to the nearest own building with ammo,
// and each man takes ammo there when the squad arrives. Returns false when no ammo is left anywhere.
function squadRearm(u, dt) {
  const def = UNIT_TYPES[u.type];
  const src = ammoSourceFor(u);
  if (!src) return false;
  const stop = src.radius + u.radius + 8;
  if (Math.hypot(src.x - u.x, src.y - u.y) <= stop + 2) {
    for (const m of u.members) {
      if (m.dead) continue;
      const r = ROLES[m.role];
      const room = r.ammo - memberAmmo(m);
      if (room <= 0) continue;
      const take = Math.min(room, Math.floor(src.ammo));
      if (take > 0) { m.ammo += take; src.ammo -= take; }
    }
    // A mortar squad also fills its mortar rounds.
    if (isMortarSquad(u) && u.hasMortar && u.mortarAmmo < def.ammo) {
      const take = Math.min(def.ammo - u.mortarAmmo, Math.floor(src.ammo));
      if (take > 0) { u.mortarAmmo += take; src.ammo -= take; }
    }
    let ready = 0;
    for (const m of u.members) if (!m.dead && memberAmmo(m) > 0) ready++;
    const mortarDry = isMortarSquad(u) && u.hasMortar && u.mortarAmmo <= 0;
    if (ready === aliveMembers(u) && !mortarDry) u.order = null;
  } else {
    u.order = { type: 'rearm', x: src.x, y: src.y };
    stepTo(u, src.x, src.y, squadSpeed(u), dt, stop);
  }
  return true;
}

// The squad as a group: the center, the formation facing, the shared order and the squad totals.
// Each soldier then acts on his own in updateMember.
function updateUnit(u, dt) {
  u.flash = Math.max(0, u.flash - dt);

  // Keep the squad totals in step with its soldiers.
  const tot = squadTotals(u);
  const alive = tot.alive, dry = tot.dry;
  u.hp = tot.hp; u.maxHp = tot.maxHp; u.ammo = tot.ammo;
  if (!alive) { u.hp = 0; u.dead = true; notifyLost(u); explode(u.x, u.y, u.radius); return; }
  const mortarDry = isMortarSquad(u) && u.hasMortar && u.mortarAmmo <= 0;

  if (u.target && u.target.dead) u.target = null;

  // Suppression and morale of the squad as a whole.
  const pinned = squadPinned(u);
  if (u.fallback > 0) u.fallback = Math.max(0, u.fallback - dt);
  // A squad that has lost half or more of its men falls back: it drops its orders and moves
  // away from the enemy. Another loss after a fallback can make it fall back again.
  if (squadBroken(u) && u.losses > u.brokenLosses && u.fallback <= 0) {
    const fp = fallbackPoint(u);
    if (fp) {
      u.brokenLosses = u.losses;
      u.fallback = FALLBACK_TIME;
      u.fallbackX = fp.x; u.fallbackY = fp.y;
      cancelBuilds([u]);
      u.order = null; u.target = null; u.autoTarget = false; u.focus = null; u.anchor = null;
      for (const m of u.members) { m.target = null; m.autoTarget = false; m.order = null; }
      if (u.team === 'player' && state.time - state.alert.fallback >= 6) {
        state.alert.fallback = state.time;
        toast(UNIT_TYPES[u.type].name + ' falling back');
      }
    }
  }
  // A falling-back squad walks to its fallback point and takes no new targets.
  if (u.fallback > 0) {
    if (!stepTo(u, u.fallbackX, u.fallbackY, squadSpeed(u), dt, 8)) u.fallback = 0;
    return;
  }

  // Engineer squad on a build order: walk to the FOB site, then build until the timer is done.
  if (u.order && u.order.type === 'build') {
    const o = u.order;
    u.target = null; u.autoTarget = false; u.focus = null;
    if (Math.hypot(o.x - u.x, o.y - u.y) > 14) {
      const wp = buildWaypoint(u, o);
      stepTo(u, wp.x, wp.y, squadSpeed(u), dt, 8);
      u.angle = Math.atan2(wp.y - u.y, wp.x - u.x);
      return;
    }
    o.t = (o.t || 0) + dt;
    if (o.t >= FOB_BUILD_TIME) {
      u.order = null;
      const res = canPlaceAt('fob', u.team, o.x, o.y);
      if (!res.ok || fobCount(u.team) >= MAX_FOBS) {
        if (u.team === 'player') {
          state.credits.player += BUILDING_TYPES.fob.cost;
          toast('FOB build failed: ' + (res.reason || 'FOB limit reached'));
        }
        return;
      }
      const fob = placeBuilding('fob', u.team, o.x, o.y);
      state.stats.fobs[u.team]++;
      if (u.team === 'enemy' && state.ai) state.ai.rallyFobId = fob.id;
      sfxBuild();
      if (u.team === 'player') toast('FOB built');
    }
    return;
  }

  // Every soldier is out of ammo: the squad goes to the nearest own building that has ammo.
  if (dry === alive) {
    u.target = null; u.autoTarget = false; u.focus = null;
    if (squadRearm(u, dt)) return;
    // No ammo anywhere: the squad can still march, but it does not fight.
    if (u.order && (u.order.type === 'rearm' || u.order.type === 'attack')) u.order = null;
    if (u.order && (u.order.type === 'move' || u.order.type === 'attackMove')) {
      if (!stepTo(u, u.order.x, u.order.y, squadSpeed(u), dt, 5)) u.order = null;
    }
    return;
  }

  // A mortar squad with no mortar rounds goes to the ammo store too. With no ammo source it
  // keeps its orders and can still move.
  if (mortarDry) {
    u.target = null; u.autoTarget = false; u.focus = null;
    if (squadRearm(u, dt)) return;
  }

  // An explicit attack order keeps its target until the target dies.
  let orderedAttack = false;
  if (u.order && u.order.type === 'attack') {
    if (u.order.target && !u.order.target.dead) {
      u.target = u.order.target;
      u.autoTarget = false;
      orderedAttack = true;
    } else {
      u.order = null;
    }
  }

  // The guard point: the spot where an idle squad stopped. A squad with an order has none.
  if (u.order) u.anchor = null;
  else if (!u.anchor) u.anchor = { x: u.x, y: u.y };

  // Drop an auto-acquired target that ran too far away.
  if (u.target && u.autoTarget && edgeDist(u, u.target) > squadAggro(u) * 1.6) u.target = null;

  // Auto-acquire a target. A squad on a plain move order only reacts at short range.
  if (!u.target) {
    const aggro = (u.order && u.order.type === 'move') ? squadRange(u) + 25 : squadAggro(u);
    const t = findTarget(u, aggro);
    if (t) { u.target = t; u.autoTarget = true; }
  }

  // The squad focus: one enemy squad that the whole squad shoots at. Every soldier in sight of it
  // takes it as his target. An explicit attack order sets its own target for every soldier.
  u.focus = orderedAttack ? null : pickEnemySquad(u.team, u.x, u.y, squadAggro(u));
  // The squad takes the focus as its target too, so it moves in on the focus with the soldiers.
  if (u.focus && u.target !== u.focus && (!u.target || u.autoTarget)) {
    u.target = u.focus;
    u.autoTarget = true;
  }

  // Idle squads hold their guard point. They drop a target that runs far from it.
  if (!u.order && u.target && u.autoTarget
      && Math.hypot(u.target.x - u.anchor.x, u.target.y - u.anchor.y) > GUARD_RADIUS) {
    u.target = null; u.focus = null;
    for (const m of u.members) if (!m.dead && m.autoTarget) { m.target = null; m.autoTarget = false; }
  }

  const t = u.target;
  if (t) {
    if (edgeDist(u, t) <= squadRange(u) * 0.9) {
      // Hold the formation and face the target. The soldiers do the fighting.
      u.angle = Math.atan2(t.y - u.y, t.x - u.x);
    } else if (u.order && u.order.type === 'move') {
      // Keep walking to the move point while the target is out of range. A pinned squad holds.
      if (!pinned && !stepTo(u, u.order.x, u.order.y, squadSpeed(u), dt, 5)) u.order = null;
    } else if (u.order && u.order.type === 'rearm') {
      // Some men still have ammo while the squad refits: stay at the building.
      if (!squadRearm(u, dt)) u.order = null;
    } else if (!pinned) {
      // Close in on the target (attack order or attack-move). A pinned squad holds its ground.
      stepTo(u, t.x, t.y, squadSpeed(u), dt, squadRange(u) * 0.9 + t.radius);
    }
  } else if (u.order) {
    // Move order, or attack-move with no target in sight. A pinned squad does not walk.
    if (!pinned && !stepTo(u, u.order.x, u.order.y, squadSpeed(u), dt, 5)) u.order = null;
  } else if (u.anchor && !pinned && Math.hypot(u.x - u.anchor.x, u.y - u.anchor.y) > 8) {
    // No order and no target: go back to the guard point.
    stepTo(u, u.anchor.x, u.anchor.y, squadSpeed(u), dt, 5);
  }
}

// Walk toward the soldier's place in the formation around the squad center.
function followSlot(u, m, role, dt) {
  const c = Math.cos(u.angle), s = Math.sin(u.angle);
  const tx = u.x + c * m.slotX - s * m.slotY;
  const ty = u.y + s * m.slotX + c * m.slotY;
  const dx = tx - m.x, dy = ty - m.y;
  const d = Math.hypot(dx, dy);
  if (d <= 3.0) return;
  // A soldier who is behind his slot moves faster to stick with the squad. Slow men (automatic rifleman, grenadier) catch up.
  // Hurt and broken legs slow him down.
  // A pinned soldier who moves does so slower.
  const ss = m.suppressed > 0 ? SUPPRESS_MOVE : 1;
  const base = role.speed * legSpeedFactor(m) * ss;
  const sp = d > 2 ? Math.max(base + 8, squadSpeed(u) * legSpeedFactor(m) * ss + Math.min(26, d)) : base;
  const step = Math.min(sp * dt, d);
  m.x += dx / d * step;
  m.y += dy / d * step;
  if (!m.target) m.angle = Math.atan2(dy, dx);
}

// Find a cover position behind a tree or rock, relative to the enemy at (ex, ey).
// Returns {x, y} or null when no cover is near.
function findCover(m, ex, ey) {
  let best = null, bestD = Infinity;
  for (const c of TMAP.circles) {
    const ang = Math.atan2(c.y - ey, c.x - ex);
    const cx = c.x + Math.cos(ang) * (c.r + 5);
    const cy = c.y + Math.sin(ang) * (c.r + 5);
    const d = Math.hypot(cx - m.x, cy - m.y);
    if (d < bestD && d < 180 && d > 8) { bestD = d; best = { x: cx, y: cy }; }
  }
  return best;
}

// Where a wounded soldier retreats to: away from the enemy.
function retreatPoint(m, enemy) {
  if (!enemy) return null;
  const ang = Math.atan2(m.y - enemy.y, m.x - enemy.x);
  return { x: m.x + Math.cos(ang) * 90, y: m.y + Math.sin(ang) * 90 };
}

// One soldier: his own target, fire rate, ammo, movement and rearm.
function updateMember(u, m, dt) {
  const role = ROLES[m.role];
  const veh = !!UNIT_TYPES[u.type].vehicle;
  m.cd = Math.max(0, m.cd - dt);
  m.flash = Math.max(0, m.flash - dt);
  m.recoil = Math.max(0, m.recoil - dt);
  // Reloading: when the timer ends, one magazine moves from his spare ammo into the weapon.
  if (m.reload > 0) {
    m.reload = Math.max(0, m.reload - dt);
    if (m.reload === 0) {
      const load = Math.min(magSizeOf(role), m.ammo);
      m.mag = load; m.ammo -= load;
    }
  } else if (m.mag <= 0 && m.ammo > 0) {
    // Empty magazine with spare ammo: he loads a new magazine.
    m.reload = reloadTimeOf(role);
  }
  m.moving = false;
  // Suppression: pressure falls when the fire stops. He is pinned while the timer runs.
  m.pressure = Math.max(0, m.pressure - dt / SUPPRESS_RECOVER);
  m.suppressed = Math.max(0, m.suppressed - dt);
  const ox = m.x, oy = m.y;
  // Wounds: bleeding, blood loss and field aid. A soldier in treatment, or one who gives
  // first aid, stays in place and does not shoot.
  if (!veh) {
    if (updateWounds(m, dt)) { finishMember(m, ox, oy, dt); return; }
    if (m.treat > 0 || m.treating) {
      m.target = null; m.autoTarget = false;
      finishMember(m, ox, oy, dt);
      return;
    }
  }
  // Body part effects: broken arms stop his fire, hurt arms slow his fire, legs set his speed.
  const noFire = !veh && armBroken(m);
  // A pinned soldier shoots less often and moves slower.
  const pinned = !veh && m.suppressed > 0;
  const fireCd = role.cd * (veh ? 1 : armFireFactor(m)) * (pinned ? SUPPRESS_FIRE : 1);
  const speed = role.speed * (veh ? 1 : legSpeedFactor(m)) * (pinned ? SUPPRESS_MOVE : 1);

  // A soldier with his own order acts on his own, like a sub-unit.
  const ownOrder = m.order;

  // A mortar squad with its mortar: the crew only carries and works the mortar. The operator
  // fires it when the squad is set up. With no mortar, every man fights as a rifleman.
  if (isMortarSquad(u) && u.hasMortar) {
    const op = mortarOperator(u);
    if (m !== op) {
      m.target = null; m.autoTarget = false;
      followSlot(u, m, role, dt);
      finishMember(m, ox, oy, dt);
      return;
    }
    const def = UNIT_TYPES[u.type];
    m.target = u.target && !u.target.dead ? u.target : null;
    m.autoTarget = true;
    const t = m.target;
    if (t && !u.movingNow && u.mortarAmmo > 0) {
      m.angle = Math.atan2(t.y - m.y, t.x - m.x);
      if (edgeDist(m, t) <= def.range) {
        if (m.cd <= 0) {
          fire(m, t, def, def.sound);
          m.cd = def.cd;
          m.recoil = 0.14;
          u.mortarAmmo -= 1;
        }
        finishMember(m, ox, oy, dt);
        return;
      }
    }
    followSlot(u, m, role, dt);
    finishMember(m, ox, oy, dt);
    return;
  }

  // Out of ammo: he cannot fire.
  if (memberAmmo(m) <= 0) {
    m.target = null; m.autoTarget = false;
    // When the squad is idle, the soldier goes to the nearest own building with ammo by himself.
    // A falling-back squad does not split up: its men stay with the squad.
    const src = (u.order || ownOrder || u.fallback > 0) ? null : ammoSourceFor(m);
    if (src) {
      const stop = src.radius + 6;
      if (Math.hypot(src.x - m.x, src.y - m.y) <= stop + 2) {
        const take = Math.min(role.ammo - memberAmmo(m), Math.floor(src.ammo));
        if (take > 0) { m.ammo += take; src.ammo -= take; }
      } else {
        // Use the same bridge routing as the squad, so a lone soldier is not stopped by the river.
        stepTo(m, src.x, src.y, speed, dt, stop);
      }
    } else {
      followSlot(u, m, role, dt);
    }
    finishMember(m, ox, oy, dt);
    return;
  }

  // A broken arm stops his fire. He stays with his squad.
  if (noFire) {
    m.target = null; m.autoTarget = false;
    followSlot(u, m, role, dt);
    finishMember(m, ox, oy, dt);
    return;
  }

  if (m.target && m.target.dead) m.target = null;
  // Drop an auto-acquired target that ran too far away.
  if (m.target && m.autoTarget && edgeDist(m, m.target) > role.aggro * 1.6) m.target = null;
  // A squad attack order sends every soldier at that target.
  const ord = ownOrder || u.order;
  if (ord && ord.type === 'attack' && ord.target && !ord.target.dead) {
    m.target = ord.target; m.autoTarget = false;
  }
  // Pick his own target. On a plain move order he only looks to his own short range.
  // When the squad focus is in sight, he shoots at the focus with the rest of the squad.
  // In a squad that falls back he takes no new target.
  const broken = !veh && u.fallback > 0;
  if (!m.target && !broken) {
    const aggro = (ord && ord.type === 'move') ? role.range + 25 : role.aggro;
    let t = null;
    if (u.focus && !u.focus.dead && edgeDist(m, u.focus) <= aggro) t = u.focus;
    if (!t) t = findTarget(m, aggro);
    if (t) { m.target = t; m.autoTarget = true; }
  } else if (!broken && m.autoTarget && u.focus && !u.focus.dead && m.target !== u.focus
      && edgeDist(m, u.focus) <= role.aggro
      && (m.target.kind === 'building' || edgeDist(m, m.target) > role.range)) {
    // The focus is in sight, and his own target is a building or out of his range: he joins the
    // squad fire on the focus.
    m.target = u.focus;
  }

  const t = m.target;
  // Retreat when shaken: a soldier with a hurt head or torso pulls back instead of pushing forward.
  const wounded = !veh && soldierShaken(m);
  if (t && wounded) {
    const rp = retreatPoint(m, t);
    if (rp) {
      stepTo(m, rp.x, rp.y, speed * 1.1, dt, 4);
      m.angle = Math.atan2(t.y - m.y, t.x - m.x);
      finishMember(m, ox, oy, dt);
      return;
    }
  }
  if (t) {
    if (edgeDist(m, t) <= fireRangeOf(role)) {
      // In range: face the target and fire. A suppressed soldier steps to cover first.
      m.angle = Math.atan2(t.y - m.y, t.x - m.x);
      if (!veh && m.suppressed > 0) {
        const cv = findCover(m, t.x, t.y);
        if (cv && Math.hypot(cv.x - m.x, cv.y - m.y) > 6) {
          stepTo(m, cv.x, cv.y, speed, dt, 4);
          finishMember(m, ox, oy, dt);
          return;
        }
      }
      if (m.cd <= 0) {
        if (m.mag <= 0) {
          // Empty magazine: start a reload when he has spare ammo. He does not fire while he reloads.
          if (m.ammo > 0 && m.reload <= 0) m.reload = reloadTimeOf(role);
        } else {
          fire(m, t, role);
          m.cd = fireCd;
          m.recoil = 0.09;
          m.mag -= 1;
          // The last round leaves the magazine: reload at once when he has spare ammo.
          if (m.mag <= 0 && m.ammo > 0) m.reload = reloadTimeOf(role);
        }
      }
      finishMember(m, ox, oy, dt);
      return;
    }
    if (!pinned && !(ord && ord.type === 'move')) {
      // Too far from his target: step forward to his own firing range. A pinned soldier holds.
      // A soldier on his own does not chase a target far from the squad; he stays with the squad.
      const near = (ord && ord.type === 'attack') || (ownOrder && ownOrder.type === 'attack') || Math.hypot(m.x - u.x, m.y - u.y) <= role.range + 50;
      if (near) {
        moveToward(m, t.x, t.y, speed, dt, fireRangeOf(role) * 0.9 + t.radius);
        finishMember(m, ox, oy, dt);
        return;
      }
    }
  }
  // A soldier with his own move or attack-move order walks to his own target point.
  if (ownOrder && (ownOrder.type === 'move' || ownOrder.type === 'attackMove')) {
    const stop = 5;
    if (!stepTo(m, ownOrder.x, ownOrder.y, speed, dt, stop)) {
      m.order = null;
    }
    finishMember(m, ox, oy, dt);
    return;
  }
  // Spread out: push away from nearby squadmates.
  let pushX = 0, pushY = 0;
  for (const o of u.members) {
    if (o === m || o.dead) continue;
    const d = Math.hypot(o.x - m.x, o.y - m.y);
    if (d < 14 && d > 0.1) {
      const push = (14 - d) * 0.3;
      pushX -= (o.x - m.x) / d * push;
      pushY -= (o.y - m.y) / d * push;
    }
  }
  // When suppressed and idle, seek cover near the squad. A falling-back squad does not stop
  // for cover: its men keep moving with the squad.
  if (m.suppressed > 0 && !t && !ownOrder && !broken) {
    const ex = u.target ? u.target.x : m.x + Math.cos(u.angle || 0) * 200;
    const ey = u.target ? u.target.y : m.y + Math.sin(u.angle || 0) * 200;
    const cv = findCover(m, ex, ey);
    if (cv && Math.hypot(cv.x - m.x, cv.y - m.y) > 4) {
      stepTo(m, cv.x, cv.y, speed, dt, 4);
      finishMember(m, ox, oy, dt);
      return;
    }
  }
  // Follow the squad, or walk back to his place in the formation. followSlot already stands
  // still when the soldier is within 3 units of his slot, so an idle squad settles instead of
  // circling. The spread-out push only runs while the squad is moving, so idle soldiers do not
  // drift apart forever.
  followSlot(u, m, role, dt);
  if (u.movingNow || u.order) {
    m.x += pushX * dt;
    m.y += pushY * dt;
  }
  finishMember(m, ox, oy, dt);
}

// Keep the soldier on the map and advance his walk cycle by the distance he moved this tick.
function finishMember(m, ox, oy, dt) {
  m.x = clamp(m.x, 4, WORLD_W - 4);
  m.y = clamp(m.y, 4, WORLD_H - 4);
  const moved = Math.hypot(m.x - ox, m.y - oy);
  if (moved > 0.02) {
    m.moving = true;
    m.walk += moved * 0.22 + dt * 0.6;
    if (m.walk > 2000) m.walk -= 2000;
  }
}

// Keep soldiers of one squad from standing in the same spot.
function separateMembers(u) {
  const list = u.members;
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (a.dead) continue;
    for (let j = i + 1; j < list.length; j++) {
      const b = list[j];
      if (b.dead) continue;
      const dx = b.x - a.x, dy = b.y - a.y;
      const d2 = dx * dx + dy * dy;
      if (d2 >= 30.25) continue; // 5.5 px apart is fine
      if (d2 === 0) { b.x += 0.3; continue; }
      const d = Math.sqrt(d2);
      const push = (5.5 - d) / 2;
      const nx = dx / d, ny = dy / d;
      a.x -= nx * push; a.y -= ny * push;
      b.x += nx * push; b.y += ny * push;
    }
  }
}

function separateUnits() {
  const units = state.units;
  for (let i = 0; i < units.length; i++) {
    const a = units[i];
    if (a.dead) continue;
    for (let j = i + 1; j < units.length; j++) {
      const b = units[j];
      if (b.dead) continue;
      const dx = b.x - a.x, dy = b.y - a.y;
      const min = a.radius + b.radius + 2;
      if (Math.abs(dx) > min || Math.abs(dy) > min) continue;
      const d2 = dx * dx + dy * dy;
      if (d2 >= min * min) continue;
      if (d2 === 0) { b.x += 0.6; continue; }
      const d = Math.sqrt(d2);
      const push = (min - d) / 2;
      const nx = dx / d, ny = dy / d;
      a.x -= nx * push; a.y -= ny * push;
      b.x += nx * push; b.y += ny * push;
    }
  }
}

function resolveBuildingCollisions(u) {
  for (const b of state.buildings) {
    if (b.dead) continue;
    const dx = u.x - b.x, dy = u.y - b.y;
    const min = b.radius + u.radius + 1;
    const d2 = dx * dx + dy * dy;
    if (d2 < min * min) {
      const d = Math.sqrt(d2) || 0.001;
      u.x = b.x + dx / d * min;
      u.y = b.y + dy / d * min;
    }
  }
  u.x = clamp(u.x, u.radius, WORLD_W - u.radius);
  u.y = clamp(u.y, u.radius, WORLD_H - u.radius);
}

/* ===================== Buildings ===================== */
function updateBuilding(b, dt) {
  b.flash = Math.max(0, b.flash - dt);
}

/* ===================== Placement ===================== */
function canPlaceAt(type, team, x, y) {
  const def = BUILDING_TYPES[type];
  if (!def || type === 'hq') return { ok: false, reason: 'You cannot build this' };
  const r = def.radius;
  if (x - r < 20 || y - r < 20 || x + r > WORLD_W - 20 || y + r > WORLD_H - 20) {
    return { ok: false, reason: 'Outside the map' };
  }
  if (terrainBlocked(x, y, r + 6)) return { ok: false, reason: 'Terrain is in the way' };
  if (type === 'fob' && !inFarm(x, y, r)) return { ok: false, reason: 'FOBs go only in a farm' };
  let inRange = false;
  for (const b of state.buildings) {
    if (b.dead) continue;
    const d = Math.hypot(b.x - x, b.y - y);
    if (d < b.radius + r + 8) return { ok: false, reason: 'Too close to a building' };
    if (b.team !== team && d < FOB_ENEMY_GAP) return { ok: false, reason: 'Too close to enemy buildings' };
    if (b.team === team && d <= BUILD_RANGE) inRange = true;
  }
  // A FOB has its own rule: it goes in a farm yard, not in the build range of your buildings.
  if (type !== 'fob' && !inRange) return { ok: false, reason: 'Too far from your buildings' };
  return { ok: true };
}

// A FOB fits in a farm yard: the ground between the two compounds, or the lane between the fields.
function inFarm(x, y, r) {
  for (const f of FARMS) {
    if (Math.abs(x - f.x) <= 475 - r && Math.abs(y - f.y) <= 105 - r) return true;
    if (Math.abs(x - f.x) <= 150 - r) {
      const d = (y - f.y) * (f.up ? -1 : 1);
      if (d >= 175 + r && d <= 395 - r) return true;
    }
  }
  return false;
}
// Spots a FOB can try in one farm: three in the yard and one in the lane between the fields.
function farmFobSpots(f) {
  const s = f.up ? -1 : 1;
  return [{ x: f.x, y: f.y }, { x: f.x - 300, y: f.y }, { x: f.x + 300, y: f.y }, { x: f.x, y: f.y + s * 285 }];
}
function farmAt(x, y) {
  for (const f of FARMS) if (Math.abs(x - f.x) <= 1120 && Math.abs(y - f.y) <= 470) return f;
  return null;
}

function fobCount(team) {
  let n = 0;
  for (const b of state.buildings) if (!b.dead && b.team === team && b.type === 'fob') n++;
  return n;
}

// Where an engineer squad walks next on a FOB build order. The yard is open on its north and
// south sides only, so a squad outside the farm goes round the compounds and in along the lane.
function buildWaypoint(u, o) {
  const f = farmAt(o.x, o.y);
  if (!f) return { x: o.x, y: o.y };
  const dx = u.x - f.x, dy = u.y - f.y;
  const gateY = f.y + (f.up ? -1 : 1) * 320; // the lane mouth on the field side
  if (Math.abs(dx) <= 150) return { x: o.x, y: o.y };                        // on the lane column
  if (Math.abs(dy) <= 105 && Math.abs(dx) <= 490) return { x: o.x, y: o.y }; // in the yard
  if (Math.hypot(u.x - o.x, u.y - o.y) <= 40) return { x: o.x, y: o.y };
  // East or west of the compounds: first step out of the compound band, then line up.
  if (Math.abs(dy) < 200) return { x: u.x, y: gateY };
  return { x: o.x, y: gateY };
}

// Engineer squads on a FOB build order (walking to the farm or building).
function pendingFobs(team) {
  let n = 0;
  for (const u of state.units) {
    if (!u.dead && u.team === team && u.order && u.order.type === 'build') n++;
  }
  return n;
}

// The engineer squad that builds a new FOB: the selected one, else the nearest one.
function engineerFor(team, x, y) {
  for (const e of state.selection) {
    if (e && !e.dead && e.kind === 'unit' && e.team === team && e.type === 'poland_engineer') return e;
  }
  let best = null, bd = Infinity;
  for (const u of state.units) {
    if (u.dead || u.team !== team || u.type !== 'poland_engineer') continue;
    const d = Math.hypot(u.x - x, u.y - y);
    if (d < bd) { bd = d; best = u; }
  }
  return best;
}

// A new order cancels a FOB build. The player gets the money back.
function cancelBuilds(units) {
  for (const u of units) {
    if (u.order && u.order.type === 'build') {
      u.order = null;
      if (u.team === 'player') {
        state.credits.player += BUILDING_TYPES.fob.cost;
        toast('FOB build cancelled \u2014 money refunded');
      }
    }
  }
}

function tryPlace(wx, wy) {
  const type = state.placing;
  const def = BUILDING_TYPES[type];
  if (type === 'fob' && fobCount('player') + pendingFobs('player') >= MAX_FOBS) { toast('FOB limit reached (' + MAX_FOBS + ')'); state.placing = null; return; }
  if (state.credits.player < def.cost) { toast('Not enough money'); state.placing = null; return; }
  const res = canPlaceAt(type, 'player', wx, wy);
  if (!res.ok) { toast(res.reason); return; }
  if (type === 'fob') {
    const eng = engineerFor('player', wx, wy);
    if (!eng) { toast('Build an Engineer Squad to build a FOB'); state.placing = null; return; }
    state.credits.player -= def.cost;
    eng.order = { type: 'build', x: wx, y: wy, t: 0 };
    eng.target = null; eng.autoTarget = false; eng.focus = null;
    addMarker(wx, wy, '#ffd24a');
    toast('Engineer squad moves to build the FOB (' + FOB_BUILD_TIME + ' s)');
    sfxOrder();
    if (!(state.keys['ShiftLeft'] || state.keys['ShiftRight'])) state.placing = null;
    return;
  }
  state.credits.player -= def.cost;
  placeBuilding(type, 'player', wx, wy);
  sfxBuild();
  if (!(state.keys['ShiftLeft'] || state.keys['ShiftRight'])) state.placing = null;
}

function togglePlacing(type) {
  // FOBs and base buildings are disabled: keep the map, terrain and mechanics only.
  return;
  if (state.over || state.paused) return;
  if (state.placing === type) { state.placing = null; return; }
  if (type === 'fob') {
    if (fobCount('player') + pendingFobs('player') >= MAX_FOBS) { toast('FOB limit reached (' + MAX_FOBS + ')'); return; }
    let hasEng = false;
    for (const u of state.units) if (!u.dead && u.team === 'player' && u.type === 'poland_engineer') { hasEng = true; break; }
    if (!hasEng) { toast('Build an Engineer Squad to build a FOB'); return; }
  }
  if (state.credits.player < BUILDING_TYPES[type].cost) { toast('Not enough money'); return; }
  state.placing = type;
  if (type === 'fob') toast('Place FOB \u2014 click or tap a farm (yellow marks). Your engineer squad builds it. Esc cancels.');
  else toast('Place ' + BUILDING_TYPES[type].name + ' \u2014 click or tap a spot. Esc cancels.');
}

/* ===================== Production ===================== */
// Rally point of a team: a set ground point, a FOB, or the HQ by default.
function getRally(team) {
  if (team === 'player' && state.rally) {
    if (state.rally.fobId) {
      const f = state.buildings.find(b => !b.dead && b.id === state.rally.fobId);
      if (f) return { x: f.x, y: f.y, r: f.radius };
    } else if (typeof state.rally.x === 'number') {
      return { x: state.rally.x, y: state.rally.y, r: 0 };
    }
  }
  if (team === 'enemy' && state.ai && state.ai.rallyFobId) {
    const f = state.buildings.find(b => !b.dead && b.id === state.ai.rallyFobId);
    if (f) return { x: f.x, y: f.y, r: f.radius };
  }
  const hq = state.buildings.find(b => !b.dead && b.team === team && b.type === 'hq');
  return hq ? { x: hq.x, y: hq.y, r: hq.radius } : null;
}

function rallyLabel() {
  if (state.rally && state.rally.fobId) return 'FOB';
  if (state.rally && typeof state.rally.x === 'number') return 'point';
  return 'HQ';
}

// New units enter at their own map edge, then walk to the rally point.
function spawnFromBorder(team, type) {
  const r = getRally(team);
  const rx = r ? r.x : WORLD_W / 2;
  const x = clamp(rx + rand(-50, 50), 40, WORLD_W - 40);
  const y = team === 'player' ? WORLD_H - 16 : 16;
  let order = null;
  if (r) {
    const a = Math.random() * Math.PI * 2;
    const off = (r.r || 0) + 34;
    order = {
      type: 'move',
      x: clamp(r.x + Math.cos(a) * off + rand(-10, 10), 20, WORLD_W - 20),
      y: clamp(r.y + Math.sin(a) * off + rand(-10, 10), 20, WORLD_H - 20),
    };
  }
  const u = addUnit(type, team, x, y, order);
  u.angle = team === 'player' ? -Math.PI / 2 : Math.PI / 2;
  placeSquadMembers(u);
  return u;
}

// One production line per team. Each order waits its build time, then the unit enters the map.
function updateProduction(dt) {
  for (const team of ['player', 'enemy']) {
    const prod = state.prod[team];
    if (!prod.queue.length) { prod.timer = 0; continue; }
    const type = prod.queue[0];
    const def = UNIT_TYPES[type];
    if (!def) { prod.queue.shift(); prod.timer = 0; continue; }
    prod.timer += dt;
    if (prod.timer >= def.time) {
      prod.timer = 0;
      prod.queue.shift();
      spawnFromBorder(team, type);
      state.stats.built[team]++;
      if (team === 'player') sfxReady();
    }
  }
}

function queueUnit(type) {
  // Units are disabled: keep the map, terrain and mechanics only.
  return;
  if (state.over || state.paused) return;
  if (!unitAvailable(type, state.date)) { toast('This unit is not in service on this date'); return; }
  const def = UNIT_TYPES[type];
  const prod = state.prod.player;
  if (prod.queue.length >= 8) { toast('Order queue is full'); return; }
  if (state.credits.player < def.cost) { toast('Not enough money'); return; }
  if (state.manpower.player < def.mp) { toast('Not enough manpower'); return; }
  if (type === 'poland_engineer') {
    let n = prod.queue.filter(q => q === 'poland_engineer').length;
    for (const u of state.units) if (!u.dead && u.team === 'player' && u.type === 'poland_engineer') n++;
    if (n >= MAX_ENGINEERS) { toast('Engineer limit reached (' + MAX_ENGINEERS + ')'); return; }
  }
  if (countArmy('player') + prod.queue.length >= MAX_PLAYER_UNITS) { toast('Unit cap reached'); return; }
  state.credits.player -= def.cost;
  state.manpower.player -= def.mp;
  prod.queue.push(type);
}

/* ===================== Squad merge ===================== */
const MERGE_RADIUS = 160; // squads must stand this close (in metres) to merge into one

// Two or more squads stand close enough to merge.
function squadsTogether(list) {
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      if (Math.hypot(list[i].x - list[j].x, list[i].y - list[j].y) > MERGE_RADIUS) return false;
    }
  }
  return true;
}

// Pick the squad that takes the men and the squads that give them. The receiver is the squad
// with the most men that still has an empty place. The other squads give their men to the
// receiver until it is full. A donor that still has men stays on the map as a smaller squad.
// Returns null when the squads cannot merge.
function mergePlan(list) {
  if (list.length < 2) return null;
  if (list.some(u => u.type !== list[0].type)) return null;
  if (UNIT_TYPES[list[0].type].vehicle) return null; // one-hull vehicles do not merge
  const team = list[0].team;
  if (list.some(u => u.team !== team)) return null;
  const cap = SQUADS[list[0].type].length;
  let receiver = null;
  for (const u of list) {
    if (aliveMembers(u) >= cap) continue;
    if (!receiver || aliveMembers(u) > aliveMembers(receiver)
        || (aliveMembers(u) === aliveMembers(receiver) && u.hp > receiver.hp)) receiver = u;
  }
  if (!receiver) return null;
  const donors = list.filter(u => u !== receiver && aliveMembers(u) > 0)
    .sort((a, b) => aliveMembers(a) - aliveMembers(b));
  if (!donors.length) return null;
  return { receiver, donors };
}

// Move the soldiers of the donors into the empty places of the receiver. A soldier keeps his
// role, body parts and ammo, and stands in the new formation. A donor with no men left leaves
// the map. This is not a combat loss: no soldier died. Returns the receiver when soldiers moved,
// or null.
function mergeSquads(list) {
  const plan = mergePlan(list);
  if (!plan) return null;
  const { receiver, donors } = plan;
  const c = Math.cos(receiver.angle), s = Math.sin(receiver.angle);
  const sq = SQUADS[receiver.type];
  let moved = 0;
  for (const d of donors) {
    let taken = 0;
    for (let i = 0; i < d.members.length; i++) {
      const m = d.members[i];
      if (m.dead) continue;
      const slot = receiver.members.findIndex(r => r.dead);
      if (slot < 0) break;
      const role = m.role;
      const holeX = m.slotX, holeY = m.slotY;
      m.slotX = sq[slot][0]; m.slotY = sq[slot][1];
      m.cd = 0; m.target = null; m.autoTarget = false; m.flash = 0; m.recoil = 0; m.order = null;
      m.x = receiver.x + c * m.slotX - s * m.slotY;
      m.y = receiver.y + s * m.slotX + c * m.slotY;
      m.angle = receiver.angle;
      m.squad = receiver;
      receiver.members[slot] = m;
      // Leave an empty place in the donor squad, so one soldier is never in two squads.
      d.members[i] = makeHole(d.team, role, holeX, holeY, d.x, d.y, d);
      taken++; moved++;
    }
    if (!taken) continue;
    // A mortar team that leaves the map hands its mortar to the receiver, or leaves it on the ground.
    if (!aliveMembers(d) && isMortarSquad(d) && d.hasMortar) {
      if (!receiver.hasMortar) {
        receiver.hasMortar = true;
        receiver.mortarAmmo = Math.min(UNIT_TYPES[receiver.type].ammo, (receiver.mortarAmmo || 0) + (d.mortarAmmo || 0));
        d.hasMortar = false; d.mortarAmmo = 0;
      } else {
        dropMortar(d);
      }
    }
    const dt = squadTotals(d);
    d.hp = dt.hp; d.maxHp = dt.maxHp; d.ammo = dt.ammo;
    if (!dt.alive) d.dead = true;
    else settleMorale(d);
  }
  if (!moved) return null;
  const t = squadTotals(receiver);
  receiver.hp = t.hp; receiver.maxHp = t.maxHp; receiver.ammo = t.ammo;
  settleMorale(receiver);
  return receiver;
}

function selectedSquads() {
  return state.selection.filter(e => !e.dead && e.kind === 'unit' && e.team === 'player');
}

// True when the selected player squads can merge now. Drives the look of the Merge button.
function canMerge() {
  const list = selectedSquads();
  return list.length >= 2 && squadsTogether(list) && !!mergePlan(list);
}

// Reinforce a squad: fill its empty slots with new soldiers. Each man costs 1 MP.
// This complements merge: instead of combining squads, you top up a squad in place.
function reinforceSquad(u) {
  if (!u || u.dead || u.kind !== 'unit') return 0;
  const slots = [];
  for (let i = 0; i < u.members.length; i++) {
    if (u.members[i].dead) slots.push(i);
  }
  if (!slots.length) return 0;
  let added = 0;
  for (const i of slots) {
    if (state.manpower.player < 1) break;
    const sq = SQUADS[u.type];
    const roleKey = sq[i][2];
    const m = makeMember(u.team, roleKey, sq[i][0], sq[i][1], !!UNIT_TYPES[u.type].vehicle);
    m.squad = u; m.id = state.nextId++;
    m.x = u.x; m.y = u.y; m.angle = u.angle;
    u.members[i] = m;
    state.manpower.player -= 1;
    added++;
  }
  if (added) {
    const t = squadTotals(u);
    u.hp = t.hp; u.maxHp = t.maxHp; u.ammo = t.ammo;
    settleMorale(u);
  }
  return added;
}

function reinforceSelectedSquads() {
  if (!state || screen !== 'game' || state.over || state.paused) return;
  const list = selectedSquads();
  if (!list.length) { toast('Select a squad to reinforce'); return; }
  let total = 0;
  for (const u of list) total += reinforceSquad(u);
  if (total) {
    sfxOrder();
    toast('Reinforced: ' + total + ' man' + (total > 1 ? 's' : ''));
  } else if (state.manpower.player < 1) {
    toast('Not enough manpower');
  } else {
    toast('Squad is full');
  }
}

// Player action: merge the selected squads into one. The receiver stays selected.
function mergeSelectedSquads() {
  if (!state || screen !== 'game' || state.over || state.paused) return;
  const list = selectedSquads();
  if (list.length < 2) { toast('Select two or more squads'); return; }
  if (list.some(u => UNIT_TYPES[u.type].vehicle)) { toast('Vehicles cannot merge'); return; }
  if (list.some(u => u.type !== list[0].type)) { toast('Only squads of the same type can merge'); return; }
  if (!squadsTogether(list)) { toast('Bring the squads closer to merge'); return; }
  const receiver = mergeSquads(list);
  if (!receiver) { toast('No room to merge'); return; }
  state.selection = [receiver];
  sfxOrder();
  toast('Squads merged: ' + aliveMembers(receiver) + ' men');
}

/* ===================== Squad split ===================== */
// True when the selection can split. Selected soldiers make one new squad. Selected squads
// split in half.
function canSplit() {
  if (!state || screen !== 'game' || state.over) return false;
  const sel = state.selection.filter(e => !e.dead && e.team === 'player');
  if (!sel.length) return false;
  const units = sel.filter(e => e.kind === 'unit');
  const men = sel.filter(e => e.kind === 'soldier' && e.squad && !e.squad.dead);
  if (men.length && units.length) return false;
  if (!men.length && !units.length) return false;
  if (men.length && men.length === sel.length) {
    const type = men[0].squad.type;
    if (UNIT_TYPES[type].vehicle) return false;
    if (men.some(m => m.squad.type !== type)) return false;
    if (men.length > SQUADS[type].length) return false;
    const counts = new Map();
    for (const m of men) counts.set(m.squad, (counts.get(m.squad) || 0) + 1);
    for (const [u, n] of counts) if (n >= aliveMembers(u)) return false;
    return true;
  }
  if (units.length && units.length === sel.length) {
    return units.every(u => !UNIT_TYPES[u.type].vehicle && aliveMembers(u) >= 2);
  }
  return false;
}

// Make a dead place in a squad. The place keeps the formation slot and the roster role.
function makeHole(team, role, slotX, slotY, x, y, squad) {
  const h = makeMember(team, role, slotX, slotY, false);
  h.dead = true; h.ammo = 0; h.mag = 0; h.reload = 0; h.x = x; h.y = y;
  h.squad = squad; h.id = state.nextId++;
  return h;
}

// Make a new squad of the same type from selected soldiers. Each man keeps his role, body parts
// and ammo. The new squad starts where the men stand. A mortar stays with the first squad: the
// new squad fights on foot.
function splitSoldiersOut(men) {
  const type = men[0].squad.type;
  if (men.some(m => m.squad.type !== type)) { toast('Only soldiers of the same type can split into one squad'); return null; }
  if (UNIT_TYPES[type].vehicle) { toast('Vehicles cannot split'); return null; }
  const sq = SQUADS[type];
  if (men.length > sq.length) { toast('Too many men for one squad'); return null; }
  const counts = new Map();
  for (const m of men) counts.set(m.squad, (counts.get(m.squad) || 0) + 1);
  for (const [u, n] of counts) if (n >= aliveMembers(u)) { toast('Leave at least one man in the squad'); return null; }
  let cx = 0, cy = 0;
  for (const m of men) { cx += m.x; cy += m.y; }
  cx = clamp(cx / men.length, 20, WORLD_W - 20);
  cy = clamp(cy / men.length, 20, WORLD_H - 20);
  const nu = addUnit(type, 'player', cx, cy, null);
  nu.angle = men[0].squad.angle;
  if (isMortarSquad(nu)) { nu.hasMortar = false; nu.mortarAmmo = 0; nu.mortarSetup = false; }
  nu.members = sq.map(([sx, sy, role]) => makeHole('player', role, sx, sy, cx, cy, nu));
  men.forEach((m, i) => {
    const src = m.squad;
    const si = src.members.indexOf(m);
    if (si >= 0) src.members[si] = makeHole(src.team, sq[si][2], sq[si][0], sq[si][1], src.x, src.y, src);
    m.slotX = sq[i][0]; m.slotY = sq[i][1];
    m.squad = nu; m.order = null; m.target = null; m.autoTarget = false;
    m.cd = 0; m.flash = 0; m.recoil = 0;
    nu.members[i] = m;
  });
  placeSquadMembers(nu);
  for (const u of counts.keys()) {
    const t = squadTotals(u);
    u.hp = t.hp; u.maxHp = t.maxHp; u.ammo = t.ammo;
    if (!t.alive) u.dead = true;
    else settleMorale(u);
  }
  const nt = squadTotals(nu);
  nu.hp = nt.hp; nu.maxHp = nt.maxHp; nu.ammo = nt.ammo;
  settleMorale(nu);
  return nu;
}

// Split one squad in two. Every second living man goes to a new squad of the same type. The
// first squad keeps the mortar. A move order is copied to the new squad.
function splitSquadHalf(u) {
  const sq = SQUADS[u.type];
  const living = [];
  for (let i = 0; i < u.members.length; i++) if (!u.members[i].dead) living.push(i);
  if (living.length < 2) return null;
  const moving = [];
  for (let k = 0; k < living.length; k++) if (k % 2 === 1) moving.push(living[k]);
  if (!moving.length) return null;
  const nx = clamp(u.x + Math.cos(u.angle + Math.PI / 2) * 18, 20, WORLD_W - 20);
  const ny = clamp(u.y + Math.sin(u.angle + Math.PI / 2) * 18, 20, WORLD_H - 20);
  let order = null;
  if (u.order && (u.order.type === 'move' || u.order.type === 'attackMove')) order = { type: u.order.type, x: u.order.x, y: u.order.y };
  const nu = addUnit(u.type, u.team, nx, ny, order);
  nu.angle = u.angle;
  if (isMortarSquad(nu)) { nu.hasMortar = false; nu.mortarAmmo = 0; nu.mortarSetup = false; }
  nu.members = sq.map(([sx, sy, role]) => makeHole(u.team, role, sx, sy, nx, ny, nu));
  moving.forEach((si, k) => {
    const m = u.members[si];
    u.members[si] = makeHole(u.team, sq[si][2], sq[si][0], sq[si][1], u.x, u.y, u);
    m.slotX = sq[k][0]; m.slotY = sq[k][1];
    m.squad = nu; m.order = null; m.target = null; m.autoTarget = false;
    m.cd = 0; m.flash = 0; m.recoil = 0;
    nu.members[k] = m;
  });
  placeSquadMembers(nu);
  const ta = squadTotals(u);
  u.hp = ta.hp; u.maxHp = ta.maxHp; u.ammo = ta.ammo;
  const tb = squadTotals(nu);
  nu.hp = tb.hp; nu.maxHp = tb.maxHp; nu.ammo = tb.ammo;
  settleMorale(u);
  settleMorale(nu);
  return nu;
}

// Player action: split the selected soldiers into a new squad, or split each selected squad
// in half.
function splitSelectedSquads() {
  if (!state || screen !== 'game' || state.over || state.paused) return;
  const sel = state.selection.filter(e => !e.dead && e.team === 'player');
  const units = sel.filter(e => e.kind === 'unit');
  const men = sel.filter(e => e.kind === 'soldier' && e.squad && !e.squad.dead);
  if (!sel.length) { toast('Select a squad or soldiers to split'); return; }
  if (men.length && units.length) { toast('Select soldiers or squads to split, not both'); return; }
  if (men.length) {
    const nu = splitSoldiersOut(men);
    if (!nu) return;
    state.selection = [nu];
    sfxOrder();
    toast('New squad formed: ' + aliveMembers(nu) + ' men');
    return;
  }
  if (units.length) {
    if (units.some(u => UNIT_TYPES[u.type].vehicle)) { toast('Vehicles cannot split'); return; }
    if (units.some(u => aliveMembers(u) < 2)) { toast('A squad needs two or more men to split'); return; }
    const made = [];
    for (const u of units) {
      if (countArmy('player') >= MAX_PLAYER_UNITS) break;
      const nu = splitSquadHalf(u);
      if (nu) made.push(nu);
    }
    if (!made.length) { toast('A squad needs two or more men to split'); return; }
    state.selection = made;
    sfxOrder();
    toast(made.length === 1 ? 'Squad split: ' + aliveMembers(made[0]) + ' men' : 'Squads split');
    return;
  }
  toast('Select a squad or soldiers to split');
}

/* ===================== Supply trucks ===================== */
function ammoStore(team) {
  let sum = 0;
  for (const b of state.buildings) {
    if (!b.dead && b.team === team && typeof b.ammo === 'number') sum += b.ammo;
  }
  return sum;
}

// Nearest own building that holds ammo. Units with no ammo go there to rearm.
function ammoSourceFor(u) {
  let best = null, bd = Infinity;
  for (const b of state.buildings) {
    if (b.dead || b.team !== u.team || !(b.ammo >= 1)) continue;
    const d = Math.hypot(b.x - u.x, b.y - u.y);
    if (d < bd) { bd = d; best = b; }
  }
  return best;
}

function addTruck(role, team, x, y, destId, cargo) {
  const t = { id: state.nextId++, role, team, x, y, angle: 0, destId, cargo: cargo || 0, radius: 11, dead: false };
  const dest = state.buildings.find(b => !b.dead && b.id === destId);
  if (dest) t.angle = Math.atan2(dest.y - y, dest.x - x);
  state.trucks.push(t);
  return t;
}

// Supply truck: enters from the map border and brings manpower and ammo to the HQ.
function dispatchSupplyTruck(team, hq) {
  if (state.manpower[team] >= SUPPLY.mpCap && hq.ammo >= BUILDING_TYPES.hq.ammoCap) return false;
  const x = clamp(hq.x + rand(-60, 60), 40, WORLD_W - 40);
  const y = team === 'player' ? WORLD_H - 12 : 12;
  addTruck('supply', team, x, y, hq.id, 0);
  return true;
}

// Ammo truck: loads ammo at the HQ and drives it to the own FOB that needs it most.
function dispatchAmmoTruck(team) {
  const hq = state.buildings.find(b => !b.dead && b.team === team && b.type === 'hq');
  if (!hq || hq.ammo < SUPPLY.ammoMin) return;
  const active = state.trucks.filter(t => t.role === 'ammo' && t.team === team);
  if (active.length >= SUPPLY.ammoTruckMax) return;
  const busy = new Set(active.map(t => t.destId));
  const cap = BUILDING_TYPES.fob.ammoCap;
  let best = null, bestShare = Infinity;
  for (const b of state.buildings) {
    if (b.dead || b.team !== team || b.type !== 'fob' || busy.has(b.id)) continue;
    if (b.ammo >= cap * SUPPLY.fobNeed) continue;
    const share = b.ammo / cap;
    if (share < bestShare) { bestShare = share; best = b; }
  }
  if (!best) return;
  const cargo = Math.min(SUPPLY.ammoCarry, cap - best.ammo, Math.floor(hq.ammo));
  if (cargo <= 0) return;
  hq.ammo -= cargo;
  const a = Math.atan2(best.y - hq.y, best.x - hq.x);
  addTruck('ammo', team, hq.x + Math.cos(a) * (hq.radius + 4), hq.y + Math.sin(a) * (hq.radius + 4), best.id, cargo);
}

function updateTrucks(dt) {
  for (const t of state.trucks) {
    if (t.dead) continue;
    const dest = state.buildings.find(b => !b.dead && b.id === t.destId);
    if (!dest) { t.dead = true; continue; }
    const stop = dest.radius + 12;
    const arrived = !moveToward(t, dest.x, dest.y, TRUCK_SPEED, dt, stop);
    resolveTerrain(t, dt);
    if (arrived) {
      // Deliver the load.
      if (t.role === 'supply') {
        state.manpower[t.team] = Math.min(SUPPLY.mpCap, state.manpower[t.team] + SUPPLY.manpower);
        if (typeof dest.ammo === 'number') dest.ammo = Math.min(BUILDING_TYPES[dest.type].ammoCap, dest.ammo + SUPPLY.ammo);
      } else {
        const cap = BUILDING_TYPES[dest.type].ammoCap;
        if (typeof dest.ammo === 'number' && cap) dest.ammo = Math.min(cap, dest.ammo + t.cargo);
      }
      puff(dest.x, dest.y, t.role === 'ammo' ? '#ffd24a' : '#7dffb2');
      if (t.team === 'player') sfxDeliver(t.role);
      t.dead = true;
    }
  }
  state.trucks = state.trucks.filter(t => !t.dead);

  for (const team of ['player', 'enemy']) {
    const hq = state.buildings.find(b => !b.dead && b.team === team && b.type === 'hq');
    if (!hq) continue;
    const sp = state.supply[team];
    sp.timer -= dt;
    // One truck every interval, on any map size. The drive from the map edge does not add to the interval.
    if (sp.timer <= 0) {
      if (dispatchSupplyTruck(team, hq)) sp.timer = SUPPLY.interval;
      else sp.timer = 1;
    }
    state.ammoTimer[team] -= dt;
    if (state.ammoTimer[team] <= 0) {
      state.ammoTimer[team] = 1.5;
      dispatchAmmoTruck(team);
    }
  }
}

/* ===================== Enemy AI ===================== */
// Pick a FOB spot: the free farm nearest to the own buildings. FOBs go only in farms.
function findFobSpot(team) {
  const own = state.buildings.filter(b => !b.dead && b.team === team);
  if (!own.length) return null;
  let best = null, bd = Infinity;
  for (const f of FARMS) {
    // One own FOB in a farm is enough. Try the next farm. Skip farms with a FOB under build.
    let used = false;
    for (const b of own) {
      const a = farmAt(b.x, b.y);
      if (a === f) { used = true; break; }
    }
    if (!used) {
      for (const u of state.units) {
        if (u.dead || u.team !== team || !u.order || u.order.type !== 'build') continue;
        if (farmAt(u.order.x, u.order.y) === f) { used = true; break; }
      }
    }
    if (used) continue;
    let d = Infinity;
    for (const b of own) d = Math.min(d, Math.hypot(b.x - f.x, b.y - f.y));
    if (d >= bd) continue;
    for (const s of farmFobSpots(f)) {
      if (!canPlaceAt('fob', team, s.x, s.y).ok) continue;
      bd = d; best = s; break;
    }
  }
  return best;
}

function aiPickWaveTarget() {
  const hq = state.buildings.find(b => !b.dead && b.team === 'player' && b.type === 'hq');
  if (hq) return { x: hq.x, y: hq.y };
  const pb = state.buildings.find(b => !b.dead && b.team === 'player');
  if (pb) return { x: pb.x, y: pb.y };
  const pu = state.units.find(u => !u.dead && u.team === 'player');
  if (pu) return { x: pu.x, y: pu.y };
  return null;
}

function aiDecide() {
  if (state.over) return;
  const ai = state.ai;
  const buildings = state.buildings.filter(b => b.team === 'enemy' && !b.dead);
  const fobs = buildings.filter(b => b.type === 'fob');
  const army = state.units.filter(u => u.team === 'enemy' && !u.dead);
  const cr = () => state.credits.enemy;

  // Engineer squads build the FOBs. One idle engineer squad takes the next farm.
  const prod = state.prod.enemy;
  const engineers = army.filter(u => u.type === 'poland_engineer');
  const fighters = army.filter(u => u.type !== 'poland_engineer');
  const pending = army.filter(u => u.order && u.order.type === 'build').length;
  if (fobs.length + pending < MAX_FOBS && cr() >= BUILDING_TYPES.fob.cost) {
    const eng = engineers.find(u => !u.order);
    if (eng) {
      const spot = findFobSpot('enemy');
      if (spot) {
        state.credits.enemy -= BUILDING_TYPES.fob.cost;
        eng.order = { type: 'build', x: spot.x, y: spot.y, t: 0 };
        eng.target = null; eng.autoTarget = false; eng.focus = null;
      }
    }
  }
  // Rally new units at the FOB nearest to the player base.
  const goal = aiPickWaveTarget();
  if (fobs.length && goal) {
    let near = null, bd = Infinity;
    for (const f of fobs) {
      const d = Math.hypot(goal.x - f.x, goal.y - f.y);
      if (d < bd) { bd = d; near = f; }
    }
    if (near) ai.rallyFobId = near.id;
  }

  // Order units: one order per decision, while the queue has room.
  const cap = ai.maxUnits || MAX_ENEMY_UNITS;
  if (prod.queue.length < 4 && army.length + queuedCount('enemy') < cap) {
    const engDef = UNIT_TYPES.poland_engineer;
    const queuedEng = prod.queue.filter(q => q === 'poland_engineer').length;
    if (engineers.length + queuedEng < MAX_ENGINEERS && cr() >= engDef.cost && state.manpower.enemy >= engDef.mp) {
      state.credits.enemy -= engDef.cost;
      state.manpower.enemy -= engDef.mp;
      prod.queue.push('poland_engineer');
    } else {
      let type = 'poland_rifle';
      let def = UNIT_TYPES[type];
      if (cr() < def.cost || state.manpower.enemy < def.mp) { type = 'poland_rifle'; def = UNIT_TYPES.poland_rifle; }
      if (cr() >= def.cost && state.manpower.enemy >= def.mp) {
        state.credits.enemy -= def.cost;
        state.manpower.enemy -= def.mp;
        prod.queue.push(type);
      }
    }
  }

  // Crippled squads fall back to the rally point and do not join the attack waves.
  const ready = [];
  const rally = getRally('enemy');
  for (const u of fighters) {
    if (UNIT_TYPES[u.type].vehicle || !squadBroken(u)) { ready.push(u); continue; }
    if (rally && !u.order && Math.hypot(u.x - rally.x, u.y - rally.y) > 450) {
      u.order = { type: 'move', x: rally.x + rand(-60, 60), y: rally.y + rand(-60, 60) };
      u.target = null;
    }
  }

  // Crippled squads that are close together merge into one fit squad, so they can attack again.
  const weak = fighters.filter(u => !UNIT_TYPES[u.type].vehicle && squadBroken(u));
  if (weak.length >= 2) {
    const used = new Set();
    for (const a of weak) {
      if (used.has(a)) continue;
      const group = [a];
      for (const b of weak) {
        if (b === a || used.has(b)) continue;
        if (group.every(g => Math.hypot(g.x - b.x, g.y - b.y) <= MERGE_RADIUS)) group.push(b);
      }
      if (group.length < 2) continue;
      for (const g of group) used.add(g);
      mergeSquads(group);
    }
  }

  // Defend a building when the player gets close: the HQ or a FOB.
  let threat = null, threatD = 430;
  for (const u of state.units) {
    if (u.dead || u.team !== 'player') continue;
    for (const b of buildings) {
      const d = Math.hypot(u.x - b.x, u.y - b.y);
      if (d < threatD) { threatD = d; threat = u; }
    }
  }
  if (threat) {
    if (ai.waveTimer <= 0) {
      for (const u of fighters) {
        if (u.fallback > 0) continue; // a squad that falls back finishes its fallback first
        u.order = { type: 'attackMove', x: threat.x + rand(-50, 50), y: threat.y + rand(-50, 50) }; u.target = null;
      }
      ai.waveTimer = 10;
    }
    return;
  }

  // Attack wave with the fit squads.
  if (ai.waveTimer <= 0 && ready.length >= ai.waveSize) {
    const target = aiPickWaveTarget();
    if (target) {
      for (const u of ready) { u.order = { type: 'attackMove', x: target.x + rand(-70, 70), y: target.y + rand(-70, 70) }; u.target = null; }
      ai.waveTimer = Math.max(16, 26 - Math.min(10, state.time * 0.05));
      ai.waveSize = Math.min(12, ai.waveSize + 1);
    }
  }
}

/* ===================== Main update ===================== */
function update(dt) {
  state.time += dt;

  state.credits.player += incomeRate('player') * dt;
  state.credits.enemy += incomeRate('enemy') * dt;

  updateProduction(dt);
  updateTrucks(dt);

  for (const u of state.units) {
    if (u.dead) continue;
    const px = u.x, py = u.y;
    updateUnit(u, dt);
    if (u.dead) continue;
    // A squad that moved this tick carries its mortar packed. When it holds, the mortar is set up.
    u.movingNow = Math.hypot(u.x - px, u.y - py) > 0.02;
    u.mortarSetup = isMortarSquad(u) && u.hasMortar && !u.movingNow;
    for (const m of u.members) if (!m.dead) updateMember(u, m, dt);
    if (UNIT_TYPES[u.type].vehicle) {
      // A vehicle is one hull: its gunner sits at the center and turns the RWS in place.
      for (const m of u.members) if (!m.dead) { m.x = u.x; m.y = u.y; m.radius = 10; }
      continue;
    }
    separateMembers(u);
    // Squad center follows the average of its living soldiers, so a squad with men on their own
    // still shows its ring and health bar in the right place. Only do this while the squad is
    // moving or has an order: an idle squad keeps its center so its men stop circling their slots.
    if (u.movingNow || u.order || u.target) {
      let sx = 0, sy = 0, n = 0;
      for (const m of u.members) if (!m.dead) { sx += m.x; sy += m.y; n++; }
      if (n) { u.x = sx / n; u.y = sy / n; }
    }
  }
  separateUnits();
  for (const u of state.units) {
    if (u.dead) continue;
    resolveBuildingCollisions(u);
    resolveTerrain(u, dt);
    if (!UNIT_TYPES[u.type].vehicle) {
      for (const m of u.members) if (!m.dead) { resolveBuildingCollisions(m); resolveTerrain(m, dt); }
    }
  }

  for (const b of state.buildings) if (!b.dead) updateBuilding(b, dt);

  updateProjectiles(dt);

  for (const p of state.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const drag = Math.max(0, 1 - 2.5 * dt);
    p.vx *= drag; p.vy *= drag;
  }
  state.particles = state.particles.filter(p => p.life > 0);

  for (const m of state.markers) m.life -= dt;
  state.markers = state.markers.filter(m => m.life > 0);

  for (const p of state.pings) p.t += dt;
  state.pings = state.pings.filter(p => p.t < 2.5);

  state.ai.decision -= dt;
  state.ai.waveTimer -= dt;
  if (state.ai.decision <= 0) {
    state.ai.decision = 0.5;
    aiDecide();
  }

  state.units = state.units.filter(u => !u.dead);
  state.buildings = state.buildings.filter(b => !b.dead);
  state.projectiles = state.projectiles.filter(p => !p.dead);
  state.selection = state.selection.filter(e => !e.dead);
}

/* ===================== Drawing helpers ===================== */
function rrect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function poly(cx, cy, sides, r, rot) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = rot + i / sides * Math.PI * 2;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  }
  ctx.closePath();
}

function drawHealthBar(x, y, w, hp, maxHp, color, height) {
  if (!settings.healthBars) return;
  const h = height || 4;
  const pad = Math.max(1, h * 0.25);
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillRect(x - w / 2 - pad, y - pad, w + pad * 2, h + pad * 2);
  ctx.fillStyle = color;
  ctx.fillRect(x - w / 2, y, w * clamp(hp / maxHp, 0, 1), h);
}

/* ===================== Terrain map (Mission 1) ===================== */
// River valley map, 20 km x 20 km. A U-shaped river valley separates the two HQs.
// Five bridges cross it, and a road links the two HQs through the middle bridge.
// 12 farm hamlets stand across the map. Each hamlet has 2 compounds, 2 grain fields
// and 1 crop plot per compound. Dirt tracks join each hamlet to the main road or a bridge.
// Forests and rocks sit between the hamlets. No item sits on the river or on a road.
// All positions are fixed data. The map is the same in every game.
// Trees, rocks, houses and the river block movement and building placement.
// Units slide along terrain, and walk along the river bank to the nearest bridge.
// The terrain keeps the same feature sizes as v20; only the map is bigger.
const RIVER_HALF = 54;     // visual half width of the water
const RIVER_BLOCK = 60;    // half width that blocks movement (water and bank)
const BRIDGE_HALF = 64;    // half width of each bridge opening
const BRIDGE_X = [2000, 6000, 10000, 14000, 18000];
const CENTER_BRIDGE = 2;   // index of the bridge on the main road
const GRID = 192;          // collision grid cell size
const HQS = [[2400, 17400], [17600, 2600]];
// Farm compounds. Each one holds a barn, a house, a shed and a stone wall.
const COMPOUNDS = [
  { x: 439, y: 15193, w: 262, h: 214 },
  { x: 1699, y: 15193, w: 262, h: 214 },
  { x: 6639, y: 16093, w: 262, h: 214 },
  { x: 7899, y: 16093, w: 262, h: 214 },
  { x: 12839, y: 15493, w: 262, h: 214 },
  { x: 14099, y: 15493, w: 262, h: 214 },
  { x: 16439, y: 14493, w: 262, h: 214 },
  { x: 17699, y: 14493, w: 262, h: 214 },
  { x: 1839, y: 4193, w: 262, h: 214 },
  { x: 3099, y: 4193, w: 262, h: 214 },
  { x: 6639, y: 4393, w: 262, h: 214 },
  { x: 7899, y: 4393, w: 262, h: 214 },
  { x: 12239, y: 4093, w: 262, h: 214 },
  { x: 13499, y: 4093, w: 262, h: 214 },
  { x: 16239, y: 5993, w: 262, h: 214 },
  { x: 17499, y: 5993, w: 262, h: 214 },
  { x: 2239, y: 9093, w: 262, h: 214 },
  { x: 3499, y: 9093, w: 262, h: 214 },
  { x: 6439, y: 8493, w: 262, h: 214 },
  { x: 7699, y: 8493, w: 262, h: 214 },
  { x: 13539, y: 8893, w: 262, h: 214 },
  { x: 14799, y: 8893, w: 262, h: 214 },
  { x: 16639, y: 8293, w: 262, h: 214 },
  { x: 17899, y: 8293, w: 262, h: 214 },
];
const FIELDS = [
  { x: 335, y: 15585, w: 420, h: 210, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 805, y: 15585, w: 400, h: 220, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 255, y: 15290, w: 314, h: 330, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 1595, y: 15585, w: 380, h: 200, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 2065, y: 15585, w: 430, h: 225, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 2145, y: 15290, w: 317, h: 319, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 6535, y: 15915, w: 400, h: 210, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 7005, y: 15915, w: 415, h: 223, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 6455, y: 16190, w: 312, h: 300, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 7795, y: 15915, w: 390, h: 205, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 8265, y: 15915, w: 425, h: 215, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 8345, y: 16190, w: 310, h: 325, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 12735, y: 15315, w: 420, h: 210, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 13205, y: 15315, w: 400, h: 220, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 12655, y: 15590, w: 314, h: 330, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 13995, y: 15315, w: 380, h: 200, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 14465, y: 15315, w: 430, h: 225, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 14545, y: 15590, w: 317, h: 319, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 16335, y: 14315, w: 400, h: 210, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 16805, y: 14315, w: 415, h: 223, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 16255, y: 14590, w: 312, h: 300, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 17595, y: 14315, w: 390, h: 205, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 18065, y: 14315, w: 425, h: 215, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 18145, y: 14590, w: 310, h: 325, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 1735, y: 4585, w: 420, h: 210, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 2205, y: 4585, w: 400, h: 220, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 1655, y: 4290, w: 314, h: 330, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 2995, y: 4585, w: 380, h: 200, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 3465, y: 4585, w: 430, h: 225, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 3545, y: 4290, w: 317, h: 319, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 6535, y: 4785, w: 400, h: 210, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 7005, y: 4785, w: 415, h: 223, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 6455, y: 4490, w: 312, h: 300, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 7795, y: 4785, w: 390, h: 205, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 8265, y: 4785, w: 425, h: 215, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 8345, y: 4490, w: 310, h: 325, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 12135, y: 4485, w: 420, h: 210, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 12605, y: 4485, w: 400, h: 220, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 12055, y: 4190, w: 314, h: 330, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 13395, y: 4485, w: 380, h: 200, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 13865, y: 4485, w: 430, h: 225, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 13945, y: 4190, w: 317, h: 319, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 16135, y: 5815, w: 400, h: 210, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 16605, y: 5815, w: 415, h: 223, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 16055, y: 6090, w: 312, h: 300, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 17395, y: 5815, w: 390, h: 205, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 17865, y: 5815, w: 425, h: 215, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 17945, y: 6090, w: 310, h: 325, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 2135, y: 9485, w: 420, h: 210, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 2605, y: 9485, w: 400, h: 220, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 2055, y: 9190, w: 314, h: 330, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 3395, y: 9485, w: 380, h: 200, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 3865, y: 9485, w: 430, h: 225, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 3945, y: 9190, w: 317, h: 319, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 6335, y: 8885, w: 400, h: 210, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 6805, y: 8885, w: 415, h: 223, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 6255, y: 8590, w: 312, h: 300, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 7595, y: 8885, w: 390, h: 205, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 8065, y: 8885, w: 425, h: 215, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 8145, y: 8590, w: 310, h: 325, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 13435, y: 8715, w: 420, h: 210, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 13905, y: 8715, w: 400, h: 220, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 13355, y: 8990, w: 314, h: 330, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 14695, y: 8715, w: 380, h: 200, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 15165, y: 8715, w: 430, h: 225, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 15245, y: 8990, w: 317, h: 319, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 16535, y: 8115, w: 400, h: 210, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 17005, y: 8115, w: 415, h: 223, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 16455, y: 8390, w: 312, h: 300, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 17795, y: 8115, w: 390, h: 205, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 18265, y: 8115, w: 425, h: 215, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
  { x: 18345, y: 8390, w: 310, h: 325, rot: 0, base: '#4e5e35', rows: ['#3d4b29', '#5c6d3e'], kind: 'crop' },
  { x: 3900, y: 18900, w: 420, h: 210, rot: 0, base: '#83743c', rows: ['#6b5f2f', '#948345'], kind: 'wheat' },
  { x: 16100, y: 1100, w: 400, h: 220, rot: 0, base: '#5b4b39', rows: ['#4a3c2d', '#6b5943'], kind: 'plowed' },
];
const FORESTS = [
  { x: 2990, y: 13520, rx: 440, ry: 340, seed: 1.2 },
  { x: 19370, y: 650, rx: 410, ry: 340, seed: 4.9 },
  { x: 19370, y: 19370, rx: 410, ry: 240, seed: 2.7 },
  { x: 5330, y: 650, rx: 520, ry: 250, seed: 6.4 },
  { x: 13520, y: 10010, rx: 410, ry: 300, seed: 4.2 },
  { x: 10010, y: 19370, rx: 480, ry: 300, seed: 2 },
  { x: 650, y: 6500, rx: 360, ry: 240, seed: 5.7 },
  { x: 12350, y: 2990, rx: 360, ry: 300, seed: 3.5 },
  { x: 650, y: 19370, rx: 360, ry: 250, seed: 1.3 },
  { x: 19370, y: 7670, rx: 410, ry: 240, seed: 5 },
  { x: 6500, y: 7670, rx: 360, ry: 250, seed: 2.8 },
  { x: 8840, y: 13520, rx: 440, ry: 340, seed: 6.5 },
  { x: 18200, y: 13520, rx: 360, ry: 250, seed: 4.3 },
  { x: 13520, y: 15860, rx: 410, ry: 300, seed: 2.1 },
  { x: 5330, y: 18200, rx: 520, ry: 250, seed: 5.8 },
  { x: 650, y: 1820, rx: 360, ry: 250, seed: 3.6 },
  { x: 17030, y: 4160, rx: 520, ry: 340, seed: 1.4 },
  { x: 1820, y: 10010, rx: 410, ry: 300, seed: 5.1 },
  { x: 10010, y: 8840, rx: 480, ry: 340, seed: 2.9 },
  { x: 4160, y: 4160, rx: 480, ry: 240, seed: 6.6 },
  { x: 8840, y: 4160, rx: 440, ry: 250, seed: 4.4 },
  { x: 14690, y: 19370, rx: 440, ry: 340, seed: 2.2 },
  { x: 8840, y: 650, rx: 440, ry: 300, seed: 5.9 },
  { x: 12350, y: 6500, rx: 360, ry: 240, seed: 3.7 },
  { x: 17030, y: 17030, rx: 520, ry: 240, seed: 1.5 },
  { x: 17030, y: 10010, rx: 520, ry: 340, seed: 5.2 },
  { x: 14690, y: 650, rx: 440, ry: 300, seed: 3 },
  { x: 650, y: 14690, rx: 360, ry: 300, seed: 6.7 },
  { x: 5330, y: 12350, rx: 520, ry: 250, seed: 4.5 },
  { x: 6500, y: 14690, rx: 360, ry: 300, seed: 2.3 },
  { x: 7670, y: 17030, rx: 410, ry: 300, seed: 6 },
  { x: 7670, y: 10010, rx: 410, ry: 300, seed: 3.8 },
  { x: 2990, y: 7670, rx: 440, ry: 340, seed: 1.6 },
  { x: 10010, y: 15860, rx: 480, ry: 240, seed: 5.3 },
  { x: 11180, y: 12350, rx: 520, ry: 250, seed: 3.1 },
  { x: 12350, y: 18200, rx: 360, ry: 240, seed: 6.8 },
  { x: 6500, y: 2990, rx: 360, ry: 300, seed: 4.6 },
  { x: 14690, y: 13520, rx: 440, ry: 340, seed: 2.4 },
  { x: 14690, y: 7670, rx: 440, ry: 340, seed: 6.1 },
  { x: 19370, y: 15860, rx: 410, ry: 300, seed: 3.9 },
  { x: 19370, y: 11180, rx: 410, ry: 300, seed: 1.7 },
  { x: 2990, y: 15860, rx: 440, ry: 250, seed: 5.4 },
  { x: 650, y: 12350, rx: 360, ry: 240, seed: 3.2 },
  { x: 650, y: 17030, rx: 360, ry: 340, seed: 6.9 },
  { x: 4160, y: 10010, rx: 480, ry: 240, seed: 4.7 },
  { x: 7670, y: 19370, rx: 410, ry: 240, seed: 2.5 },
  { x: 8840, y: 6500, rx: 440, ry: 300, seed: 6.2 },
  { x: 650, y: 4160, rx: 360, ry: 300, seed: 4 },
  { x: 2990, y: 1820, rx: 440, ry: 340, seed: 1.8 },
  { x: 17030, y: 19370, rx: 520, ry: 300, seed: 5.5 },
  { x: 14690, y: 4160, rx: 440, ry: 250, seed: 3.3 },
  { x: 11180, y: 650, rx: 520, ry: 250, seed: 7 },
  { x: 17030, y: 6500, rx: 520, ry: 250, seed: 4.8 },
  { x: 19370, y: 5330, rx: 410, ry: 300, seed: 2.6 },
  { x: 19370, y: 2990, rx: 410, ry: 250, seed: 6.3 },
  { x: 4160, y: 14690, rx: 480, ry: 340, seed: 4.1 },
  { x: 5330, y: 15860, rx: 520, ry: 340, seed: 1.9 },
  { x: 4160, y: 17030, rx: 480, ry: 250, seed: 5.6 },
  { x: 5330, y: 8840, rx: 520, ry: 300, seed: 3.4 },
  { x: 650, y: 8840, rx: 360, ry: 300, seed: 1.2 },
  { x: 8840, y: 18200, rx: 440, ry: 300, seed: 4.9 },
  { x: 10010, y: 11180, rx: 480, ry: 250, seed: 2.7 },
  { x: 4160, y: 6500, rx: 480, ry: 300, seed: 6.4 },
  { x: 11180, y: 14690, rx: 520, ry: 300, seed: 4.2 },
  { x: 2990, y: 5330, rx: 440, ry: 300, seed: 2 },
  { x: 11180, y: 17030, rx: 520, ry: 240, seed: 5.7 },
  { x: 12350, y: 13520, rx: 360, ry: 250, seed: 3.5 },
  { x: 11180, y: 7670, rx: 520, ry: 300, seed: 1.3 },
  { x: 13520, y: 12350, rx: 410, ry: 340, seed: 5 },
  { x: 1820, y: 2990, rx: 410, ry: 250, seed: 2.8 },
  { x: 10010, y: 5330, rx: 480, ry: 250, seed: 6.5 },
  { x: 14690, y: 17030, rx: 440, ry: 300, seed: 4.3 },
  { x: 11180, y: 4160, rx: 520, ry: 340, seed: 2.1 },
  { x: 15860, y: 12350, rx: 480, ry: 300, seed: 5.8 },
  { x: 15860, y: 15860, rx: 480, ry: 240, seed: 3.6 },
  { x: 7670, y: 1820, rx: 410, ry: 240, seed: 1.4 },
  { x: 10010, y: 2990, rx: 480, ry: 340, seed: 5.1 },
  { x: 1820, y: 650, rx: 410, ry: 340, seed: 2.9 },
  { x: 15860, y: 18200, rx: 480, ry: 300, seed: 6.6 },
  { x: 13520, y: 5330, rx: 410, ry: 300, seed: 4.4 },
  { x: 15860, y: 8840, rx: 480, ry: 340, seed: 2.2 },
  { x: 18200, y: 18200, rx: 360, ry: 240, seed: 5.9 },
  { x: 13520, y: 1820, rx: 410, ry: 240, seed: 3.7 },
  { x: 15860, y: 2990, rx: 480, ry: 340, seed: 1.5 },
  { x: 2990, y: 14690, rx: 440, ry: 240, seed: 5.2 },
  { x: 4160, y: 13520, rx: 480, ry: 300, seed: 3 },
];
const ROCKS = [
  { x: 3355, y: 13639, r: 20 },
  { x: 2757, y: 13767, r: 20 },
  { x: 2731, y: 13288, r: 20 },
  { x: 3096, y: 13815, r: 20 },
  { x: 2594, y: 13533, r: 20 },
  { x: 3102, y: 13227, r: 20 },
  { x: 19710, y: 19454, r: 26 },
  { x: 19153, y: 19545, r: 26 },
  { x: 19129, y: 19207, r: 26 },
  { x: 19469, y: 19578, r: 26 },
  { x: 19001, y: 19379, r: 26 },
  { x: 19475, y: 19163, r: 26 },
  { x: 13860, y: 10115, r: 21 },
  { x: 13303, y: 10228, r: 21 },
  { x: 13279, y: 9806, r: 21 },
  { x: 13619, y: 10270, r: 21 },
  { x: 13151, y: 10021, r: 21 },
  { x: 13625, y: 9751, r: 21 },
  { x: 948, y: 6584, r: 27 },
  { x: 459, y: 6675, r: 27 },
  { x: 438, y: 6337, r: 27 },
  { x: 737, y: 6708, r: 27 },
  { x: 326, y: 6509, r: 27 },
  { x: 742, y: 6293, r: 27 },
  { x: 948, y: 19458, r: 22 },
  { x: 459, y: 19552, r: 22 },
  { x: 438, y: 19200, r: 22 },
  { x: 737, y: 19587, r: 22 },
  { x: 326, y: 19379, r: 22 },
  { x: 742, y: 19154, r: 22 },
  { x: 6798, y: 7758, r: 28 },
  { x: 6309, y: 7852, r: 28 },
  { x: 6288, y: 7500, r: 28 },
  { x: 6587, y: 7887, r: 28 },
  { x: 6176, y: 7679, r: 28 },
  { x: 6592, y: 7454, r: 28 },
  { x: 18498, y: 13608, r: 23 },
  { x: 18009, y: 13702, r: 23 },
  { x: 17988, y: 13350, r: 23 },
  { x: 18287, y: 13737, r: 23 },
  { x: 17876, y: 13529, r: 23 },
  { x: 18292, y: 13304, r: 23 },
  { x: 5761, y: 18288, r: 29 },
  { x: 5055, y: 18382, r: 29 },
  { x: 5024, y: 18030, r: 29 },
  { x: 5455, y: 18417, r: 29 },
  { x: 4862, y: 18209, r: 29 },
  { x: 5463, y: 17984, r: 29 },
  { x: 17461, y: 4279, r: 24 },
  { x: 16755, y: 4407, r: 24 },
  { x: 16724, y: 3928, r: 24 },
  { x: 17155, y: 4455, r: 24 },
  { x: 16562, y: 4173, r: 24 },
  { x: 17163, y: 3867, r: 24 },
  { x: 10408, y: 8959, r: 30 },
  { x: 9756, y: 9087, r: 30 },
  { x: 9728, y: 8608, r: 30 },
  { x: 10126, y: 9135, r: 30 },
  { x: 9578, y: 8853, r: 30 },
  { x: 10133, y: 8547, r: 30 },
  { x: 9205, y: 4248, r: 25 },
  { x: 8607, y: 4342, r: 25 },
  { x: 8581, y: 3990, r: 25 },
  { x: 8946, y: 4377, r: 25 },
  { x: 8444, y: 4169, r: 25 },
  { x: 8952, y: 3944, r: 25 },
];
// Dirt tracks: quadratic curves [x0, y0, cx, cy, x1, y1]. They join the farm hamlets to the main road and the bridges.
const TRACK_CURVES = [
  [2000, 12553.805153976868, 2961.4, 11271.9, 3000, 9670],
  [3000, 9670, 3000, 9515, 3000, 9360],
  [3000, 9360, 3000, 9515, 3000, 9670],
  [3000, 9670, 2016, 7284, 2600, 4770],
  [2600, 4770, 2600, 4615, 2600, 4460],
  [2600, 4460, 2600, 4615, 2600, 4770],
  [2600, 4770, 4968, 5638, 7400, 4970],
  [7400, 4970, 7400, 4815, 7400, 4660],
  [7400, 4660, 7400, 4815, 7400, 4970],
  [7400, 4970, 7956, 7052, 7200, 9070],
  [7200, 9070, 7200, 8915, 7200, 8760],
  [7200, 8760, 7200, 8915, 7200, 9070],
  [7200, 9070, 6239.6, 10004.2, 6000, 11322.450284796505],
  [14000, 11602.450284796505, 14364.4, 13430.2, 13600, 15130],
  [13600, 15130, 13600, 15285, 13600, 15440],
  [13600, 15440, 13600, 15285, 13600, 15130],
  [13600, 15130, 15240, 14054, 17200, 14130],
  [17200, 14130, 17200, 14285, 17200, 14440],
  [17200, 14440, 17200, 14285, 17200, 14130],
  [17200, 14130, 17392.6, 13353.9, 18000, 12833.805153976868],
  [2865.5403234699625, 16925.174911027083, 2217.6, 16081.1, 1200, 15770],
  [1200, 15770, 1200, 15615, 1200, 15460],
  [5447.991655845334, 14258.188948996602, 6188.5, 15306.4, 7400, 15730],
  [7400, 15730, 7400, 15885, 7400, 16040],
  [14716.34210325073, 5709.863380801495, 14024.5, 4915.3, 13000, 4670],
  [13000, 4670, 13000, 4515, 13000, 4360],
  [15505.766749899421, 4802.769290105498, 16120.5, 5455.5, 17000, 5630],
  [17000, 5630, 17000, 5785, 17000, 5940],
  [12929.227331819404, 7734.403300937947, 13487.3, 8351.5, 14300, 8530],
  [14300, 8530, 14300, 8685, 14300, 8840],
  [14534.70182502502, 5919.887818647905, 15645.7, 7383.4, 17400, 7930],
  [17400, 7930, 17400, 8085, 17400, 8240],
];

// Farm hamlets: the yard between the two compounds is at (x, y). up: the fields sit above the compounds.
const FARMS = [
  { x: 1200, y: 15300, up: false },
  { x: 7400, y: 16200, up: true },
  { x: 13600, y: 15600, up: true },
  { x: 17200, y: 14600, up: true },
  { x: 2600, y: 4300, up: false },
  { x: 7400, y: 4500, up: false },
  { x: 13000, y: 4200, up: false },
  { x: 17000, y: 6100, up: true },
  { x: 3000, y: 9200, up: false },
  { x: 7200, y: 8600, up: false },
  { x: 14300, y: 9000, up: true },
  { x: 17400, y: 8400, up: true },
];

function riverY(x) {
  const u = x - 10000;
  return 10000 + 1100 * (1 - Math.cos(u / 2800)) + 350 * (1 - Math.cos(u / 950));
}
function riverSlope(x) {
  const u = x - 10000;
  return (1100 / 2800) * Math.sin(u / 2800) + (350 / 950) * Math.sin(u / 950);
}
function nearestBridge(x) {
  let best = BRIDGE_X[0], bd = Infinity;
  for (const b of BRIDGE_X) { const d = Math.abs(x - b); if (d < bd) { bd = d; best = b; } }
  return best;
}
function bridgeGap(x, y, rad) {
  for (const bx of BRIDGE_X) {
    const ry = riverY(bx), a = Math.atan2(riverSlope(bx), 1);
    const dx = x - bx, dy = y - ry;
    const u = dx * Math.cos(a) + dy * Math.sin(a);
    const v = -dx * Math.sin(a) + dy * Math.cos(a);
    if (Math.abs(u) <= BRIDGE_HALF - rad && Math.abs(v) <= RIVER_BLOCK + 40) return true;
  }
  return false;
}

const TREE_TONES = [
  ['#22301a', '#2e3f22', '#3d512d', '#51663b'],
  ['#27361d', '#344728', '#455a31', '#5c7040'],
  ['#2d3d22', '#3c4f2b', '#4e6235', '#667a45'],
  ['#24331a', '#314121', '#415229', '#586a38'],
];

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function cubicPts(x0, y0, x1, y1, x2, y2, x3, y3, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    pts.push({ x: a * x0 + b * x1 + c * x2 + d * x3, y: a * y0 + b * y1 + c * y2 + d * y3 });
  }
  return pts;
}
function qcurve(x0, y0, cx, cy, x1, y1, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    pts.push({ x: u * u * x0 + 2 * u * t * cx + t * t * x1, y: u * u * y0 + 2 * u * t * cy + t * t * y1 });
  }
  return pts;
}
function curveRoad(out, x0, y0, x1, y1, x2, y2, x3, y3, step) {
  let len = 0;
  const pts = cubicPts(x0, y0, x1, y1, x2, y2, x3, y3, 6);
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  const n = Math.max(2, Math.ceil(len / step));
  for (const p of cubicPts(x0, y0, x1, y1, x2, y2, x3, y3, n)) out.push(p);
}
function inField(f, x, y, pad) {
  const dx = x - f.x, dy = y - f.y, c = Math.cos(-f.rot), s = Math.sin(-f.rot);
  const lx = dx * c - dy * s, ly = dx * s + dy * c;
  return Math.abs(lx) <= f.w / 2 + pad && Math.abs(ly) <= f.h / 2 + pad;
}
// Fixed tree-free ground, marked once on a 20-unit grid.
const BLOCK_CELL = 20;
const BLOCK_W = Math.ceil(WORLD_W / BLOCK_CELL), BLOCK_H = Math.ceil(WORLD_H / BLOCK_CELL);
const treeBlocked = new Uint8Array(BLOCK_W * BLOCK_H);
function markBlockRect(x0, y0, x1, y1) {
  const cx0 = Math.max(0, Math.floor(x0 / BLOCK_CELL)), cx1 = Math.min(BLOCK_W - 1, Math.floor(x1 / BLOCK_CELL));
  const cy0 = Math.max(0, Math.floor(y0 / BLOCK_CELL)), cy1 = Math.min(BLOCK_H - 1, Math.floor(y1 / BLOCK_CELL));
  for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) treeBlocked[cy * BLOCK_W + cx] = 1;
}
function markBlockCircle(x, y, r) { markBlockRect(x - r, y - r, x + r, y + r); }
function prepareTreeBlock(rects, pts) {
  treeBlocked.fill(0);
  // Edges get a 20-unit margin so a tree never lands inside an obstacle.
  for (let x = 0; x <= WORLD_W; x += BLOCK_CELL) markBlockCircle(x, riverY(x), RIVER_HALF + 66);
  for (const h of HQS) markBlockCircle(h[0], h[1], 280);
  markBlockRect(2400 - 260, 17130, 2400 + 260, WORLD_H);   // player supply lane
  markBlockRect(17600 - 260, 0, 17600 + 260, 2870);        // enemy supply lane
  for (const bx of BRIDGE_X) markBlockRect(bx - 140, riverY(bx) - 280, bx + 140, riverY(bx) + 280);
  for (const p of pts) markBlockCircle(p.x, p.y, 78);
  for (const f of FIELDS) {
    const r = Math.hypot(f.w, f.h) / 2 + 42;
    for (let y = Math.floor((f.y - r) / BLOCK_CELL) * BLOCK_CELL; y <= f.y + r; y += BLOCK_CELL)
      for (let x = Math.floor((f.x - r) / BLOCK_CELL) * BLOCK_CELL; x <= f.x + r; x += BLOCK_CELL)
        if (inField(f, x, y, 38)) treeBlocked[Math.floor(y / BLOCK_CELL) * BLOCK_W + Math.floor(x / BLOCK_CELL)] = 1;
  }
  for (const rc of rects) markBlockRect(rc.x - 62, rc.y - 62, rc.x + rc.w + 62, rc.y + rc.h + 62);
  for (const c of COMPOUNDS) markBlockRect(c.x - 62, c.y - 62, c.x + c.w + 62, c.y + c.h + 62);
  for (const rk of ROCKS) markBlockCircle(rk.x, rk.y, rk.r * 0.85 + 50);
}
function treeSpotOk(x, y) {
  if (x < 42 || y < 42 || x > WORLD_W - 42 || y > WORLD_H - 42) return false;
  return treeBlocked[Math.floor(y / BLOCK_CELL) * BLOCK_W + Math.floor(x / BLOCK_CELL)] === 0;
}

function buildTerrainData() {
  const rnd = mulberry32(424242);
  const road = [];
  curveRoad(road, 2400, 17400, 3600, 16200, 7000, 12500, 10000, 9940, 40);
  for (let y = 9940; y <= 10060; y += 40) road.push({ x: 10000, y });
  curveRoad(road, 10000, 10060, 12000, 9500, 15000, 5000, 17600, 2600, 40);

  const tracks = TRACK_CURVES.map(c => qcurve(c[0], c[1], c[2], c[3], c[4], c[5], 16));

  const rects = [];
  for (const c of COMPOUNDS) {
    rects.push({ x: c.x + 22, y: c.y + 20, w: 140, h: 80 });
    rects.push({ x: c.x + 32, y: c.y + 130, w: 80, h: 62 });
    rects.push({ x: c.x + 182, y: c.y + 50, w: 60, h: 46 });
    rects.push({ x: c.x + 10, y: c.y + 10, w: 10, h: 190 });
  }

  prepareTreeBlock(rects, road.concat(...tracks));

  const trees = [], circles = [], treeGrid = {}, placed = {};
  const TCELL = 46;
  for (let i = 0; i < FIELDS.length; i++) FIELDS[i].seed = 700 + i * 131;
  for (let i = 0; i < ROCKS.length; i++) ROCKS[i].seed = 300 + i * 97;

  for (const f of FORESTS) {
    const want = Math.round(Math.PI * f.rx * f.ry / 1750);
    let tries = 0, made = 0;
    while (made < want && tries < want * 30) {
      tries++;
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd());
      const wob = 1 + 0.16 * Math.sin(a * 3 + f.seed) + 0.09 * Math.sin(a * 5 + f.seed * 2.3);
      const x = f.x + Math.cos(a) * f.rx * d * wob, y = f.y + Math.sin(a) * f.ry * d * wob;
      if (!treeSpotOk(x, y)) continue;
      const cx = Math.floor(x / TCELL), cy = Math.floor(y / TCELL);
      let ok = true;
      for (let i = -1; i <= 1 && ok; i++) for (let j = -1; j <= 1 && ok; j++) {
        const arr = placed[(cx + i) + ',' + (cy + j)];
        if (!arr) continue;
        for (const q of arr) if ((q.x - x) * (q.x - x) + (q.y - y) * (q.y - y) < 44 * 44) { ok = false; break; }
      }
      if (!ok) continue;
      (placed[cx + ',' + cy] || (placed[cx + ',' + cy] = [])).push({ x, y });
      const blobs = [];
      for (let k = 0; k < 3; k++) {
        const ba = rnd() * Math.PI * 2, bd = 0.28 + rnd() * 0.26;
        blobs.push([Math.cos(ba) * bd, Math.sin(ba) * bd, 0.3 + rnd() * 0.14]);
      }
      const size = 17 + rnd() * 10, tone = (rnd() * TREE_TONES.length) | 0;
      const t = { x, y, r: 11, size, tone, blobs };
      trees.push(t);
      const gk = Math.floor(x / 512) + ',' + Math.floor(y / 512);
      (treeGrid[gk] || (treeGrid[gk] = [])).push(t);
      circles.push({ x, y, r: 11, kind: 'tree' });
      made++;
    }
  }
  for (const rk of ROCKS) circles.push({ x: rk.x, y: rk.y, r: rk.r * 0.85, kind: 'rock', size: rk.r });

  const grid = {};
  for (const c of circles) {
    const k = Math.floor(c.x / GRID) + ',' + Math.floor(c.y / GRID);
    (grid[k] || (grid[k] = [])).push(c);
  }

  // River flow streaks (precomputed, deterministic).
  const streaks = [];
  for (let i = 0; i < 1400; i++) {
    const x = rnd() * WORLD_W, off = (rnd() - 0.5) * (RIVER_HALF * 2 - 24);
    const len = 26 + rnd() * 90;
    streaks.push({ x, off, len, col: rnd() < 0.55 ? 'rgba(120,165,178,0.26)' : 'rgba(12,30,38,0.32)', w: 1 + rnd() * 1.8 });
  }

  return { road, tracks, rects, trees, circles, grid, treeGrid, streaks };
}
const TMAP = buildTerrainData();

function terrainBlocked(x, y, pad) {
  if (Math.abs(y - riverY(x)) < RIVER_BLOCK + pad + 4) return true;
  for (const rc of TMAP.rects) {
    const nx = clamp(x, rc.x, rc.x + rc.w), ny = clamp(y, rc.y, rc.y + rc.h);
    if (Math.hypot(x - nx, y - ny) < pad) return true;
  }
  const cx = Math.floor(x / GRID), cy = Math.floor(y / GRID);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const arr = TMAP.grid[(cx + i) + ',' + (cy + j)];
    if (!arr) continue;
    for (const c of arr) if (Math.hypot(x - c.x, y - c.y) < c.r + pad) return true;
  }
  return false;
}

function resolveTerrain(o, dt) {
  const cx = Math.floor(o.x / GRID), cy = Math.floor(o.y / GRID);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const arr = TMAP.grid[(cx + i) + ',' + (cy + j)];
    if (!arr) continue;
    for (const c of arr) {
      const dx = o.x - c.x, dy = o.y - c.y, min = c.r + o.radius;
      if (dx > min || dx < -min || dy > min || dy < -min) continue;
      const d2 = dx * dx + dy * dy;
      if (d2 >= min * min) continue;
      const d = Math.sqrt(d2) || 0.001;
      o.x = c.x + dx / d * min;
      o.y = c.y + dy / d * min;
    }
  }
  for (const rc of TMAP.rects) {
    if (o.x < rc.x - o.radius || o.x > rc.x + rc.w + o.radius || o.y < rc.y - o.radius || o.y > rc.y + rc.h + o.radius) continue;
    const nx = clamp(o.x, rc.x, rc.x + rc.w), ny = clamp(o.y, rc.y, rc.y + rc.h);
    const dx = o.x - nx, dy = o.y - ny;
    const d2 = dx * dx + dy * dy;
    if (d2 >= o.radius * o.radius) continue;
    if (d2 > 0.0001) {
      const d = Math.sqrt(d2), push = o.radius - d;
      o.x += dx / d * push; o.y += dy / d * push;
    } else {
      const l = o.x - rc.x, r = rc.x + rc.w - o.x, t = o.y - rc.y, b = rc.y + rc.h - o.y;
      const k = Math.min(l, r, t, b);
      if (k === l) o.x = rc.x - o.radius;
      else if (k === r) o.x = rc.x + rc.w + o.radius;
      else if (k === t) o.y = rc.y - o.radius;
      else o.y = rc.y + rc.h + o.radius;
    }
  }
  const ry = riverY(o.x), off = o.y - ry, lim = RIVER_BLOCK + o.radius;
  if (Math.abs(off) < lim && !bridgeGap(o.x, o.y, o.radius)) {
    o.y = ry + (off >= 0 ? lim : -lim);
    const b = nearestBridge(o.x);
    if (dt > 0) o.x += (b > o.x ? 1 : -1) * Math.min(Math.abs(b - o.x), 80 * dt);
  }
}

function paintField(g, f) {
  const rnd = mulberry32(f.seed);
  g.save();
  g.translate(f.x, f.y); g.rotate(f.rot);
  const w = f.w, h = f.h;
  g.fillStyle = 'rgba(28,26,18,0.6)'; g.fillRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12);
  g.fillStyle = f.base; g.fillRect(-w / 2, -h / 2, w, h);
  g.lineWidth = 3;
  let k = 0;
  for (let y = -h / 2 + 5; y < h / 2 - 2; y += 8) {
    g.strokeStyle = f.rows[k++ % 2]; g.globalAlpha = 0.8;
    g.beginPath(); g.moveTo(-w / 2 + 3, y); g.lineTo(w / 2 - 3, y + (rnd() - 0.5) * 1.6); g.stroke();
  }
  g.globalAlpha = 1;
  g.strokeStyle = 'rgba(58,50,34,0.9)'; g.lineWidth = 3; g.strokeRect(-w / 2, -h / 2, w, h);
  for (let i = 0; i < 9; i++) {
    g.fillStyle = 'rgba(70,58,40,0.32)';
    g.beginPath(); g.ellipse((rnd() - 0.5) * w, (rnd() - 0.5) * h, 8 + rnd() * 20, 5 + rnd() * 10, 0, 0, Math.PI * 2); g.fill();
  }
  if (f.kind === 'wheat') {
    for (const [bx, by, br] of [[-w * 0.28, -h * 0.24, 7], [w * 0.2, h * 0.26, 7], [w * 0.32, -h * 0.18, 6], [-w * 0.1, h * 0.3, 6]]) {
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(bx + 2.5, by + 3, br, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#b7a05a'; g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#8f7b3e'; g.beginPath(); g.arc(bx, by, br * 0.45, 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();
}

function paintRiver(g, xa, xb) {
  const step = 4, bank = RIVER_HALF + 15;
  const x0 = Math.max(-4, Math.floor((xa - 40) / step) * step);
  const x1 = Math.min(WORLD_W + 4, Math.ceil((xb + 40) / step) * step);
  g.beginPath();
  for (let x = x0; x <= x1; x += step) { const y = riverY(x) - bank; if (x === x0) g.moveTo(x, y); else g.lineTo(x, y); }
  for (let x = x1; x >= x0; x -= step) g.lineTo(x, riverY(x) + bank);
  g.closePath();
  g.fillStyle = '#5d5642'; g.fill();
  g.beginPath();
  for (let x = x0; x <= x1; x += step) { const y = riverY(x) - RIVER_HALF; if (x === x0) g.moveTo(x, y); else g.lineTo(x, y); }
  for (let x = x1; x >= x0; x -= step) g.lineTo(x, riverY(x) + RIVER_HALF);
  g.closePath();
  const wg = g.createLinearGradient(0, riverY(WORLD_W) - 100, 0, riverY(0) + 100);
  wg.addColorStop(0, '#234250'); wg.addColorStop(0.5, '#21404d'); wg.addColorStop(1, '#1f3a47');
  g.fillStyle = wg; g.fill();
  g.strokeStyle = 'rgba(10,22,28,0.55)'; g.lineWidth = 7;
  for (const off of [-RIVER_HALF + 4, RIVER_HALF - 4]) {
    g.beginPath();
    for (let x = x0; x <= x1; x += step) { const y = riverY(x) + off; if (x === x0) g.moveTo(x, y); else g.lineTo(x, y); }
    g.stroke();
  }
  g.strokeStyle = 'rgba(70,110,120,0.55)'; g.lineWidth = 3;
  for (const off of [-RIVER_HALF + 10, RIVER_HALF - 10]) {
    g.beginPath();
    for (let x = Math.max(0, x0); x <= Math.min(WORLD_W, x1); x += 6) { const y = riverY(x) + off; if (x === Math.max(0, x0)) g.moveTo(x, y); else g.lineTo(x, y); }
    g.stroke();
  }
  g.lineCap = 'round';
  for (const s of TMAP.streaks) {
    if (s.x > x1 || s.x + s.len < x0) continue;
    g.strokeStyle = s.col; g.lineWidth = s.w;
    g.beginPath();
    g.moveTo(s.x, riverY(s.x) + s.off);
    for (let t = 8; t <= s.len; t += 8) g.lineTo(s.x + t, riverY(s.x + t) + s.off + Math.sin(t * 0.12 + s.x) * 1.6);
    g.stroke();
  }
  g.lineCap = 'butt';
}

function strokePoly(g, pts, w, color) {
  g.beginPath();
  for (let i = 0; i < pts.length; i++) { if (i) g.lineTo(pts[i].x, pts[i].y); else g.moveTo(pts[i].x, pts[i].y); }
  g.strokeStyle = color; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'butt'; g.stroke();
}

function paintRoads(g) {
  for (const bx of BRIDGE_X) {
    if (bx === BRIDGE_X[CENTER_BRIDGE]) continue;
    const ry = riverY(bx);
    for (const dir of [-1, 1]) {
      const pts = qcurve(bx, ry + dir * 80, bx + 36, ry + dir * 150, bx + 10, ry + dir * 260, 10);
      strokePoly(g, pts, 18, 'rgba(84,74,56,0.9)');
      strokePoly(g, pts, 7, 'rgba(110,98,74,0.75)');
    }
  }
  for (const pts of TMAP.tracks) {
    strokePoly(g, pts, 18, 'rgba(84,74,56,0.9)');
    strokePoly(g, pts, 7, 'rgba(110,98,74,0.75)');
  }
  strokePoly(g, TMAP.road, 42, '#4d4638');
  strokePoly(g, TMAP.road, 32, '#303338');
  strokePoly(g, TMAP.road, 16, 'rgba(92,100,106,0.35)');
  g.setLineDash([16, 20]); g.lineWidth = 2.4; g.strokeStyle = 'rgba(214,198,150,0.5)';
  g.beginPath();
  for (let i = 0; i < TMAP.road.length; i++) { const p = TMAP.road[i]; if (i) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y); }
  g.stroke(); g.setLineDash([]);
}

function paintBridges(g, x0, x1) {
  for (const bx of BRIDGE_X) {
    const ry = riverY(bx), ang = Math.atan2(riverSlope(bx), 1);
    const half = BRIDGE_HALF, len = RIVER_BLOCK + 34;
    if (bx + half + 20 < x0 || bx - half - 20 > x1) continue;
    g.save();
    g.translate(bx, ry); g.rotate(ang);
    g.fillStyle = 'rgba(4,10,14,0.45)'; g.fillRect(-half + 7, -len + 9, half * 2, len * 2);
    g.fillStyle = '#555a5e'; g.fillRect(-half, -len, half * 2, len * 2);
    g.fillStyle = '#303338'; g.fillRect(-18, -len, 36, len * 2);
    g.setLineDash([14, 16]); g.strokeStyle = 'rgba(214,198,150,0.5)'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(0, -len + 6); g.lineTo(0, len - 6); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#7c8186'; g.fillRect(-half, -len, 9, len * 2); g.fillRect(half - 9, -len, 9, len * 2);
    g.fillStyle = '#2b2f33'; g.fillRect(-half + 9, -len, 3, len * 2); g.fillRect(half - 12, -len, 3, len * 2);
    g.fillStyle = 'rgba(15,18,20,0.5)';
    for (let y = -len + 26; y < len; y += 26) { g.fillRect(-half + 12, y, 8, 2); g.fillRect(half - 20, y, 8, 2); }
    g.fillStyle = '#6b6659'; g.fillRect(-half - 5, -len - 8, half * 2 + 10, 12); g.fillRect(-half - 5, len - 4, half * 2 + 10, 12);
    g.restore();
  }
}

function paintRoof(g, x, y, w, h, dark, light, kind) {
  g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(x + 7, y + 8, w, h);
  g.fillStyle = '#2c2a26'; g.fillRect(x - 4, y - 4, w + 8, h + 8);
  if (kind === 'house') {
    g.fillStyle = light; g.fillRect(x, y, w, h / 2);
    g.fillStyle = dark; g.fillRect(x, y + h / 2, w, h / 2);
    g.fillStyle = '#3a241d'; g.fillRect(x, y + h / 2 - 1.5, w, 3);
    g.strokeStyle = 'rgba(30,18,14,0.3)'; g.lineWidth = 1;
    for (let yy = y + 4; yy < y + h; yy += 5) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); }
    g.fillStyle = '#4a3a32'; g.fillRect(x + w * 0.68, y + 8, 10, 10);
  } else if (kind === 'barn') {
    g.fillStyle = light; g.fillRect(x, y, w, h / 2);
    g.fillStyle = dark; g.fillRect(x, y + h / 2, w, h / 2);
    g.fillStyle = 'rgba(28,22,16,0.55)'; g.fillRect(x, y + h / 2 - 2, w, 4);
    g.strokeStyle = 'rgba(25,20,15,0.28)'; g.lineWidth = 1;
    for (let xx = x + 6; xx < x + w; xx += 7) { g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + h); g.stroke(); }
    g.fillStyle = 'rgba(120,70,44,0.35)';
    g.beginPath(); g.ellipse(x + w * 0.28, y + h * 0.3, 16, 9, 0.3, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(x + w * 0.74, y + h * 0.72, 13, 8, -0.2, 0, Math.PI * 2); g.fill();
  } else {
    g.fillStyle = dark; g.fillRect(x, y, w, h);
    g.fillStyle = light; g.fillRect(x + 3, y + 3, w - 6, h / 2 - 3);
    g.strokeStyle = 'rgba(20,24,28,0.4)'; g.lineWidth = 1;
    for (let yy = y + 6; yy < y + h; yy += 6) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); }
  }
}

function paintCompound(g, c) {
  g.fillStyle = 'rgba(82,74,58,0.8)'; g.fillRect(c.x, c.y, c.w, c.h);
  g.strokeStyle = 'rgba(40,36,28,0.6)'; g.lineWidth = 4; g.strokeRect(c.x, c.y, c.w, c.h);
  paintRoof(g, c.x + 22, c.y + 20, 140, 80, '#6a5440', '#7a6045', 'barn');
  paintRoof(g, c.x + 32, c.y + 130, 80, 62, '#7a4636', '#8c5240', 'house');
  paintRoof(g, c.x + 182, c.y + 50, 60, 46, '#5d6770', '#6b7680', 'metal');
  g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(c.x + 10, c.y + 15, 10, 190);
  g.fillStyle = '#6e6a60'; g.fillRect(c.x + 10, c.y + 10, 10, 190);
  g.fillStyle = 'rgba(20,20,18,0.45)';
  for (let yy = c.y + 16; yy < c.y + 200; yy += 14) g.fillRect(c.x + 10, yy, 10, 2);
  if (wallImg.complete && wallImg.naturalWidth > 0) {
    const h = 14;
    const tw = wallImg.naturalWidth * (h / wallImg.naturalHeight);
    for (let x = c.x; x < c.x + c.w; x += tw) {
      g.drawImage(wallImg, x, c.y + c.h - h, Math.min(tw, c.x + c.w - x), h);
    }
  }
}

function paintRock(g, rk) {
  const rnd = mulberry32(rk.seed);
  g.save();
  g.translate(rk.x, rk.y);
  g.fillStyle = 'rgba(0,0,0,0.4)';
  g.beginPath(); g.ellipse(5, 6, rk.r * 1.02, rk.r * 0.86, 0, 0, Math.PI * 2); g.fill();
  const lump = (s, col, ox, oy) => {
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + 0.4;
      const rr = rk.r * s * (0.82 + rnd() * 0.3);
      const px = ox + Math.cos(a) * rr, py = oy + Math.sin(a) * rr * 0.86;
      if (i) g.lineTo(px, py); else g.moveTo(px, py);
    }
    g.closePath(); g.fillStyle = col; g.fill();
  };
  lump(1, '#4f5458', 0, 0);
  lump(0.86, '#666c70', -2, -2);
  lump(0.5, '#868d91', -rk.r * 0.22, -rk.r * 0.28);
  g.strokeStyle = 'rgba(25,28,30,0.6)'; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(-rk.r * 0.3, rk.r * 0.1); g.lineTo(rk.r * 0.1, rk.r * 0.02); g.lineTo(rk.r * 0.35, rk.r * 0.22); g.stroke();
  g.restore();
}

function paintTree(g, t) {
  // Drop shadow on the ground.
  g.fillStyle = 'rgba(6,10,6,0.38)';
  g.beginPath(); g.ellipse(t.x + t.size * 0.34, t.y + t.size * 0.4, t.size * 1.04, t.size * 0.9, 0, 0, Math.PI * 2); g.fill();
  if (treeImg.complete && treeImg.naturalWidth > 0) {
    // 3D sprite from tools/blender/props.py, scaled to the tree size.
    const s = t.size * 2.2;
    g.drawImage(treeImg, t.x - s / 2, t.y - s / 2, s, s);
    return;
  }
  const pal = TREE_TONES[t.tone];
  g.fillStyle = pal[0]; g.beginPath(); g.arc(t.x, t.y, t.size, 0, Math.PI * 2); g.fill();
  g.fillStyle = pal[1]; g.beginPath(); g.arc(t.x - t.size * 0.05, t.y - t.size * 0.05, t.size * 0.82, 0, Math.PI * 2); g.fill();
  g.fillStyle = pal[2];
  for (const [dx, dy, rr] of t.blobs) { g.beginPath(); g.arc(t.x + dx * t.size, t.y + dy * t.size, rr * t.size, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = pal[3]; g.beginPath(); g.arc(t.x - t.size * 0.32, t.y - t.size * 0.36, t.size * 0.36, 0, Math.PI * 2); g.fill();
}

function forCells(x0, y0, x1, y1, cell, fn) {
  const cx0 = Math.floor(x0 / cell), cy0 = Math.floor(y0 / cell);
  const cx1 = Math.floor(x1 / cell), cy1 = Math.floor(y1 / cell);
  for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) fn(cx, cy);
}

// Deterministic ground height (0..1) for the 2.5D terrain. Smooth, low-frequency hills.
function loadHeightmap() {
  if (heightmapData) return Promise.resolve();
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, img.width, img.height).data;
      heightmapW = img.width; heightmapH = img.height;
      heightmapData = new Uint8Array(img.width * img.height);
      for (let i = 0; i < heightmapData.length; i++) heightmapData[i] = d[i * 4];
      // Rebuild 3D terrain mesh if ready.
      if (scene3D && terrainMesh3D) {
        rebuildTerrainMesh3D();
      }
      resolve();
    };
    img.onerror = () => resolve();
    img.src = 'bialystok_height.png';
  });
}

function terrainHeight(x, y) {
  if (isBialystok() && heightmapData) {
    const cx = Math.floor((x / 20000) * heightmapW);
    const cy = Math.floor((y / 20000) * heightmapH);
    if (cx >= 0 && cx < heightmapW && cy >= 0 && cy < heightmapH) {
      return heightmapData[cy * heightmapW + cx] / 255;
    }
    return 0.5;
  }
  let h = 0;
  h += 0.45 * Math.sin(x * 0.0030 + 1.20) * Math.cos(y * 0.0038 + 0.70);
  h += 0.22 * Math.sin(x * 0.0095 + y * 0.0075 + 2.10);
  h += 0.14 * Math.cos(x * 0.0190 - y * 0.0140 + 0.30);
  h += 0.09 * Math.sin(x * 0.0400 + y * 0.0350 + 1.60);
  return (h + 0.90) / 1.80;
}

// 2.5D height shading + contour lines, drawn over the terrain.
function paintTerrainHeight(g, x0, y0, x1, y1) {
  const cell = 48;
  const cx0 = Math.floor(x0 / cell), cy0 = Math.floor(y0 / cell);
  const cx1 = Math.ceil(x1 / cell), cy1 = Math.ceil(y1 / cell);
  // Height shading: lighter on high ground, darker on low ground.
  for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
    const px = cx * cell, py = cy * cell;
    const h = terrainHeight(px + cell / 2, py + cell / 2);
    const shade = (h - 0.5) * 0.18;
    g.fillStyle = shade >= 0 ? 'rgba(255,255,255,' + (shade * 0.9).toFixed(3) + ')' : 'rgba(0,0,0,' + (-shade * 0.9).toFixed(3) + ')';
    g.fillRect(px, py, cell, cell);
  }
  // Contour lines where height crosses 0.35 / 0.5 / 0.65.
  g.lineWidth = 1;
  for (const level of [0.35, 0.5, 0.65]) {
    g.strokeStyle = 'rgba(0,0,0,0.22)';
    for (let cy = cy0; cy < cy1; cy++) for (let cx = cx0; cx < cx1; cx++) {
      const x = cx * cell, y = cy * cell;
      const h00 = terrainHeight(x, y);
      const h10 = terrainHeight(x + cell, y);
      const h01 = terrainHeight(x, y + cell);
      const h11 = terrainHeight(x + cell, y + cell);
      // Draw a segment if the edge straddles the level.
      const segs = [];
      // top edge
      if ((h00 - level) * (h10 - level) < 0) segs.push([x + cell * (level - h00) / (h10 - h00), y]);
      // bottom edge
      if ((h01 - level) * (h11 - level) < 0) segs.push([x + cell * (level - h01) / (h11 - h01), y + cell]);
      // left edge
      if ((h00 - level) * (h01 - level) < 0) segs.push([x, y + cell * (level - h00) / (h01 - h00)]);
      // right edge
      if ((h10 - level) * (h11 - level) < 0) segs.push([x + cell, y + cell * (level - h10) / (h11 - h10)]);
      if (segs.length >= 2) {
        g.beginPath(); g.moveTo(segs[0][0], segs[0][1]); g.lineTo(segs[1][0], segs[1][1]); g.stroke();
      }
    }
  }
  g.globalAlpha = 1;
}

function paintTerrainView(g, x0, y0, x1, y1, zoom) {
  g.fillStyle = '#333f2d';
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  const patchCols = ['#3c4a32', '#2c3727', '#46512f', '#4c4c35', '#39442f', '#414a2c'];
  forCells(x0, y0, x1, y1, 512, (cx, cy) => {
    const rnd = mulberry32((cx * 73856093 ^ cy * 19349663) | 0);
    for (let i = 0; i < 20; i++) {
      const px = (cx + rnd()) * 512, py = (cy + rnd()) * 512;
      const rx = 50 + rnd() * 190, ry = 30 + rnd() * 120, rot = rnd() * Math.PI;
      const col = patchCols[(rnd() * patchCols.length) | 0], al = 0.10 + rnd() * 0.14;
      g.globalAlpha = al; g.fillStyle = col;
      g.beginPath(); g.ellipse(px, py, rx, ry, rot, 0, Math.PI * 2); g.fill();
    }
  });
  g.globalAlpha = 1;
  if (zoom >= 0.45) {
    forCells(x0, y0, x1, y1, 256, (cx, cy) => {
      const rnd = mulberry32((cx * 83492791 ^ cy * 2971215073) | 0);
      for (let i = 0; i < 230; i++) {
        const px = (cx + rnd()) * 256, py = (cy + rnd()) * 256, s = 1 + rnd() * 2.6;
        g.globalAlpha = 0.04 + rnd() * 0.10;
        g.fillStyle = rnd() < 0.5 ? '#121a10' : '#8a9a63';
        g.fillRect(px, py, s, s * (0.6 + rnd() * 0.8));
      }
      g.lineWidth = 1;
      for (let i = 0; i < 30; i++) {
        const px = (cx + rnd()) * 256, py = (cy + rnd()) * 256;
        g.strokeStyle = rnd() < 0.6 ? 'rgba(22,32,18,0.38)' : 'rgba(128,146,92,0.30)';
        g.beginPath(); g.moveTo(px, py); g.lineTo(px + rnd() * 4 - 2, py - 3 - rnd() * 4); g.stroke();
      }
    });
    g.globalAlpha = 1;
  }
  for (const f of FIELDS) {
    if (f.x + Math.hypot(f.w, f.h) / 2 < x0 || f.x - Math.hypot(f.w, f.h) / 2 > x1) continue;
    if (f.y + Math.hypot(f.w, f.h) / 2 < y0 || f.y - Math.hypot(f.w, f.h) / 2 > y1) continue;
    paintField(g, f);
  }
  for (const h of HQS) {
    if (h[0] < x0 - 130 || h[0] > x1 + 130 || h[1] < y0 - 130 || h[1] > y1 + 130) continue;
    const gr = g.createRadialGradient(h[0], h[1], 10, h[0], h[1], 115);
    gr.addColorStop(0, 'rgba(92,82,64,0.85)'); gr.addColorStop(0.62, 'rgba(80,72,57,0.55)'); gr.addColorStop(1, 'rgba(80,72,57,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(h[0], h[1], 115, 0, Math.PI * 2); g.fill();
  }
  paintRiver(g, x0, x1);
  paintRoads(g);
  paintBridges(g, x0, x1);
  for (const c of COMPOUNDS) {
    if (c.x + c.w + 40 < x0 || c.x - 40 > x1 || c.y + c.h + 40 < y0 || c.y - 40 > y1) continue;
    paintCompound(g, c);
  }
  for (const rk of ROCKS) {
    if (rk.x + rk.r + 40 < x0 || rk.x - rk.r - 40 > x1 || rk.y + rk.r + 40 < y0 || rk.y - rk.r - 40 > y1) continue;
    paintRock(g, rk);
  }
  paintTerrainHeight(g, x0, y0, x1, y1);
  const T = 512;
  for (let cy = Math.floor(y0 / T); cy <= Math.floor(y1 / T); cy++) for (let cx = Math.floor(x0 / T); cx <= Math.floor(x1 / T); cx++) {
    const arr = TMAP.treeGrid[cx + ',' + cy];
    if (arr) for (const t of arr) paintTree(g, t);
  }
  // Slight ground-plane shading: a faint vertical gradient to suggest a lit ground surface.
  const grad = g.createLinearGradient(0, y0, 0, y1);
  grad.addColorStop(0, 'rgba(255,255,255,0.04)');
  grad.addColorStop(1, 'rgba(0,0,0,0.06)');
  g.globalAlpha = 1;
  g.fillStyle = grad;
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
}

// Far view: one cached picture of the whole map. Painting the terrain per frame at this zoom is slow.
const OVERVIEW_SIZE = 2048;
const OVERVIEW_SCALE = OVERVIEW_SIZE / WORLD_W; // overview pixels per world unit
let overviewArt = null;
function getOverview() {
  if (overviewArt) return overviewArt;
  const cv = document.createElement('canvas');
  cv.width = cv.height = OVERVIEW_SIZE;
  const g = cv.getContext('2d');
  g.setTransform(OVERVIEW_SCALE, 0, 0, OVERVIEW_SCALE, 0, 0);
  paintTerrainView(g, 0, 0, WORLD_W, WORLD_H, 0);
  overviewArt = cv;
  return cv;
}

function drawGround() {
  const cam = state.cam, z = cam.zoom;
  const vx = canvas.clientWidth / z, vy = canvas.clientHeight / z;
  const x0 = Math.max(0, cam.x - 40), y0 = Math.max(0, cam.y - 40);
  const x1 = Math.min(WORLD_W, cam.x + vx + 40), y1 = Math.min(WORLD_H, cam.y + vy + 40);
  // Use the overview while the screen is not zoomed in past it. It is as sharp as the live paint there.
  if (z * state.dpr <= OVERVIEW_SCALE) {
    ctx.drawImage(getOverview(), 0, 0, OVERVIEW_SIZE, OVERVIEW_SIZE, 0, 0, WORLD_W, WORLD_H);
  } else {
    paintTerrainView(ctx, x0, y0, x1, y1, z);
  }
  ctx.save();
  ctx.strokeStyle = 'rgba(8,12,8,0.9)'; ctx.lineWidth = 14; ctx.strokeRect(0, 0, WORLD_W, WORLD_H);
  ctx.strokeStyle = 'rgba(140,170,200,0.22)'; ctx.lineWidth = 2; ctx.strokeRect(0, 0, WORLD_W, WORLD_H);
  ctx.restore();
}

function getMiniTerrain() {
  if (miniTerrainArt) return miniTerrainArt;
  const W = mini.width, H = mini.height;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  if (isBialystok()) {
    const img = new Image();
    img.src = 'bialystok_sat_stitched.jpg';
    if (img.complete && img.naturalWidth) {
      g.drawImage(img, 0, 0, W, H);
    } else {
      g.fillStyle = '#2c3827'; g.fillRect(0, 0, W, H);
      img.onload = () => { miniTerrainArt = null; };
    }
    miniTerrainArt = cv;
    return cv;
  }
  const sx = W / WORLD_W, sy = H / WORLD_H;
  g.fillStyle = '#2c3827'; g.fillRect(0, 0, W, H);
  g.globalAlpha = 0.8;
  for (const f of FIELDS) {
    g.save(); g.translate(f.x * sx, f.y * sy); g.rotate(f.rot);
    g.fillStyle = f.base; g.fillRect(-f.w * sx / 2, -f.h * sy / 2, f.w * sx, f.h * sy);
    g.restore();
  }
  g.globalAlpha = 1;
  g.fillStyle = '#3c4e2d';
  for (const f of FORESTS) { g.beginPath(); g.ellipse(f.x * sx, f.y * sy, f.rx * sx, f.ry * sy, 0, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#2f5568';
  g.beginPath();
  for (let x = 0; x <= WORLD_W; x += 20) { const px = x * sx, py = (riverY(x) - RIVER_HALF) * sy; if (x === 0) g.moveTo(px, py); else g.lineTo(px, py); }
  for (let x = WORLD_W; x >= 0; x -= 20) g.lineTo(x * sx, (riverY(x) + RIVER_HALF) * sy);
  g.closePath(); g.fill();
  g.strokeStyle = '#4b4b45'; g.lineWidth = 2.4; g.lineJoin = 'round';
  g.beginPath();
  for (let i = 0; i < TMAP.road.length; i++) { const p = TMAP.road[i]; if (i) g.lineTo(p.x * sx, p.y * sy); else g.moveTo(p.x * sx, p.y * sy); }
  g.stroke();
  g.strokeStyle = 'rgba(110,98,74,0.7)';
  for (const tr of TMAP.tracks) {
    g.beginPath();
    for (let i = 0; i < tr.length; i++) { const p = tr[i]; if (i) g.lineTo(p.x * sx, p.y * sy); else g.moveTo(p.x * sx, p.y * sy); }
    g.stroke();
  }
  g.fillStyle = '#8b9096';
  for (const bx of BRIDGE_X) g.fillRect(bx * sx - 2, (riverY(bx) - RIVER_HALF) * sy, 4, RIVER_HALF * 2 * sy);
  g.fillStyle = '#8a7a62';
  for (const rc of TMAP.rects) g.fillRect(rc.x * sx, rc.y * sy, rc.w * sx, rc.h * sy);
  miniTerrainArt = cv;
  return cv;
}

let miniTerrainArt = null;

// True when a point, with this pad around it, is inside the current view. Off-screen things are not drawn.
function inView(x, y, pad) {
  const c = state.cam, z = c.zoom;
  return x + pad >= c.x && y + pad >= c.y && x - pad <= c.x + canvas.clientWidth / z && y - pad <= c.y + canvas.clientHeight / z;
}

function drawBuilding(b) {
  const col = TEAM[b.team];
  const r = b.radius;
  // At far zoom the marker layer draws this building. Skip the detailed art.
  if (r * state.cam.zoom < 6 || !inView(b.x, b.y, r + 14)) return;
  ctx.save();
  ctx.translate(b.x, b.y);

  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, r * 0.35, r * 1.05, r * 0.85, 0, 0, Math.PI * 2); ctx.fill();

  if (b.type === 'hq') {
    poly(0, 0, 8, r, Math.PI / 8);
    ctx.fillStyle = '#28323d'; ctx.fill();
    ctx.strokeStyle = '#0b1016'; ctx.lineWidth = 3; ctx.stroke();
    poly(0, 0, 8, r * 0.72, Math.PI / 8);
    ctx.fillStyle = '#1a232c'; ctx.fill();
    ctx.strokeStyle = col.main; ctx.lineWidth = 3; ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + i / 8 * Math.PI * 2;
      ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = col.light; ctx.fill();
    }
    ctx.beginPath(); ctx.arc(0, 0, r * 0.46, 0, Math.PI * 2);
    ctx.fillStyle = col.glow + '0.28)'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
    ctx.fillStyle = col.main; ctx.fill();
    ctx.beginPath(); ctx.arc(-r * 0.09, -r * 0.09, r * 0.11, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill();
    const a = state.time * 1.2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.64, Math.sin(a) * r * 0.64);
    ctx.strokeStyle = col.light; ctx.lineWidth = 2.5; ctx.stroke();
  } else if (b.type === 'fob') {
    // FOB: sandbag ring, helipad "H", tent posts, and an antenna with a blinking light.
    poly(0, 0, 8, r, Math.PI / 8);
    ctx.fillStyle = '#232d37'; ctx.fill();
    ctx.strokeStyle = '#0b1016'; ctx.lineWidth = 3; ctx.stroke();
    poly(0, 0, 8, r * 0.8, Math.PI / 8);
    ctx.strokeStyle = col.main; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2);
    ctx.fillStyle = '#0d141a'; ctx.fill();
    ctx.strokeStyle = col.light; ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.22, -r * 0.26); ctx.lineTo(-r * 0.22, r * 0.26);
    ctx.moveTo(r * 0.22, -r * 0.26); ctx.lineTo(r * 0.22, r * 0.26);
    ctx.moveTo(-r * 0.22, 0); ctx.lineTo(r * 0.22, 0);
    ctx.stroke();
    ctx.fillStyle = col.dark;
    for (const [tx, ty] of [[-r * 0.72, -r * 0.72], [r * 0.72, -r * 0.72], [-r * 0.72, r * 0.72], [r * 0.72, r * 0.72]]) {
      ctx.beginPath(); ctx.arc(tx, ty, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#0b1016'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-r * 0.58, 0); ctx.lineTo(-r * 0.58, -r * 0.6);
    ctx.strokeStyle = '#9fb3c7'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.beginPath(); ctx.arc(-r * 0.58, -r * 0.6, 2.2 + Math.sin(state.time * 4) * 1.3, 0, Math.PI * 2);
    ctx.fillStyle = col.light; ctx.fill();
  }

  if (b.flash > 0) {
    ctx.beginPath(); ctx.arc(0, 0, r + 2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,90,90,' + (b.flash / 0.12 * 0.45).toFixed(3) + ')';
    ctx.fill();
  }
  ctx.restore();
}

// Top-down US infantryman, drawn from the squad reference pictures.
// OCP camouflage, tan helmet with a night-vision mount, plate carrier, M7 with a tan handguard.
// The rifle points to +x. The right side of the soldier is +y.
const OCP = {
  base: '#ab9467',     // uniform tan
  brown: '#7a5f3e',    // brown camo patch
  green: '#687049',    // green camo patch
  vest: '#8f7751',     // coyote plate carrier
  vestDark: '#634f35', // straps and pouches
  helmet: '#b8a071',   // tan helmet cover
  band: '#5f4d33',     // helmet band
  metal: '#232931',    // rifle body and barrel
  rail: '#333b44',     // optic, laser and launcher
  hg: '#b0905e',       // tan handguard and stock
  glove: '#cfaf80',    // tan gloves
  pouch: '#666b49',    // M250 ammo pouch
};
// Nine soldiers in two fireteams abreast, as in the chart. Alpha team is on top, Bravo team is below.
// List order is back to front, so the front men draw over the men behind them.
const SQUAD = [
  // Alpha team: team leader, automatic rifleman, grenadier, rifleman (top), then the squad leader in front.
  [-5.6, -10.15, 'gren'], [-5.6, -3.85, 'rifle'],
  [1.2, -10.15, 'tl'], [1.2, -3.85, 'auto'],
  [7.0, -7.0, 'leader'],
  // Bravo team: rifleman, automatic rifleman, grenadier, then the team leader in front.
  [-5.6, 6.8, 'rifle'], [1.2, 3.65, 'auto'], [1.2, 9.95, 'gren'],
  [7.0, 6.8, 'tl'],
];

// Polish Rifle Squad: same formation as the US squad, but the grenadiers carry the GPBO-40
// and the automatic riflemen carry the UKM-2000P machine gun.
const PL_SQUAD = SQUAD.map(([x, y, role]) => [x, y, role === 'gren' ? 'pl_gren' : role === 'auto' ? 'pl_auto' : role]);

// Engineer Squad: nine soldiers in two fire teams, in the same formation as the Rifle Squad.
// Alpha team is on top, Bravo team is below. Slots are [x, y, role].
const ENG_SQUAD = [
  // Alpha team: grenadier and combat engineer (breacher), team leader and automatic rifleman, then the squad leader in front.
  [-5.6, -10.15, 'e_gren'], [-5.6, -3.85, 'eng'],
  [1.2, -10.15, 'e_tl'], [1.2, -3.85, 'e_auto'],
  [7.0, -7.0, 'e_leader'],
  // Bravo team: combat engineer (radio operator), automatic rifleman, grenadier, then the team leader in front.
  [-5.6, 6.8, 'eng'], [1.2, 3.65, 'e_auto'], [1.2, 9.95, 'e_gren'],
  [7.0, 6.8, 'e_tl'],
];
// Polish Engineer Squad: the grenadier slots carry the GPBO-40, and the automatic rifleman slots
// carry the UKM-2000P machine gun.
const PL_ENG_SQUAD = ENG_SQUAD.map(([x, y, role]) => [x, y, role === 'e_gren' ? 'pl_gren' : role === 'e_auto' ? 'pl_auto' : role]);
const SQUADS = {
  poland_rifle: PL_SQUAD, poland_engineer: PL_ENG_SQUAD,
  // Mortar teams: the crew of each team, as in the rosters. One man is the gunner.
  poland_mortar_lr: [[-6, -4, 'm_leader'], [6, -4, 'm_gunner'], [0, 6, 'm_assist']],
  poland_mortar_lmp: [[-6, -4, 'm_leader'], [6, -4, 'm_gunner'], [0, 6, 'm_assist']],
  poland_mortar_lmpm: [[-6, -4, 'm_leader'], [6, -4, 'm_gunner'], [0, 6, 'm_assist']],
  poland_mortar_lm60c: [[-6, -4, 'm_leader'], [6, -4, 'm_gunner'], [0, 6, 'm_assist']],
  poland_mortar_lm60d: [[-6, -4, 'm_leader'], [6, -4, 'm_gunner'], [0, 6, 'm_assist']],
  poland_mortar_m98: [[-6, -5, 'm_leader'], [6, -5, 'm_gunner'], [-5, 6, 'm_loader'], [5, 6, 'm_ammo']],
  poland_mortar_wz38: [[-7, -7, 'm_leader'], [7, -7, 'm_gunner'], [-7, 1, 'm_loader'], [7, 1, 'm_assist'], [-6, 8, 'm_ammo'], [6, 8, 'm_ammo']],
  poland_mortar_2b11: [[-7, -7, 'm_leader'], [7, -7, 'm_gunner'], [-7, 1, 'm_loader'], [7, 1, 'm_assist'], [-6, 8, 'm_ammo'], [6, 8, 'm_ammo']],
  rifle: SQUAD, engineer: ENG_SQUAD,
  // A Stryker ICV is one hull with one crew member: the RWS gunner.
  stryker_m2: [[0, 0, 'rws_m2']],
  stryker_mk19: [[0, 0, 'rws_mk19']],
  stryker_m240: [[0, 0, 'rws_m240']],
  stryker_mgs: [[0, 0, 'mgs_105']],
  stryker_mcv: [[0, 0, 'mortar_120']],
  stryker_atgm: [[0, 0, 'tow']],
  stryker_dragoon: [[0, 0, 'dragoon_30']],
  abrams_m1: [[0, 0, 'abrams_120']],
  abrams_ipm1: [[0, 0, 'abrams_120']],
  abrams_m1a1: [[0, 0, 'abrams_120']],
  abrams_m1a1ha: [[0, 0, 'abrams_120']],
  abrams_m1a1hc: [[0, 0, 'abrams_120']],
  abrams_m1a1d: [[0, 0, 'abrams_120']],
  abrams_m1a1aim: [[0, 0, 'abrams_120']],
  abrams_m1a1fep: [[0, 0, 'abrams_120']],
  abrams_m1a1aidats: [[0, 0, 'abrams_120']],
  abrams_m1a2: [[0, 0, 'abrams_120']],
  abrams_m1a2sep: [[0, 0, 'abrams_120']],
  abrams_m1a2sepv2: [[0, 0, 'abrams_120']],
  abrams_m1a2sepv3: [[0, 0, 'abrams_120']],
  booker_m10: [[0, 0, 'booker_105']],
  bradley_m2: [[0, 0, 'bradley_25']],
  bradley_m2a1: [[0, 0, 'bradley_25']],
  bradley_m2a2: [[0, 0, 'bradley_25']],
  bradley_m2a2ods: [[0, 0, 'bradley_25']],
  bradley_m2a3: [[0, 0, 'bradley_25']],
  bradley_m2a4: [[0, 0, 'bradley_25']],
  bradley_m3: [[0, 0, 'bradley_25']],
  bradley_m3a1: [[0, 0, 'bradley_25']],
  bradley_m3a2: [[0, 0, 'bradley_25']],
  bradley_m3a3: [[0, 0, 'bradley_25']],
  bradley_m3a4: [[0, 0, 'bradley_25']],
  artillery_m109a6: [[0, 0, 'paladin_155']],
  artillery_m109a7: [[0, 0, 'paladin_155']],
  artillery_m119: [[0, 0, 'm119_105']],
  artillery_m777: [[0, 0, 'm777_155']],
  mlrs_m270: [[0, 0, 'mlrs_rocket']],
  mlrs_m142: [[0, 0, 'mlrs_rocket']],
  mortar_m224: [[0, 0, 'm224_60']],
  mortar_m252: [[0, 0, 'm252_81']],
  mortar_cardom81: [[0, 0, 'cardom_81']],
  mortar_cardom120: [[0, 0, 'cardom_120']],
  mortar_m120: [[0, 0, 'm120_120']],
  mortar_m1287: [[0, 0, 'm120_120']],
  acv_p: [[0, 0, 'rws_m2']],
  acv_c: [[0, 0, 'rws_m2']],
  acv_30: [[0, 0, 'acv_30']],
  acv_r: [[0, 0, 'rws_m2']],
  lav_25: [[0, 0, 'bradley_25']],
  lav_at: [[0, 0, 'tow']],
  lav_m: [[0, 0, 'm252_81']],
  lav_efss: [[0, 0, 'm120_120']],
  efv: [[0, 0, 'acv_30']],
  alg_t90sa: [[0, 0, 'tank_125']],
  alg_t72m1m: [[0, 0, 'tank_125']],
  alg_vt4b: [[0, 0, 'tank_125']],
  alg_t62: [[0, 0, 'tank_115']],
  alg_t55amv: [[0, 0, 'tank_100']],
  alg_bclm5: [[0, 0, 'bcl_90']],
  alg_bmp2m: [[0, 0, 'dragoon_30']],
  alg_bmp2: [[0, 0, 'dragoon_30']],
  alg_bmpt62: [[0, 0, 'dragoon_30']],
  alg_bmp72: [[0, 0, 'dragoon_30']],
  alg_kornetem: [[0, 0, 'kornet_em']],
  alg_brdm2m: [[0, 0, 'konkurs']],
  alg_aml60: [[0, 0, 'konkurs']],
  alg_btr80dz: [[0, 0, 'barq']],
  alg_plz45: [[0, 0, 'plz45_155']],
  alg_2s1: [[0, 0, 'gvozdika_122']],
  alg_2s3: [[0, 0, 'akatsiya_152']],
  alg_d44: [[0, 0, 'd44_85']],
  alg_mt12: [[0, 0, 'mt12_100']],
  alg_d30: [[0, 0, 'd30_122']],
  alg_m30: [[0, 0, 'm30_122']],
  alg_m1931: [[0, 0, 'm1931_152']],
  alg_d74: [[0, 0, 'd74_122']],
  alg_m46: [[0, 0, 'm46_130']],
  alg_ml20: [[0, 0, 'ml20_152']],
  alg_wa021: [[0, 0, 'wa021_155']],
};

// Engineer Squad roster for the Military Intelligence card. It lists the nine jobs of a combat
// engineer squad, with the rank, weapon and job of each soldier.
const ENG_ROSTER = [
  { name: 'Squad Leader (SL) \u2013 Staff Sergeant (SSG / E-6)', weapon: 'M4A1 Carbine', role: 'He commands the whole squad. He plans and supervises movement, obstacle and protection tasks. He works with the infantry commander that the squad supports.' },
  { name: 'Team Leader (Alpha) \u2013 Sergeant (SGT / E-5)', weapon: 'M4A1 Carbine (often with M320 Grenade Launcher)', role: 'He leads Fire Team Alpha. He controls movement, fire, and the breach or demolition tasks on the ground.' },
  { name: 'Automatic Rifleman (Alpha) \u2013 Specialist / Corporal (SPC/CPL)', weapon: 'M249 Squad Automatic Weapon (SAW)', role: 'He gives steady suppressive fire in breaches, attacks and defense.' },
  { name: 'Grenadier / Combat Engineer (Alpha) \u2013 Specialist / Private First Class', weapon: 'M4A1 Carbine with M320 Grenade Launcher', role: 'He gives indirect and high-explosive fire. He suppresses enemy positions or marks targets in a breach.' },
  { name: 'Combat Engineer (Breacher / Demolitions) \u2013 Private First Class / Private', weapon: 'M4A1 Carbine (plus breaching kit)', role: 'He carries and prepares breaching tools, demolition charges and mine detection equipment.' },
  { name: 'Team Leader (Bravo) \u2013 Sergeant (SGT / E-5)', weapon: 'M4A1 Carbine (often with M320 Grenade Launcher)', role: 'He leads Fire Team Bravo. He controls the second team in bounding overwatch, obstacle work and complex breaches.' },
  { name: 'Automatic Rifleman (Bravo) \u2013 Specialist / Corporal (SPC/CPL)', weapon: 'M249 Squad Automatic Weapon (SAW)', role: 'He gives steady suppressive fire. He protects engineers while they work on obstacles or demolitions.' },
  { name: 'Grenadier / Combat Engineer (Bravo) \u2013 Specialist / Private First Class', weapon: 'M4A1 Carbine with M320 Grenade Launcher', role: 'He gives high-explosive and smoke cover. The smoke hides the squad while it clears obstacles.' },
  { name: 'Combat Engineer (Rifleman / Radio Operator) \u2013 Private First Class / Private', weapon: 'M4A1 Carbine', role: 'He helps to remove obstacles and keeps security. He often is the radio operator (RTO) of the squad, so the squad keeps contact with the platoon leader.' },
];

// Poland Land Forces riflemen squad roster. Nine soldiers, with the rank, weapon and job of each.
const PL_RIFLE_ROSTER = [
  { name: 'Squad Leader (SL)', weapon: 'MSBS Grot C16 (or wz. 96 Beryl)', role: 'He commands the whole squad. He leads movement, fire and contact with the platoon.' },
  { name: 'Grenadier / Rifleman', weapon: 'MSBS Grot C16 + GPBO-40 (or wz. 96 Beryl + wz. 74 Pallad)', role: 'He gives rifle fire and grenade launcher fire. He suppresses enemy positions.' },
  { name: 'Machine Gunner', weapon: 'UKM-2000P (or PKM)', role: 'He gives sustained suppressive fire with the squad machine gun.' },
  { name: 'Assistant Machine Gunner', weapon: 'MSBS Grot C16 (or wz. 96 Beryl)', role: 'He carries ammunition and helps the machine gunner. He gives rifle fire.' },
  { name: 'Anti-Tank Gunner', weapon: 'Carl-Gustaf M4 (or RPG-7W) + MSBS Grot C16', role: 'He fights armored targets with the recoilless rifle. He also gives rifle fire.' },
  { name: 'Assistant Anti-Tank Gunner', weapon: 'MSBS Grot C16 + M72 EC Mk 1 (or RPG-75)', role: 'He carries ammunition and helps the anti-tank gunner. He can use the light anti-tank weapon.' },
  { name: 'Designated Marksman', weapon: 'MSBS Grot 762N (or SWD / SWD-M)', role: 'He engages targets at long range with precision fire.' },
  { name: 'Rifleman / Combat Medic', weapon: 'MSBS Grot C16 (or wz. 96 Beryl)', role: 'He gives rifle fire and gives first aid to wounded soldiers.' },
  { name: 'Rifleman', weapon: 'MSBS Grot C16 (or wz. 96 Beryl)', role: 'He gives rifle fire and keeps security.' },
];

// Poland Land Forces engineer squad roster. Eight soldiers, with the rank, weapon and job of each.
const PL_ENG_ROSTER = [
  { name: 'Squad Leader (SL)', weapon: 'MSBS Grot C16', role: 'He commands the whole squad. He plans and supervises engineer and obstacle tasks.' },
  { name: 'Senior Sapper / Deputy Squad Leader', weapon: 'MSBS Grot C16 + GPBO-40', role: 'He leads the sappers on the ground. He gives rifle and grenade launcher fire.' },
  { name: 'Machine Gunner', weapon: 'UKM-2000P', role: 'He gives sustained suppressive fire with the squad machine gun.' },
  { name: 'Sapper / Assistant Machine Gunner', weapon: 'MSBS Grot C16', role: 'He carries ammunition and helps the machine gunner. He gives rifle fire.' },
  { name: 'Sapper / Anti-Tank Gunner', weapon: 'Carl-Gustaf M4', role: 'He fights armored targets with the recoilless rifle. He also does engineer tasks.' },
  { name: 'Sapper / Assistant Anti-Tank Gunner', weapon: 'MSBS Grot C16 + M72 EC Mk 1', role: 'He carries ammunition and helps the anti-tank gunner. He can use the light anti-tank weapon.' },
  { name: 'Sapper / Rifleman', weapon: 'MSBS Grot C16', role: 'He gives rifle fire and does engineer tasks.' },
  { name: 'Sapper / Rifleman', weapon: 'MSBS Grot C16', role: 'He gives rifle fire and does engineer tasks.' },
];

// Poland Land Forces mortar team roster. Three soldiers, with the rank, weapon and job of each.
const PL_MORTAR_ROSTER = [
  { name: 'Mortar Commander', weapon: 'MSBS Grot C16', role: 'He commands the mortar team. He aims and controls fire.' },
  { name: 'Mortar Gunner', weapon: 'LRM vz. 99 ANTOS 60.7 mm', role: 'He operates the 60.7 mm mortar and fires the rounds.' },
  { name: 'Assistant Gunner / Ammunition Bearer', weapon: 'MSBS Grot C16', role: 'He carries ammunition and helps the gunner. He gives rifle fire.' },
];

// Poland Land Forces LMP-2017 60 mm mortar team roster. Three soldiers.
const PL_MORTAR_LMP_ROSTER = [
  { name: 'Mortar Commander', weapon: 'MSBS Grot C16', role: 'He commands the mortar team. He aims and controls fire.' },
  { name: 'Mortar Gunner', weapon: 'LMP-2017 60 mm', role: 'He operates the 60 mm mortar and fires the rounds.' },
  { name: 'Assistant Gunner / Ammunition Bearer', weapon: 'MSBS Grot C16', role: 'He carries ammunition and helps the gunner. He gives rifle fire.' },
];

// Poland Land Forces LMP-2017M 60 mm mortar team roster. Three soldiers.
const PL_MORTAR_LMPM_ROSTER = [
  { name: 'Mortar Commander', weapon: 'MSBS Grot C16', role: 'He commands the mortar team. He aims and controls fire.' },
  { name: 'Mortar Gunner', weapon: 'LMP-2017M 60 mm', role: 'He operates the 60 mm mortar and fires the rounds.' },
  { name: 'Assistant Gunner / Ammunition Bearer', weapon: 'MSBS Grot C16', role: 'He carries ammunition and helps the gunner. He gives rifle fire.' },
];

// Poland Land Forces LM-60C 60 mm mortar team roster. Three soldiers.
const PL_MORTAR_LM60C_ROSTER = [
  { name: 'Mortar Commander', weapon: 'wz. 96 Beryl', role: 'He commands the mortar team. He aims and controls fire.' },
  { name: 'Mortar Gunner', weapon: 'LM-60C 60 mm', role: 'He operates the 60 mm mortar and fires the rounds.' },
  { name: 'Assistant Gunner / Ammunition Bearer', weapon: 'wz. 96 Beryl', role: 'He carries ammunition and helps the gunner. He gives rifle fire.' },
];

// Poland Land Forces LM-60D 60 mm mortar team roster. Three soldiers.
const PL_MORTAR_LM60D_ROSTER = [
  { name: 'Mortar Commander', weapon: 'wz. 96 Beryl', role: 'He commands the mortar team. He aims and controls fire.' },
  { name: 'Mortar Gunner', weapon: 'LM-60D 60 mm', role: 'He operates the 60 mm mortar and fires the rounds.' },
  { name: 'Assistant Gunner / Ammunition Bearer', weapon: 'wz. 96 Beryl', role: 'He carries ammunition and helps the gunner. He gives rifle fire.' },
];

// Poland Land Forces M-98 98 mm mortar team roster. Four soldiers.
const PL_MORTAR_M98_ROSTER = [
  { name: 'Mortar Commander', weapon: 'MSBS Grot C16', role: 'He commands the mortar team. He aims and controls fire.' },
  { name: 'Mortar Gunner', weapon: 'M-98 98 mm', role: 'He operates the 98 mm mortar and fires the rounds.' },
  { name: 'Loader', weapon: 'MSBS Grot C16', role: 'He loads the mortar and helps the gunner. He gives rifle fire.' },
  { name: 'Ammunition Bearer', weapon: 'MSBS Grot C16', role: 'He carries ammunition. He gives rifle fire.' },
];

// Poland Land Forces Wz. 38/43 120 mm mortar team roster. Six soldiers.
const PL_MORTAR_WZ38_ROSTER = [
  { name: 'Mortar Commander', weapon: 'wz. 96 Beryl', role: 'He commands the mortar team. He aims and controls fire.' },
  { name: 'Mortar Gunner', weapon: 'wz. 38/43 120 mm', role: 'He operates the 120 mm mortar and fires the rounds.' },
  { name: 'Assistant Gunner', weapon: 'wz. 96 Beryl', role: 'He helps the gunner and gives rifle fire.' },
  { name: 'Loader', weapon: 'wz. 96 Beryl', role: 'He loads the mortar and gives rifle fire.' },
  { name: 'Ammunition Bearer', weapon: 'wz. 96 Beryl', role: 'He carries ammunition and gives rifle fire.' },
  { name: 'Ammunition Bearer', weapon: 'wz. 96 Beryl', role: 'He carries ammunition and gives rifle fire.' },
];

// Poland Land Forces 2B11 120 mm mortar team roster. Six soldiers.
const PL_MORTAR_2B11_ROSTER = [
  { name: 'Mortar Commander', weapon: 'wz. 96 Beryl', role: 'He commands the mortar team. He aims and controls fire.' },
  { name: 'Mortar Gunner', weapon: '2B11 120 mm', role: 'He operates the 120 mm mortar and fires the rounds.' },
  { name: 'Assistant Gunner', weapon: 'wz. 96 Beryl', role: 'He helps the gunner and gives rifle fire.' },
  { name: 'Loader', weapon: 'wz. 96 Beryl', role: 'He loads the mortar and gives rifle fire.' },
  { name: 'Ammunition Bearer', weapon: 'wz. 96 Beryl', role: 'He carries ammunition and gives rifle fire.' },
  { name: 'Ammunition Bearer', weapon: 'wz. 96 Beryl', role: 'He carries ammunition and gives rifle fire.' },
];

// Intel squad view: the roster rows, icon and icon text of each squad. A squad key missing here
// (US Rifle Squad) uses its formation slots and the ROLES stats.
const INTEL_ROSTERS = {
  engineer: { rows: ENG_ROSTER, icon: 'engineer-mark.png', alt: 'Engineer squad mark' },
  poland_rifle: { rows: PL_RIFLE_ROSTER, icon: 'infantry-mark.png', alt: 'Infantry squad mark' },
  poland_engineer: { rows: PL_ENG_ROSTER, icon: 'engineer-mark.png', alt: 'Engineer squad mark' },
  poland_mortar: { rows: PL_MORTAR_ROSTER, icon: 'mortar-mark.png', alt: 'Mortar team mark' },
  poland_mortar_lmp: { rows: PL_MORTAR_LMP_ROSTER, icon: 'mortar-mark.png', alt: 'Mortar team mark' },
  poland_mortar_lmpm: { rows: PL_MORTAR_LMPM_ROSTER, icon: 'mortar-mark.png', alt: 'Mortar team mark' },
  poland_mortar_lm60c: { rows: PL_MORTAR_LM60C_ROSTER, icon: 'mortar-mark.png', alt: 'Mortar team mark' },
  poland_mortar_lm60d: { rows: PL_MORTAR_LM60D_ROSTER, icon: 'mortar-mark.png', alt: 'Mortar team mark' },
  poland_mortar_m98: { rows: PL_MORTAR_M98_ROSTER, icon: 'mortar-mark.png', alt: 'Mortar team mark' },
  poland_mortar_wz38: { rows: PL_MORTAR_WZ38_ROSTER, icon: 'mortar-mark.png', alt: 'Mortar team mark' },
  poland_mortar_2b11: { rows: PL_MORTAR_2B11_ROSTER, icon: 'mortar-mark.png', alt: 'Mortar team mark' },
};
// Button that opens the Weapons & Vehicles view from a service detail view.
const INTEL_WEAPONS_BTN = '<button type="button" class="mbtn mi-row" data-weapons="1"><img class="mi-icon mi-icon-rect" src="weapons-mark.png" alt="Weapons and vehicles mark"><span class="mi-text"><span class="mname">Weapons &amp; Vehicles</span><span class="mnote">Guns and vehicles in the game</span></span></button>';
// Title of each squad in the Intel squad view.
const INTEL_SQUAD_TITLES = {
  poland_rifle: 'Riflemen Squad', poland_engineer: 'Engineer Squad',
  poland_mortar: 'Mortar Team (LRM vz. 99)', poland_mortar_lmp: 'Mortar Team (LMP-2017)',
  poland_mortar_lmpm: 'Mortar Team (LMP-2017M)', poland_mortar_lm60c: 'Mortar Team (LM-60C)',
  poland_mortar_lm60d: 'Mortar Team (LM-60D)', poland_mortar_m98: 'Mortar Team (M-98)',
  poland_mortar_wz38: 'Mortar Team (Wz. 38/43)', poland_mortar_2b11: 'Mortar Team (2B11)',
};

// Draw one soldier at the current canvas origin, facing +x. recoil is the time left on his last shot.
function drawSoldier(role, col, recoil) {
  const ink = '#0d1217';
  const WY = 3.05; // line of the weapon on the right side of the body
  // Engineer Squad roles start with 'e_' and use the same art as the base role, plus the yellow tool pouch.
  const engKit = role === 'eng' || role.indexOf('e_') === 0;
  const base = role.indexOf('e_') === 0 ? role.slice(2) : role;
  ctx.lineWidth = 0.6;
  ctx.strokeStyle = ink;

  // Shoulders and torso in OCP tan.
  rrect(-2.9, -2.9, 5.6, 5.8, 2.3);
  ctx.fillStyle = OCP.base; ctx.fill(); ctx.stroke();
  ctx.save();
  rrect(-2.9, -2.9, 5.6, 5.8, 2.3); ctx.clip();
  ctx.fillStyle = OCP.brown;
  ctx.beginPath(); ctx.ellipse(-1.3, -1.2, 1.35, 0.95, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(1.0, 2.2, 1.05, 0.65, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = OCP.green;
  ctx.beginPath(); ctx.ellipse(-1.2, 1.5, 1.25, 0.95, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(1.0, -2.1, 1.05, 0.7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Plate carrier on the back with two magazine pouches.
  ctx.lineWidth = 0.45;
  rrect(-2.65, -1.85, 3.3, 3.7, 1.1);
  ctx.fillStyle = OCP.vest; ctx.fill(); ctx.strokeStyle = OCP.vestDark; ctx.stroke();
  ctx.fillStyle = OCP.vestDark;
  rrect(-2.25, -1.4, 1.25, 1.15, 0.3); ctx.fill();
  rrect(-2.25, 0.25, 1.25, 1.15, 0.3); ctx.fill();
  // Team color patch on each shoulder.
  ctx.fillStyle = col.main;
  rrect(-0.85, -2.9, 1.4, 0.75, 0.25); ctx.fill();
  rrect(-0.85, 2.15, 1.4, 0.75, 0.25); ctx.fill();
  ctx.strokeStyle = ink;

  // Weapon on the right side, pointing forward.
  if (base === 'auto') {
    // M250 automatic rifle: long barrel, heat shroud, olive ammo pouch and a folded bipod.
    ctx.lineWidth = 0.5;
    rrect(-2.4, WY - 0.7, 2.4, 1.4, 0.45); ctx.fillStyle = OCP.hg; ctx.fill(); ctx.stroke();
    rrect(-0.1, WY - 0.78, 3.4, 1.56, 0.35); ctx.fillStyle = OCP.metal; ctx.fill(); ctx.stroke();
    ctx.fillRect(4.8, WY - 0.24, 3.4, 0.48);
    rrect(3.2, WY - 0.62, 1.6, 1.24, 0.3); ctx.fillStyle = OCP.rail; ctx.fill(); ctx.stroke();
    rrect(8.1, WY - 0.4, 0.95, 0.8, 0.2); ctx.fillStyle = ink; ctx.fill();
    ctx.fillRect(5.9, WY + 0.72, 1.8, 0.34); // folded bipod
    rrect(1.0, WY - 1.3, 1.4, 0.65, 0.22); ctx.fillStyle = OCP.rail; ctx.fill();
    rrect(0.0, WY + 0.68, 2.0, 1.4, 0.4); ctx.fillStyle = OCP.pouch; ctx.fill(); ctx.stroke();
  } else {
    if (engKit) {
      // Yellow tool pouch on the kit, so engineers stand out from riflemen.
      ctx.lineWidth = 0.45; ctx.strokeStyle = ink;
      rrect(0.35, 1.45, 1.45, 1.05, 0.3); ctx.fillStyle = '#ffd24a'; ctx.fill(); ctx.stroke();
    }
    // M7 rifle: tan stock and handguard, black receiver, M157 optic and suppressor.
    ctx.lineWidth = 0.5;
    rrect(-2.2, WY - 0.65, 2.4, 1.3, 0.45); ctx.fillStyle = OCP.hg; ctx.fill(); ctx.stroke();
    rrect(0.2, WY - 0.72, 2.6, 1.44, 0.3); ctx.fillStyle = OCP.metal; ctx.fill(); ctx.stroke();
    rrect(2.8, WY - 0.6, 2.6, 1.2, 0.35); ctx.fillStyle = OCP.hg; ctx.fill(); ctx.stroke();
    ctx.fillStyle = OCP.vestDark;
    ctx.fillRect(3.45, WY - 0.52, 0.22, 1.04);
    ctx.fillRect(4.15, WY - 0.52, 0.22, 1.04);
    ctx.fillStyle = OCP.metal;
    ctx.fillRect(5.4, WY - 0.22, 1.8, 0.44);
    // Suppressor at the muzzle: longer and thicker than a plain muzzle.
    ctx.fillStyle = ink;
    rrect(7.0, WY - 0.5, 2.3, 1.0, 0.35); ctx.fill();
    rrect(0.9, WY - 1.25, 1.3, 0.65, 0.25); ctx.fillStyle = OCP.rail; ctx.fill();
    if (base === 'tl') {
      // Magnifier behind the optic, for the team leaders.
      rrect(2.2, WY - 1.22, 0.75, 0.6, 0.2); ctx.fillStyle = OCP.rail; ctx.fill(); ctx.stroke();
    } else if (base === 'leader') {
      // MAWL laser box on the top rail.
      rrect(3.2, WY - 1.28, 1.4, 0.65, 0.22); ctx.fillStyle = OCP.rail; ctx.fill(); ctx.stroke();
      ctx.fillStyle = col.light;
      ctx.fillRect(4.35, WY - 1.15, 0.22, 0.4);
    } else if (base === 'gren') {
      // M320 grenade launcher under the barrel.
      rrect(2.5, WY + 0.55, 2.5, 1.25, 0.55); ctx.fillStyle = OCP.rail; ctx.fill(); ctx.stroke();
      ctx.fillStyle = ink;
      ctx.fillRect(4.9, WY + 0.75, 0.35, 0.85);
      ctx.fillStyle = OCP.hg;
      ctx.fillRect(2.8, WY + 1.72, 0.9, 0.45);
    }
  }

  // Arms: right sleeve to the grip, left arm reaching across to the handguard.
  ctx.lineWidth = 0.45;
  ctx.strokeStyle = ink;
  ctx.beginPath(); ctx.ellipse(0.2, 2.35, 1.45, 1.1, 0, 0, Math.PI * 2);
  ctx.fillStyle = OCP.base; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0.7, -2.25); ctx.lineTo(4.0, WY - 0.15);
  ctx.strokeStyle = ink; ctx.lineWidth = 1.9; ctx.lineCap = 'round'; ctx.stroke();
  ctx.strokeStyle = OCP.base; ctx.lineWidth = 1.0; ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.lineWidth = 0.45; ctx.strokeStyle = ink;
  ctx.fillStyle = OCP.glove;
  ctx.beginPath(); ctx.arc(1.4, WY, 0.9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(4.0, WY - 0.1, 0.85, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Helmet with a camo cover, rear band and night-vision mount.
  ctx.lineWidth = 0.65; ctx.strokeStyle = ink;
  ctx.beginPath(); ctx.arc(0.6, 0, 2.3, 0, Math.PI * 2);
  ctx.fillStyle = OCP.helmet; ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = OCP.green;
  ctx.beginPath(); ctx.ellipse(-0.1, -1.1, 0.95, 0.65, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = OCP.brown;
  ctx.beginPath(); ctx.ellipse(0.3, 1.2, 0.9, 0.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(1.4, -0.6, 0.55, 0.45, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = OCP.band;
  ctx.fillRect(-1.8, -1.1, 0.8, 2.2);
  ctx.restore();
  ctx.beginPath(); ctx.arc(0.6, 0, 2.3, 0, Math.PI * 2); ctx.stroke();
  rrect(2.2, -0.65, 0.85, 1.3, 0.25); ctx.fillStyle = OCP.rail; ctx.fill(); ctx.lineWidth = 0.45; ctx.stroke();
  ctx.fillStyle = OCP.band;
  ctx.fillRect(2.75, -0.22, 0.25, 0.44);

  // Muzzle flash at the gun tip right after a shot.
  if (recoil > 0) {
    const tipX = (role === 'auto' || role === 'e_auto' || role === 'pl_auto') ? 9.1 : 9.3;
    ctx.fillStyle = 'rgba(255,228,150,' + Math.min(1, recoil / 0.09).toFixed(2) + ')';
    ctx.beginPath(); ctx.arc(tipX + 0.5, WY, 1.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(tipX + 0.9, WY - 0.55, 0.75, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(tipX + 0.9, WY + 0.55, 0.75, 0, Math.PI * 2); ctx.fill();
  }
}

// Soldier sprites. Each role and team is drawn in code once for a size level, then stamped with
// drawImage, so a big battle stays fast. At very high zoom the vector soldier is drawn instead.
const SPR_X0 = -6, SPR_Y0 = -5.5, SPR_W = 18, SPR_H = 11.5;
const SOLDIER_LEVELS = [2, 4, 8, 16, 32];   // sprite pixels per world unit
const soldierSprites = new Map();           // key: team:role:level -> canvas

// 2D soldier sprites from the Blender model in tools/blender/rifleman.py (Polish rifleman with a
// C16 MSBS Grot). The rifleman, auto, grenadier and engineer roles use sprites. Each team has its own image, with the
// team color shoulder patches. A role without an image falls back to the vector soldier.
const SOLDIER_SPRITES = {
  'player:rifle': 'sprites/poland_rifle_player.png',
  'enemy:rifle': 'sprites/poland_rifle_enemy.png',
  'player:auto': 'sprites/poland_auto_player.png',
  'enemy:auto': 'sprites/poland_auto_enemy.png',
  'player:gren': 'sprites/poland_gren_player.png',
  'enemy:gren': 'sprites/poland_gren_enemy.png',
  'player:eng': 'sprites/poland_eng_player.png',
  'enemy:eng': 'sprites/poland_eng_enemy.png',
};
// Map a soldier role to the sprite variant it uses. Roles that carry the same rifle share one sprite.
function spriteBase(role) {
  if (role === 'auto' || role === 'e_auto' || role === 'pl_auto') return 'auto';
  if (role === 'gren' || role === 'e_gren' || role === 'pl_gren') return 'gren';
  if (role === 'eng') return 'eng';
  if (role === 'rifle' || role === 'leader' || role === 'tl' ||
      role === 'e_leader' || role === 'e_tl' ||
      role === 'm_leader' || role === 'm_gunner' || role === 'm_assist' ||
      role === 'm_loader' || role === 'm_ammo') return 'rifle';
  return null;
}
const SOLDIER_TIPS = {
  rifle: { x: 7.67, y: 2.06 },
  auto: { x: 8.50, y: 2.06 },
  gren: { x: 7.67, y: 2.06 },
  eng: { x: 6.22, y: 2.06 },
};   // gun tip in sprite units, for the muzzle flash
const soldierSpriteImgs = new Map();        // team:role -> Image
// 3D prop sprites from tools/blender/props.py (Polish woodland tree and stone wall).
const treeImg = new Image();
const wallImg = new Image();
treeImg.onload = wallImg.onload = () => { overviewArt = null; miniTerrainArt = null; };
treeImg.src = 'sprites/tree.png';
wallImg.src = 'sprites/wall.png';
for (const [key, src] of Object.entries(SOLDIER_SPRITES)) {
  const img = new Image();
  img.onload = () => {
    // Drop cached canvases of this team and role, so the next draw uses the loaded image.
    const head = key + ':';
    for (const k of [...soldierSprites.keys()]) if (k.indexOf(head) === 0) soldierSprites.delete(k);
  };
  img.src = src;
  soldierSpriteImgs.set(key, img);
}
function spriteReady(team, role) {
  const base = spriteBase(role);
  if (!base) return false;
  const img = soldierSpriteImgs.get(team + ':' + base);
  return !!(img && img.complete && img.naturalWidth > 0);
}

function soldierSprite(team, role, level) {
  const base = spriteBase(role);
  const key = team + ':' + (base || role) + ':' + level;
  let cv = soldierSprites.get(key);
  if (cv) return cv;
  cv = document.createElement('canvas');
  cv.width = Math.round(SPR_W * level);
  cv.height = Math.round(SPR_H * level);
  const g = cv.getContext('2d');
  const img = base ? soldierSpriteImgs.get(team + ':' + base) : null;
  if (img && img.complete && img.naturalWidth > 0) {
    // The picture already fills the whole sprite box, so draw it over the canvas.
    g.drawImage(img, 0, 0, cv.width, cv.height);
  } else {
    g.translate(-SPR_X0 * level, -SPR_Y0 * level);
    g.scale(level, level);
    // drawSoldier draws on the shared ctx. Point ctx at the sprite canvas for this one call.
    const keep = ctx;
    ctx = g;
    try { drawSoldier(role, TEAM[team], 0); } finally { ctx = keep; }
  }
  soldierSprites.set(key, cv);
  return cv;
}

// Draw one soldier at the current origin. The level is picked so a sprite pixel covers at most about
// two thirds of a screen pixel. Past the largest level the vector soldier is drawn, so zoom is sharp.
function drawSoldierCached(team, role, recoil) {
  const need = state.cam.zoom * state.dpr * 1.5;
  let level = 0;
  for (const L of SOLDIER_LEVELS) { if (L >= need) { level = L; break; } }
  const hasSprite = spriteReady(team, role);
  if (!level && !hasSprite) {
    drawSoldier(role, TEAM[team], recoil);
    return;
  }
  // A sprite role stays a picture at every zoom: past the largest canvas it is drawn upscaled.
  if (!level) level = SOLDIER_LEVELS[SOLDIER_LEVELS.length - 1];
  ctx.drawImage(soldierSprite(team, role, level), SPR_X0, SPR_Y0, SPR_W, SPR_H);
  if (recoil > 0) {
    // Muzzle flash at the gun tip right after a shot.
    const base = spriteBase(role);
  const tip = (hasSprite && (SOLDIER_TIPS[role] || (base && SOLDIER_TIPS[base]))) || { x: (role === 'auto' || role === 'e_auto' || role === 'pl_auto') ? 9.1 : 9.3, y: 3.05 };
    ctx.fillStyle = 'rgba(255,228,150,' + Math.min(1, recoil / 0.09).toFixed(2) + ')';
    ctx.beginPath(); ctx.arc(tip.x + 0.5, tip.y, 1.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(tip.x + 0.9, tip.y - 0.55, 0.75, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(tip.x + 0.9, tip.y + 0.55, 0.75, 0, Math.PI * 2); ctx.fill();
  }
}

// Top-down Stryker ICV hull, drawn at the current origin, facing +x. About 44 m long, 22 m wide.
function drawAbrams(col, alg, stage) {
  alg = !!alg;
  stage = stage || 0;
  const hull = alg ? '#6b6242' : '#3a4a35';
  const camo1 = alg ? '#5a5236' : '#2c3a2a';
  const camo2 = alg ? '#7a7050' : '#4a5a3e';
  const side = alg ? '#5a5236' : '#2a3126';
  const ink = '#0d1217';
  ctx.fillStyle = '#0c1117';
  // Tracks on both sides.
  for (const y of [-13.5, 13.5]) {
    rrect(-24, y - 3.6, 48, 7.2, 1.6); ctx.fill();
  }
  // Road wheels along each track.
  ctx.fillStyle = '#1a2028';
  for (const y of [-13.5, 13.5]) {
    for (let i = 0; i < 6; i++) {
      const wx = -20 + i * 8;
      ctx.beginPath(); ctx.arc(wx, y, 2.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0c1117'; ctx.lineWidth = 0.7; ctx.stroke();
      ctx.fillStyle = '#2a3340'; ctx.beginPath(); ctx.arc(wx, y, 1.0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1a2028';
    }
  }
  // Hull in dark olive green with camouflage patches.
  ctx.lineWidth = 1.1; ctx.strokeStyle = ink;
  rrect(-26, -10, 52, 20, 4);
  ctx.fillStyle = hull; ctx.fill(); ctx.stroke();
  ctx.save();
  rrect(-26, -10, 52, 20, 4); ctx.clip();
  ctx.fillStyle = camo1;
  ctx.beginPath(); ctx.ellipse(-10, -4, 9, 5, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(12, 4, 8, 5, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = camo2;
  ctx.beginPath(); ctx.ellipse(2, -6, 6, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = col.main; ctx.globalAlpha = 0.85;
  ctx.fillRect(-22, -10, 40, 1.8);
  ctx.fillRect(-22, 8.2, 40, 1.8);
  ctx.restore();
  // Variant-specific hull details.
  ctx.save();
  if (stage >= 1) { ctx.fillStyle = '#2a3340'; rrect(-22, -12.5, 40, 2.2, 0.6); ctx.fill(); rrect(-22, 10.3, 40, 2.2, 0.6); ctx.fill(); }
  if (stage >= 2) { ctx.fillStyle = alg ? '#5a5236' : '#3a4a35'; ctx.strokeStyle = ink; ctx.lineWidth = 0.8; rrect(-27, -5, 5, 10, 1); ctx.fill(); ctx.stroke(); }
  if (stage >= 3) { ctx.fillStyle = alg ? '#7a7050' : '#4a5a3e'; rrect(-8, -10, 7, 3.5, 0.6); ctx.fill(); rrect(-8, 6.5, 7, 3.5, 0.6); ctx.fill(); }
  if (stage >= 4) { ctx.fillStyle = alg ? '#7a7050' : '#4a5a3e'; rrect(4, -10, 7, 3.5, 0.6); ctx.fill(); rrect(4, 6.5, 7, 3.5, 0.6); ctx.fill(); }
  ctx.restore();
  // Sloped front, rear and hatches.
  ctx.strokeStyle = ink; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(22, -10); ctx.lineTo(26, -6); ctx.lineTo(26, 6); ctx.lineTo(22, 10); ctx.stroke();
  ctx.fillStyle = side;
  rrect(20, -4, 3, 8, 1); ctx.fill();
  ctx.fillStyle = '#3c4733'; ctx.lineWidth = 0.8;
  rrect(-16, -5, 6, 4, 1); ctx.fill(); ctx.stroke();
  rrect(-16, 1, 6, 4, 1); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-26, -8); ctx.lineTo(-26, 8); ctx.stroke();
}

function drawT90(col) {
  const ink = '#0d1217';
  ctx.fillStyle = '#0c1117';
  for (const y of [-13, 13]) { rrect(-23, y - 3.4, 46, 6.8, 1.6); ctx.fill(); }
  ctx.fillStyle = '#1a2028';
  for (const y of [-13, 13]) for (let i = 0; i < 6; i++) { const wx = -19 + i * 7.6; ctx.beginPath(); ctx.arc(wx, y, 2.2, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 0.6; ctx.stroke(); ctx.fillStyle = '#2a3340'; ctx.beginPath(); ctx.arc(wx, y, 0.9, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#1a2028'; }
  ctx.lineWidth = 1.1; ctx.strokeStyle = ink;
  rrect(-25, -9.5, 50, 19, 5);
  ctx.fillStyle = '#6b6242'; ctx.fill(); ctx.stroke();
  ctx.save(); rrect(-25, -9.5, 50, 19, 5); ctx.clip();
  ctx.fillStyle = '#5a5236'; ctx.beginPath(); ctx.ellipse(-9, -4, 8, 4.5, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a7050'; ctx.beginPath(); ctx.ellipse(11, 4, 7, 4, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = col.main; ctx.globalAlpha = 0.85; ctx.fillRect(-21, -9.5, 38, 1.8); ctx.fillRect(-21, 7.7, 38, 1.8); ctx.restore();
  ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(21, -9.5); ctx.lineTo(25, -5); ctx.lineTo(25, 5); ctx.lineTo(21, 9.5); ctx.stroke();
  ctx.fillStyle = '#5a5236'; rrect(19, -3.5, 3, 7, 1); ctx.fill();
  ctx.fillStyle = '#3c4733'; ctx.lineWidth = 0.8; rrect(-15, -4, 5, 3.5, 1); ctx.fill(); ctx.stroke(); rrect(-15, 0.5, 5, 3.5, 1); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-25, -7); ctx.lineTo(-25, 7); ctx.stroke();
}

function drawT72(col) {
  const ink = '#0d1217';
  ctx.fillStyle = '#0c1117';
  for (const y of [-12.5, 12.5]) { rrect(-22, y - 3, 44, 6, 1.6); ctx.fill(); }
  ctx.fillStyle = '#1a2028';
  for (const y of [-12.5, 12.5]) for (let i = 0; i < 5; i++) { const wx = -17 + i * 8.5; ctx.beginPath(); ctx.arc(wx, y, 2.0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 0.6; ctx.stroke(); ctx.fillStyle = '#2a3340'; ctx.beginPath(); ctx.arc(wx, y, 0.9, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#1a2028'; }
  ctx.lineWidth = 1.1; ctx.strokeStyle = ink;
  rrect(-24, -9, 48, 18, 3);
  ctx.fillStyle = '#4a5540'; ctx.fill(); ctx.stroke();
  ctx.save(); rrect(-24, -9, 48, 18, 3); ctx.clip();
  ctx.fillStyle = '#3a4532'; ctx.beginPath(); ctx.ellipse(-8, -3, 8, 4, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a6548'; ctx.beginPath(); ctx.ellipse(10, 3, 7, 4, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = col.main; ctx.globalAlpha = 0.85; ctx.fillRect(-20, -9, 36, 1.8); ctx.fillRect(-20, 7.2, 36, 1.8); ctx.restore();
  ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(20, -9); ctx.lineTo(24, -5); ctx.lineTo(24, 5); ctx.lineTo(20, 9); ctx.stroke();
  ctx.fillStyle = '#3a4532'; rrect(18, -3, 3, 6, 1); ctx.fill();
  ctx.fillStyle = '#3c4733'; ctx.lineWidth = 0.8; rrect(-14, -4, 5, 3.5, 1); ctx.fill(); ctx.stroke(); rrect(-14, 0.5, 5, 3.5, 1); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-24, -7); ctx.lineTo(-24, 7); ctx.stroke();
}

function drawVT4(col) {
  const ink = '#0d1217';
  ctx.fillStyle = '#0c1117';
  for (const y of [-13, 13]) { rrect(-24, y - 3.2, 48, 6.4, 1.6); ctx.fill(); }
  ctx.fillStyle = '#1a2028';
  for (const y of [-13, 13]) for (let i = 0; i < 6; i++) { const wx = -20 + i * 8; ctx.beginPath(); ctx.arc(wx, y, 2.1, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 0.6; ctx.stroke(); ctx.fillStyle = '#2a3340'; ctx.beginPath(); ctx.arc(wx, y, 0.9, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#1a2028'; }
  ctx.lineWidth = 1.1; ctx.strokeStyle = ink;
  rrect(-26, -10, 52, 20, 2);
  ctx.fillStyle = '#6b6242'; ctx.fill(); ctx.stroke();
  ctx.save(); rrect(-26, -10, 52, 20, 2); ctx.clip();
  ctx.fillStyle = '#5a5236'; ctx.beginPath(); ctx.ellipse(-10, -4, 9, 5, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a7050'; ctx.beginPath(); ctx.ellipse(12, 4, 8, 5, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = col.main; ctx.globalAlpha = 0.85; ctx.fillRect(-22, -10, 40, 1.8); ctx.fillRect(-22, 8.2, 40, 1.8); ctx.restore();
  ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(22, -10); ctx.lineTo(26, -6); ctx.lineTo(26, 6); ctx.lineTo(22, 10); ctx.stroke();
  ctx.fillStyle = '#5a5236'; rrect(20, -4, 3, 8, 1); ctx.fill();
  ctx.fillStyle = '#3c4733'; ctx.lineWidth = 0.8; rrect(-16, -5, 6, 4, 1); ctx.fill(); ctx.stroke(); rrect(-16, 1, 6, 4, 1); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-26, -8); ctx.lineTo(-26, 8); ctx.stroke();
}

function drawT62(col) {
  const ink = '#0d1217';
  ctx.fillStyle = '#0c1117';
  for (const y of [-12, 12]) { rrect(-21, y - 3, 42, 6, 1.6); ctx.fill(); }
  ctx.fillStyle = '#1a2028';
  for (const y of [-12, 12]) for (let i = 0; i < 5; i++) { const wx = -17 + i * 8.5; ctx.beginPath(); ctx.arc(wx, y, 1.9, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 0.6; ctx.stroke(); ctx.fillStyle = '#2a3340'; ctx.beginPath(); ctx.arc(wx, y, 0.8, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#1a2028'; }
  ctx.lineWidth = 1.1; ctx.strokeStyle = ink;
  rrect(-23, -9, 46, 18, 6);
  ctx.fillStyle = '#4a5540'; ctx.fill(); ctx.stroke();
  ctx.save(); rrect(-23, -9, 46, 18, 6); ctx.clip();
  ctx.fillStyle = '#3a4532'; ctx.beginPath(); ctx.ellipse(-7, -3, 8, 4, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a6548'; ctx.beginPath(); ctx.ellipse(10, 3, 7, 4, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = col.main; ctx.globalAlpha = 0.85; ctx.fillRect(-19, -9, 34, 1.8); ctx.fillRect(-19, 7.2, 34, 1.8); ctx.restore();
  ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(19, -9); ctx.lineTo(23, -5); ctx.lineTo(23, 5); ctx.lineTo(19, 9); ctx.stroke();
  ctx.fillStyle = '#3a4532'; rrect(17, -3, 3, 6, 1); ctx.fill();
  ctx.fillStyle = '#3c4733'; ctx.lineWidth = 0.8; rrect(-13, -4, 5, 3.5, 1); ctx.fill(); ctx.stroke(); rrect(-13, 0.5, 5, 3.5, 1); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-23, -7); ctx.lineTo(-23, 7); ctx.stroke();
}

function drawT55(col) {
  const ink = '#0d1217';
  ctx.fillStyle = '#0c1117';
  for (const y of [-11.5, 11.5]) { rrect(-20, y - 2.8, 40, 5.6, 1.4); ctx.fill(); }
  ctx.fillStyle = '#1a2028';
  for (const y of [-11.5, 11.5]) for (let i = 0; i < 5; i++) { const wx = -16 + i * 8; ctx.beginPath(); ctx.arc(wx, y, 1.7, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 0.6; ctx.stroke(); ctx.fillStyle = '#2a3340'; ctx.beginPath(); ctx.arc(wx, y, 0.7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#1a2028'; }
  ctx.lineWidth = 1.1; ctx.strokeStyle = ink;
  rrect(-22, -8.5, 44, 17, 6);
  ctx.fillStyle = '#4a5540'; ctx.fill(); ctx.stroke();
  ctx.save(); rrect(-22, -8.5, 44, 17, 6); ctx.clip();
  ctx.fillStyle = '#3a4532'; ctx.beginPath(); ctx.ellipse(-6, -3, 7, 3.5, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a6548'; ctx.beginPath(); ctx.ellipse(9, 3, 6, 3.5, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = col.main; ctx.globalAlpha = 0.85; ctx.fillRect(-18, -8.5, 32, 1.6); ctx.fillRect(-18, 6.9, 32, 1.6); ctx.restore();
  ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(18, -8.5); ctx.lineTo(22, -4.5); ctx.lineTo(22, 4.5); ctx.lineTo(18, 8.5); ctx.stroke();
  ctx.fillStyle = '#3a4532'; rrect(16, -2.5, 3, 5, 1); ctx.fill();
  ctx.fillStyle = '#3c4733'; ctx.lineWidth = 0.8; rrect(-12, -3.5, 4.5, 3, 1); ctx.fill(); ctx.stroke(); rrect(-12, 0.5, 4.5, 3, 1); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-22, -6.5); ctx.lineTo(-22, 6.5); ctx.stroke();
}

function drawBooker(col) {
  const ink = '#0d1217';
  ctx.fillStyle = '#0c1117';
  for (const y of [-12, 12]) {
    rrect(-22, y - 3.2, 44, 6.4, 1.6); ctx.fill();
  }
  ctx.lineWidth = 1.1; ctx.strokeStyle = ink;
  rrect(-24, -9, 48, 18, 4);
  ctx.fillStyle = '#4a5a3e'; ctx.fill(); ctx.stroke();
  ctx.save();
  rrect(-24, -9, 48, 18, 4); ctx.clip();
  ctx.fillStyle = '#3a4a30';
  ctx.beginPath(); ctx.ellipse(-8, -3, 8, 4, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(10, 3, 7, 4, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = col.main; ctx.globalAlpha = 0.85;
  ctx.fillRect(-20, -9, 36, 1.8);
  ctx.fillRect(-20, 7.2, 36, 1.8);
  ctx.restore();
  ctx.strokeStyle = ink; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(20, -9); ctx.lineTo(24, -5); ctx.lineTo(24, 5); ctx.lineTo(20, 9); ctx.stroke();
  ctx.fillStyle = '#2a3126';
  rrect(18, -3, 3, 6, 1); ctx.fill();
  ctx.fillStyle = '#3c4733'; ctx.lineWidth = 0.8;
  rrect(-14, -4, 5, 3.5, 1); ctx.fill(); ctx.stroke();
  rrect(-14, 0.5, 5, 3.5, 1); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-24, -7); ctx.lineTo(-24, 7); ctx.stroke();
}

function drawBradley(col) {
  const ink = '#0d1217';
  ctx.fillStyle = '#0c1117';
  for (const y of [-12.5, 12.5]) {
    rrect(-23, y - 3, 46, 6, 1.6); ctx.fill();
  }
  // Road wheels.
  ctx.fillStyle = '#1a2028';
  for (const y of [-12.5, 12.5]) {
    for (let i = 0; i < 5; i++) {
      const wx = -18 + i * 9;
      ctx.beginPath(); ctx.arc(wx, y, 2.0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0c1117'; ctx.lineWidth = 0.6; ctx.stroke();
      ctx.fillStyle = '#2a3340'; ctx.beginPath(); ctx.arc(wx, y, 0.9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1a2028';
    }
  }
  ctx.lineWidth = 1.1; ctx.strokeStyle = ink;
  rrect(-25, -9, 50, 18, 4);
  ctx.fillStyle = '#4a5a40'; ctx.fill(); ctx.stroke();
  ctx.save();
  rrect(-25, -9, 50, 18, 4); ctx.clip();
  ctx.fillStyle = '#3a4a32';
  ctx.beginPath(); ctx.ellipse(-9, -3, 8, 4, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(11, 3, 7, 4, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = col.main; ctx.globalAlpha = 0.85;
  ctx.fillRect(-21, -9, 38, 1.8);
  ctx.fillRect(-21, 7.2, 38, 1.8);
  ctx.restore();
  ctx.strokeStyle = ink; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(21, -9); ctx.lineTo(25, -5); ctx.lineTo(25, 5); ctx.lineTo(21, 9); ctx.stroke();
  ctx.fillStyle = '#2a3126';
  rrect(19, -3, 3, 6, 1); ctx.fill();
  ctx.fillStyle = '#3c4733'; ctx.lineWidth = 0.8;
  rrect(-15, -4, 5, 3.5, 1); ctx.fill(); ctx.stroke();
  rrect(-15, 0.5, 5, 3.5, 1); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-25, -7); ctx.lineTo(-25, 7); ctx.stroke();
}

function drawArtillery(col) {
  const ink = '#0d1217';
  ctx.fillStyle = '#0c1117';
  for (const y of [-11, 11]) {
    rrect(-24, y - 3, 48, 6, 1.6); ctx.fill();
  }
  // Road wheels.
  ctx.fillStyle = '#1a2028';
  for (const y of [-11, 11]) {
    for (let i = 0; i < 5; i++) {
      const wx = -18 + i * 9;
      ctx.beginPath(); ctx.arc(wx, y, 1.9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0c1117'; ctx.lineWidth = 0.6; ctx.stroke();
      ctx.fillStyle = '#2a3340'; ctx.beginPath(); ctx.arc(wx, y, 0.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1a2028';
    }
  }
  ctx.lineWidth = 1.1; ctx.strokeStyle = ink;
  rrect(-26, -9, 52, 18, 4);
  ctx.fillStyle = '#4a5540'; ctx.fill(); ctx.stroke();
  ctx.save();
  rrect(-26, -9, 52, 18, 4); ctx.clip();
  ctx.fillStyle = '#3a4532';
  ctx.beginPath(); ctx.ellipse(-8, -3, 9, 4, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(12, 3, 8, 4, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = col.main; ctx.globalAlpha = 0.85;
  ctx.fillRect(-22, -9, 40, 1.8);
  ctx.fillRect(-22, 7.2, 40, 1.8);
  ctx.restore();
  ctx.strokeStyle = ink; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(22, -9); ctx.lineTo(26, -5); ctx.lineTo(26, 5); ctx.lineTo(22, 9); ctx.stroke();
  ctx.fillStyle = '#2a3126';
  rrect(20, -3, 3, 6, 1); ctx.fill();
  ctx.fillStyle = '#3c4733'; ctx.lineWidth = 0.8;
  rrect(-16, -4, 5, 3.5, 1); ctx.fill(); ctx.stroke();
  rrect(-16, 0.5, 5, 3.5, 1); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-26, -7); ctx.lineTo(-26, 7); ctx.stroke();
}

function drawMLRS(col) {
  const ink = '#0d1217';
  ctx.fillStyle = '#0c1117';
  for (const y of [-12, 12]) {
    rrect(-24, y - 3.2, 48, 6.4, 1.6); ctx.fill();
  }
  // Road wheels.
  ctx.fillStyle = '#1a2028';
  for (const y of [-12, 12]) {
    for (let i = 0; i < 5; i++) {
      const wx = -18 + i * 9;
      ctx.beginPath(); ctx.arc(wx, y, 2.0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0c1117'; ctx.lineWidth = 0.6; ctx.stroke();
      ctx.fillStyle = '#2a3340'; ctx.beginPath(); ctx.arc(wx, y, 0.9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1a2028';
    }
  }
  ctx.lineWidth = 1.1; ctx.strokeStyle = ink;
  rrect(-26, -9, 52, 18, 4);
  ctx.fillStyle = '#4a5a40'; ctx.fill(); ctx.stroke();
  ctx.save();
  rrect(-26, -9, 52, 18, 4); ctx.clip();
  ctx.fillStyle = '#3a4a32';
  ctx.beginPath(); ctx.ellipse(-8, -3, 9, 4, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(12, 3, 8, 4, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = col.main; ctx.globalAlpha = 0.85;
  ctx.fillRect(-22, -9, 40, 1.8);
  ctx.fillRect(-22, 7.2, 40, 1.8);
  ctx.restore();
  ctx.strokeStyle = ink; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(22, -9); ctx.lineTo(26, -5); ctx.lineTo(26, 5); ctx.lineTo(22, 9); ctx.stroke();
  ctx.fillStyle = '#2a3126';
  rrect(20, -3, 3, 6, 1); ctx.fill();
  ctx.fillStyle = '#3c4733'; ctx.lineWidth = 0.8;
  rrect(-16, -4, 5, 3.5, 1); ctx.fill(); ctx.stroke();
  rrect(-16, 0.5, 5, 3.5, 1); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-26, -7); ctx.lineTo(-26, 7); ctx.stroke();
}

function drawMortar(col) {
  const ink = '#0d1217';
  // base plate
  ctx.fillStyle = '#3a4030';
  rrect(-18, 6, 36, 8, 2); ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.stroke();
  // bipod legs
  ctx.strokeStyle = '#2a3126'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-10, 6); ctx.lineTo(-16, -10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, 6); ctx.lineTo(16, -10); ctx.stroke();
  // tube
  ctx.fillStyle = '#1c232b';
  rrect(-3, -18, 6, 24, 2); ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.stroke();
  // muzzle
  ctx.fillStyle = '#0c1117';
  rrect(-4, -20, 8, 3, 1); ctx.fill();
  // sight
  ctx.fillStyle = col.main; ctx.globalAlpha = 0.9;
  rrect(-1.5, -8, 3, 4, 0.5); ctx.fill();
  ctx.globalAlpha = 1;
}

// A mortar on the ground, drawn at (x, y) and turned to the squad facing. About 60% of hull size.
function drawMortarAt(x, y, angle, col) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(2, 2.5, 12, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.rotate(angle + Math.PI / 2);
  ctx.scale(0.62, 0.62);
  drawMortar(col);
  ctx.restore();
}

// True when the selected squads can take this left mortar now.
function gearTakeable(g) {
  for (const e of state.selection) {
    if (!e || e.dead || e.kind !== 'unit' || e.team !== g.team) continue;
    if (!isMortarSquad(e) || e.hasMortar || e.type !== g.type) continue;
    if (Math.hypot(g.x - e.x, g.y - e.y) <= MORTAR_PICKUP) return true;
  }
  return false;
}

// Mortars that squads left on the ground.
function drawGear() {
  for (const g of state.gear) {
    if (g.dead || g.kind !== 'mortar') continue;
    if (state.cam.zoom < 0.25) continue; // far markers draw it
    const col = TEAM[g.team];
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fillStyle = col.glow + '0.08)'; ctx.fill();
    if (gearTakeable(g)) {
      ctx.strokeStyle = col.ring; ctx.lineWidth = 1.6;
    } else {
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = col.glow + '0.55)'; ctx.lineWidth = 1;
    }
    ctx.stroke();
    ctx.restore();
    drawMortarAt(g.x, g.y, g.angle || 0, col);
  }
}

function drawACV(col) {
  const ink = '#0d1217';
  // wheels
  ctx.fillStyle = '#0c1117';
  for (const y of [-13, 13]) {
    for (const x of [-18, -6, 6, 18]) {
      rrect(x - 3, y - 2.5, 6, 5, 1.2); ctx.fill();
      ctx.fillStyle = '#2a3340'; ctx.beginPath(); ctx.arc(x, y, 1.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0c1117';
    }
  }
  ctx.lineWidth = 1.1; ctx.strokeStyle = ink;
  rrect(-22, -9, 44, 18, 4);
  ctx.fillStyle = '#4a5a40'; ctx.fill(); ctx.stroke();
  ctx.save();
  rrect(-22, -9, 44, 18, 4); ctx.clip();
  ctx.fillStyle = '#3a4a32';
  ctx.beginPath(); ctx.ellipse(-8, -3, 8, 4, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(10, 3, 7, 4, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = col.main; ctx.globalAlpha = 0.85;
  ctx.fillRect(-18, -9, 36, 1.8);
  ctx.fillRect(-18, 7.2, 36, 1.8);
  ctx.restore();
  ctx.strokeStyle = ink; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(18, -9); ctx.lineTo(22, -5); ctx.lineTo(22, 5); ctx.lineTo(18, 9); ctx.stroke();
  ctx.fillStyle = '#2a3126';
  rrect(16, -3, 3, 6, 1); ctx.fill();
  ctx.fillStyle = '#3c4733'; ctx.lineWidth = 0.8;
  rrect(-14, -4, 5, 3.5, 1); ctx.fill(); ctx.stroke();
  rrect(-14, 0.5, 5, 3.5, 1); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-22, -7); ctx.lineTo(-22, 7); ctx.stroke();
}

function drawStryker(col) {
  const ink = '#0d1217';
  // Eight wheels: two on each side at four axles.
  ctx.fillStyle = '#0c1117';
  for (const x of [-16, -7.5, 7.5, 16]) {
    rrect(x - 3.2, -13.2, 6.4, 4.2, 1.4); ctx.fill();
    rrect(x - 3.2, 9, 6.4, 4.2, 1.4); ctx.fill();
  }
  ctx.fillStyle = '#2a3340';
  for (const x of [-16, -7.5, 7.5, 16]) {
    ctx.beginPath(); ctx.arc(x, -11.1, 1.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, 11.1, 1.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#0c1117';
  // Hull in olive green, with darker camouflage patches and a team stripe on both sides.
  ctx.lineWidth = 1.1; ctx.strokeStyle = ink;
  rrect(-21, -9.5, 42, 19, 3.4);
  ctx.fillStyle = '#4e5a40'; ctx.fill(); ctx.stroke();
  ctx.save();
  rrect(-21, -9.5, 42, 19, 3.4); ctx.clip();
  ctx.fillStyle = '#3c4733';
  ctx.beginPath(); ctx.ellipse(-8, -4, 7, 4, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(9, 3, 6, 4, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#647050';
  ctx.beginPath(); ctx.ellipse(2, -6, 5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = col.main; ctx.globalAlpha = 0.85;
  ctx.fillRect(-17, -9.5, 30, 1.8);
  ctx.fillRect(-17, 7.7, 30, 1.8);
  ctx.restore();
  // Sloped nose, driver hatch, rear ramp and roof hatches.
  ctx.strokeStyle = ink; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(16, -9.5); ctx.lineTo(21, -5.5); ctx.lineTo(21, 5.5); ctx.lineTo(16, 9.5); ctx.stroke();
  ctx.fillStyle = '#2a3126';
  rrect(17.5, -5, 2.6, 10, 1); ctx.fill();
  ctx.fillStyle = '#3c4733'; ctx.lineWidth = 0.8;
  rrect(9, -5.5, 5.5, 4.2, 1); ctx.fill(); ctx.stroke();
  rrect(-14, -6, 6, 5, 1); ctx.fill(); ctx.stroke();
  rrect(-14, 1, 6, 5, 1); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-21, -7.5); ctx.lineTo(-21, 7.5); ctx.stroke();
}

// Protector M151 remote weapon station (RWS), drawn at the current origin, facing +x.
// base: 'm2' for M2HB .50 cal, 'mk19' for the Mk 19 40 mm launcher, 'm240' for the M240B 7.62 mm MG.
function drawRWS(base, stage) {
  stage = stage || 0;
  const ink = '#0d1217';
  ctx.lineWidth = 0.9; ctx.strokeStyle = ink;
  // Traverse ring and remote sight on the left side.
  ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, Math.PI * 2);
  ctx.fillStyle = '#232a22'; ctx.fill(); ctx.stroke();
  rrect(0.4, -3.8, 2.6, 2.2, 0.6); ctx.fillStyle = '#3d4a55'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7fd7ff'; ctx.fillRect(2.4, -3.5, 0.7, 1.6);
  if (base === 'mk19') {
    // Mk 19 40 mm launcher: short fat barrel and an ammunition drum.
    rrect(-3.5, 0.2, 6.2, 3.4, 1); ctx.fillStyle = '#2f3827'; ctx.fill(); ctx.stroke();
    rrect(2.2, 0.2, 6.6, 3.0, 1.1); ctx.fillStyle = '#1c232b'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0c1117'; rrect(8.4, 0.55, 1.2, 2.5, 0.4); ctx.fill();
    ctx.beginPath(); ctx.arc(-0.6, 4.4, 2.4, 0, Math.PI * 2); ctx.fillStyle = '#6b6242'; ctx.fill(); ctx.stroke();
  } else if (base === 'm240') {
    // M240B machine gun: slim, long barrel and a small ammunition box.
    rrect(-3.2, 0.5, 5.5, 2.4, 0.7); ctx.fillStyle = '#2f3827'; ctx.fill(); ctx.stroke();
    rrect(2.2, 1.1, 10.5, 1.3, 0.3); ctx.fillStyle = '#1c232b'; ctx.fill(); ctx.stroke();
    rrect(-0.4, 2.9, 3, 2, 0.5); ctx.fillStyle = '#6b6242'; ctx.fill(); ctx.stroke();
  } else if (base === 'mgs') {
    // M68A2 105 mm cannon: long barrel and a heavy breech.
    rrect(-4, 0.6, 7, 3, 1); ctx.fillStyle = '#2f3827'; ctx.fill(); ctx.stroke();
    rrect(2.6, 1.2, 12, 1.6, 0.4); ctx.fillStyle = '#1c232b'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0c1117'; ctx.fillRect(14.2, 0.9, 1.8, 2.2);
    rrect(-1, 3.2, 3.6, 2.4, 0.6); ctx.fillStyle = '#6b6242'; ctx.fill(); ctx.stroke();
  } else if (base === 'mortar') {
    // RMS6L 120 mm mortar: short tube angled up and a base plate.
    rrect(-3.5, -1.2, 5, 3, 1); ctx.fillStyle = '#2f3827'; ctx.fill(); ctx.stroke();
    ctx.save(); ctx.rotate(-0.35);
    rrect(1.2, -0.6, 9, 1.4, 0.4); ctx.fillStyle = '#1c232b'; ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.beginPath(); ctx.arc(-0.8, 3.6, 2.6, 0, Math.PI * 2); ctx.fillStyle = '#6b6242'; ctx.fill(); ctx.stroke();
  } else if (base === 'tow') {
    // BGM-71 TOW launcher: a boxy tube on a mount.
    rrect(-3.5, 0.2, 7, 3.6, 1); ctx.fillStyle = '#2f3827'; ctx.fill(); ctx.stroke();
    rrect(3.2, 0.6, 11, 2.8, 0.6); ctx.fillStyle = '#1c232b'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0c1117'; ctx.fillRect(13.8, 1.0, 1.6, 2.0);
    rrect(-0.6, 3.6, 3.4, 2.0, 0.5); ctx.fillStyle = '#6b6242'; ctx.fill(); ctx.stroke();
  } else if (base === 'dragoon') {
    // 30 mm autocannon: slim long barrel and a small ammunition box.
    rrect(-3.2, 0.5, 5.5, 2.4, 0.7); ctx.fillStyle = '#2f3827'; ctx.fill(); ctx.stroke();
    rrect(2.2, 1.1, 10.5, 1.3, 0.3); ctx.fillStyle = '#1c232b'; ctx.fill(); ctx.stroke();
    rrect(-0.4, 2.9, 3, 2, 0.5); ctx.fillStyle = '#6b6242'; ctx.fill(); ctx.stroke();
  } else if (base === 'mlrs') {
    // Rocket pod: boxy launcher on a turret base.
    rrect(-4, 0.2, 9, 3.6, 1); ctx.fillStyle = '#2f3827'; ctx.fill(); ctx.stroke();
    rrect(4.6, 0.4, 14, 3.2, 0.6); ctx.fillStyle = '#1c232b'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0c1117'; ctx.fillRect(18.2, 0.8, 1.6, 2.4);
    rrect(-1.2, 3.4, 3.6, 2.4, 0.6); ctx.fillStyle = '#6b6242'; ctx.fill(); ctx.stroke();
  } else if (base === 'artillery') {
    // 155/105 mm howitzer: large turret and long barrel.
    rrect(-4, 0.2, 8, 3.4, 1); ctx.fillStyle = '#2f3827'; ctx.fill(); ctx.stroke();
    rrect(3.6, 0.8, 16, 2.2, 0.6); ctx.fillStyle = '#1c232b'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0c1117'; ctx.fillRect(19.2, 1.0, 2.0, 2.0);
    rrect(-1.2, 3.2, 3.6, 2.4, 0.6); ctx.fillStyle = '#6b6242'; ctx.fill(); ctx.stroke();
  } else if (base === 'bradley') {
    // M242 25 mm Bushmaster: small turret and short barrel.
    rrect(-3.5, 0.4, 6, 2.8, 1); ctx.fillStyle = '#2f3827'; ctx.fill(); ctx.stroke();
    rrect(2.2, 1.0, 8, 1.4, 0.4); ctx.fillStyle = '#1c232b'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0c1117'; ctx.fillRect(9.8, 0.8, 1.4, 1.8);
    rrect(-0.6, 2.8, 3, 2, 0.5); ctx.fillStyle = '#6b6242'; ctx.fill(); ctx.stroke();
  } else if (base === 'booker') {
    // M35 105 mm cannon: medium barrel and turret.
    rrect(-4, 0.2, 7, 3.2, 1); ctx.fillStyle = '#2f3827'; ctx.fill(); ctx.stroke();
    rrect(2.6, 0.6, 11, 2, 0.5); ctx.fillStyle = '#1c232b'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0c1117'; ctx.fillRect(13.2, 0.8, 1.6, 1.8);
    rrect(-1, 3.0, 3.4, 2.2, 0.5); ctx.fillStyle = '#6b6242'; ctx.fill(); ctx.stroke();
  } else if (base === 't90') {
    rrect(-4.2, -0.4, 7.5, 3.8, 1.2); ctx.fillStyle = '#2f3827'; ctx.fill(); ctx.stroke();
    rrect(2.8, 0.3, 14, 2.4, 0.6); ctx.fillStyle = '#1c232b'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0c1117'; ctx.fillRect(16.4, 0.5, 1.8, 2.0);
    rrect(-1.4, 3.0, 4.0, 2.4, 0.6); ctx.fillStyle = '#6b6242'; ctx.fill(); ctx.stroke();
  } else if (base === 't72') {
    rrect(-4.0, -0.3, 7.0, 3.6, 1.0); ctx.fillStyle = '#2f3827'; ctx.fill(); ctx.stroke();
    rrect(2.6, 0.4, 13, 2.2, 0.6); ctx.fillStyle = '#1c232b'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0c1117'; ctx.fillRect(15.2, 0.6, 1.6, 1.8);
    rrect(-1.2, 3.0, 3.8, 2.2, 0.6); ctx.fillStyle = '#6b6242'; ctx.fill(); ctx.stroke();
  } else if (base === 'vt4') {
    rrect(-4.4, -0.5, 8.2, 4.0, 1.2); ctx.fillStyle = '#2f3827'; ctx.fill(); ctx.stroke();
    rrect(3.2, 0.2, 15.5, 2.6, 0.6); ctx.fillStyle = '#1c232b'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0c1117'; ctx.fillRect(18.3, 0.4, 2.0, 2.2);
    rrect(-1.5, 3.2, 4.2, 2.6, 0.6); ctx.fillStyle = '#6b6242'; ctx.fill(); ctx.stroke();
  } else if (base === 't62') {
    rrect(-3.8, -0.2, 6.8, 3.4, 1.0); ctx.fillStyle = '#2f3827'; ctx.fill(); ctx.stroke();
    rrect(2.4, 0.5, 12, 2.0, 0.6); ctx.fillStyle = '#1c232b'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0c1117'; ctx.fillRect(14.0, 0.7, 1.6, 1.8);
    rrect(-1.0, 2.9, 3.6, 2.2, 0.6); ctx.fillStyle = '#6b6242'; ctx.fill(); ctx.stroke();
  } else if (base === 't55') {
    rrect(-3.6, 0.0, 6.5, 3.2, 1.0); ctx.fillStyle = '#2f3827'; ctx.fill(); ctx.stroke();
    rrect(2.2, 0.6, 11, 1.8, 0.6); ctx.fillStyle = '#1c232b'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0c1117'; ctx.fillRect(12.8, 0.8, 1.4, 1.6);
    rrect(-0.8, 2.8, 3.4, 2.0, 0.6); ctx.fillStyle = '#6b6242'; ctx.fill(); ctx.stroke();
  } else if (base === 'abrams') {
    // M256 120 mm smoothbore cannon: long barrel and a heavy turret.
    rrect(-4.5, -0.5, 8, 4, 1.2); ctx.fillStyle = '#2f3827'; ctx.fill(); ctx.stroke();
    rrect(3, 0.2, 15, 2.6, 0.6); ctx.fillStyle = '#1c232b'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0c1117'; ctx.fillRect(17.5, 0.4, 2, 2.2);
    rrect(-1.5, 3.2, 4.2, 2.6, 0.6); ctx.fillStyle = '#6b6242'; ctx.fill(); ctx.stroke();
    if (stage >= 2) { ctx.fillStyle = '#2f3827'; ctx.strokeStyle = ink; ctx.lineWidth = 0.8; rrect(-6.5, 3.2, 3.5, 2.6, 0.4); ctx.fill(); ctx.stroke(); }
    if (stage >= 3) { ctx.fillStyle = '#3d4a55'; ctx.strokeStyle = ink; ctx.lineWidth = 0.8; rrect(-4.5, -3.8, 2.6, 2.2, 0.6); ctx.fill(); ctx.stroke(); }
  } else {
    // M2HB .50 cal: heavy barrel and a box of belted ammunition.
    rrect(-3.5, 0.4, 6, 2.8, 0.8); ctx.fillStyle = '#2f3827'; ctx.fill(); ctx.stroke();
    rrect(2, 0.73, 9.2, 1.74, 0.5); ctx.fillStyle = '#1c232b'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0c1117'; ctx.fillRect(10.6, 0.5, 1.7, 2.2);
    rrect(-0.4, 3.0, 3.2, 2.2, 0.5); ctx.fillStyle = '#6b6242'; ctx.fill(); ctx.stroke();
  }
}

function drawVehicleUnit(u, col) {
  if (u.radius * state.cam.zoom < 3.6 || !inView(u.x, u.y, 48)) return;
  // Soft shadow and team glow under the hull.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(u.x + 3, u.y + 4, 25, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(u.x, u.y);
  ctx.rotate(u.angle);
  ctx.beginPath(); ctx.ellipse(0, 0, 26, 17.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = col.glow + '0.08)'; ctx.fill();
  ctx.strokeStyle = col.glow + '0.7)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.restore();
  ctx.save(); ctx.translate(u.x, u.y); ctx.rotate(u.angle);
  if (String(u.type).indexOf('abrams_') === 0) drawAbrams(col, false, (String(u.type).indexOf('m1a2sepv3') >= 0 ? 4 : String(u.type).indexOf('m1a2sepv2') >= 0 ? 3 : String(u.type).indexOf('m1a2sep') >= 0 ? 2 : String(u.type).indexOf('m1a2') >= 0 ? 2 : String(u.type).indexOf('m1a1') >= 0 ? 1 : 0)); else if (String(u.type).indexOf('booker_') === 0) drawBooker(col); else if (String(u.type).indexOf('bradley_') === 0) drawBradley(col); else if (String(u.type).indexOf('artillery_') === 0) drawArtillery(col); else if (String(u.type).indexOf('mlrs_') === 0) drawMLRS(col); else if (String(u.type).indexOf('mortar_m1287') === 0) drawStryker(col); else if (String(u.type).indexOf('mortar_') === 0) drawMortar(col); else if (String(u.type).indexOf('acv_') === 0) drawACV(col); else if (String(u.type).indexOf('lav_') === 0) drawACV(col); else if (String(u.type).indexOf('alg_bmp') === 0 || String(u.type).indexOf('alg_bmpt') === 0 || String(u.type).indexOf('alg_bclm') === 0) drawBradley(col); else if (String(u.type).indexOf('alg_kornet') === 0 || String(u.type).indexOf('alg_brdm') === 0 || String(u.type).indexOf('alg_aml') === 0 || String(u.type).indexOf('alg_btr') === 0) drawACV(col); else if (String(u.type).indexOf('alg_plz') === 0 || String(u.type).indexOf('alg_2s') === 0 || String(u.type).indexOf('alg_d') === 0 || String(u.type).indexOf('alg_mt') === 0 || String(u.type).indexOf('alg_ml') === 0 || String(u.type).indexOf('alg_wa') === 0 || String(u.type).indexOf('alg_m') === 0) drawArtillery(col); else if (String(u.type).indexOf('alg_t90') === 0) drawT90(col); else if (String(u.type).indexOf('alg_t72') === 0) drawT72(col); else if (String(u.type).indexOf('alg_vt4') === 0) drawVT4(col); else if (String(u.type).indexOf('alg_t62') === 0) drawT62(col); else if (String(u.type).indexOf('alg_t55') === 0) drawT55(col); else if (String(u.type).indexOf('alg_') === 0) drawAbrams(col, true); else drawStryker(col);
  ctx.restore();
  const m = u.members.find(x => !x.dead);
  if (!m) return;
  let base = m.role === 'rws_m2' ? 'm2' : m.role === 'rws_mk19' ? 'mk19' : m.role === 'rws_m240' ? 'm240' : m.role === 'mgs_105' ? 'mgs' : (m.role === 'mortar_120' || m.role === 'm224_60' || m.role === 'm252_81' || m.role === 'cardom_81' || m.role === 'cardom_120' || m.role === 'm120_120') ? 'mortar' : m.role === 'tow' ? 'tow' : m.role === 'dragoon_30' ? 'dragoon' : m.role === 'booker_105' ? 'booker' : m.role === 'bradley_25' ? 'bradley' : m.role === 'paladin_155' ? 'artillery' : m.role === 'm119_105' ? 'artillery' : m.role === 'm777_155' ? 'artillery' : m.role === 'mlrs_rocket' ? 'mlrs' : m.role === 'acv_30' ? 'dragoon' : 'abrams';
  if (String(u.type).indexOf('alg_t90') === 0) base = 't90';
  else if (String(u.type).indexOf('alg_t72') === 0) base = 't72';
  else if (String(u.type).indexOf('alg_vt4') === 0) base = 'vt4';
  else if (String(u.type).indexOf('alg_t62') === 0) base = 't62';
  else if (String(u.type).indexOf('alg_t55') === 0) base = 't55';
  const tankStage = String(u.type).indexOf('abrams_') === 0 ? (String(u.type).indexOf('m1a2sepv3') >= 0 ? 4 : String(u.type).indexOf('m1a2sepv2') >= 0 ? 3 : String(u.type).indexOf('m1a2sep') >= 0 ? 2 : String(u.type).indexOf('m1a2') >= 0 ? 2 : String(u.type).indexOf('m1a1') >= 0 ? 1 : 0) : 0;
  ctx.save(); ctx.translate(u.x, u.y); ctx.rotate(m.angle);
  drawRWS(base, tankStage);
  if (m.recoil > 0) {
    // Muzzle flash at the gun tip right after a shot.
    const tip = base === 'abrams' ? 18.5 : base === 't90' ? 17.4 : base === 't72' ? 16.2 : base === 'vt4' ? 18.5 : base === 't62' ? 15.0 : base === 't55' ? 13.8 : base === 'artillery' ? 21.0 : base === 'mlrs' ? 19.6 : base === 'booker' ? 13.2 : base === 'bradley' ? 9.8 : base === 'mk19' ? 9.6 : base === 'm240' ? 12.7 : base === 'mgs' ? 14.2 : base === 'mortar' ? 9.5 : base === 'tow' ? 13.8 : base === 'dragoon' ? 12.7 : 12.3;
    const ty = base === 'abrams' ? 1.3 : base === 'm240' ? 1.75 : base === 'mk19' ? 1.7 : base === 'dragoon' ? 1.75 : 1.6;
    ctx.fillStyle = 'rgba(255,228,150,' + Math.min(1, m.recoil / 0.09).toFixed(2) + ')';
    ctx.beginPath(); ctx.arc(tip + 0.9, ty, 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(tip + 1.5, ty - 0.8, 1.0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(tip + 1.5, ty + 0.8, 1.0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  if (m.flash > 0) {
    ctx.beginPath(); ctx.arc(u.x, u.y, 16, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,90,90,' + (m.flash / 0.12 * 0.35).toFixed(3) + ')'; ctx.fill();
  }
}

function drawUnit(u) {
  const col = TEAM[u.team];
  // At far zoom the marker layer draws this squad. Skip the nine soldiers when they are off screen.
  if (u.radius * state.cam.zoom < 3.6 || !inView(u.x, u.y, 34)) return;
  if (UNIT_TYPES[u.type].vehicle) { drawVehicleUnit(u, col); return; }
  // Soft shadow under the nine-man squad.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(u.x + 3, u.y + 3.5, 15, 14, 0, 0, Math.PI * 2); ctx.fill();

  // Team color ring under the squad.
  ctx.save();
  ctx.translate(u.x, u.y);
  ctx.rotate(u.angle);
  ctx.beginPath(); ctx.ellipse(3.3, 0.6, 15.3, 14.6, 0, 0, Math.PI * 2);
  ctx.fillStyle = col.glow + '0.10)'; ctx.fill();
  ctx.strokeStyle = col.glow + '0.55)'; ctx.lineWidth = 0.9; ctx.stroke();
  ctx.restore();

  // A mortar team with its mortar: the mortar stands at the squad centre.
  if (isMortarSquad(u) && u.hasMortar) drawMortarAt(u.x, u.y, u.angle, col);

  // Each soldier is drawn at his own position and facing, with his own walk sway and recoil.
  for (const m of u.members) {
    if (m.dead) continue;
    ctx.save();
    ctx.translate(m.x, m.y);
    // 2.5D ground shadow under the soldier.
    ctx.fillStyle = 'rgba(0,0,0,0.26)';
    ctx.beginPath(); ctx.ellipse(1.6, 2.2, 3.0, 2.1, 0, 0, Math.PI * 2); ctx.fill();
    const sway = m.moving ? Math.sin(m.walk) * 0.085 : Math.sin(state.time * 1.6 + m.phase) * 0.025;
    ctx.rotate(m.angle + sway);
    if (m.moving) ctx.translate(0, Math.cos(m.walk) * 0.45);
    else ctx.translate(0, Math.sin(state.time * 1.6 + m.phase) * 0.16);
    ctx.translate(-m.recoil * 0.55, 0);
    drawSoldierCached(u.team, m.role, m.recoil);
    if (m.flash > 0) {
      ctx.beginPath(); ctx.arc(0.5, 0.5, 4.6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,90,90,' + (m.flash / 0.12 * 0.42).toFixed(3) + ')'; ctx.fill();
    }
    // Body part mark: amber when a part is hurt, red when a part is broken.
    if (m.parts) {
      let worst = 0;
      for (const key of BODY_PART_KEYS) worst = Math.max(worst, partState(m, key));
      if (worst > 0) {
        ctx.beginPath(); ctx.arc(0, 0, worst === 2 ? 4.7 : 4.0, 0, Math.PI * 2);
        ctx.fillStyle = worst === 2 ? 'rgba(255,70,70,0.30)' : 'rgba(255,190,80,0.22)'; ctx.fill();
      }
    }
    ctx.restore();
    // A bleeding soldier shows a pulsing red ring. A green ring shows field aid in progress.
    if (m.parts && isBleeding(m)) {
      const pulse = 0.55 + 0.45 * Math.sin(state.time * 8 + m.id);
      ctx.beginPath(); ctx.arc(m.x, m.y, 5.6, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,70,70,' + (0.7 * pulse).toFixed(2) + ')'; ctx.lineWidth = 1.1; ctx.stroke();
    }
    if (m.treat > 0) {
      const total = m.treatBy ? BUDDY_TIME : AID_TIME;
      ctx.beginPath(); ctx.arc(m.x, m.y, 6.2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(1 - m.treat / total, 0, 1));
      ctx.strokeStyle = 'rgba(125,255,178,0.85)'; ctx.lineWidth = 1.3; ctx.stroke();
    }
    // A reloading soldier shows a small bar above his head.
    if (m.reload > 0) {
      const total = reloadTimeOf(ROLES[m.role]);
      const w = 11, h = 1.8;
      const x = m.x - w / 2, y = m.y - 10;
      ctx.fillStyle = 'rgba(10,16,24,0.75)';
      ctx.fillRect(x - 0.5, y - 0.5, w + 1, h + 1);
      ctx.fillStyle = '#ffc861';
      ctx.fillRect(x, y, w * clamp(1 - m.reload / total, 0, 1), h);
    }
  }
}

function drawTrucks() {
  if (state.cam.zoom < 0.25) return; // far-zoom markers draw the trucks
  for (const t of state.trucks) {
    if (!inView(t.x, t.y, 28)) continue;
    const col = TEAM[t.team];
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.ellipse(t.x, t.y + 4, 17, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.rotate(t.angle);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#0c1117';
    // Cargo box behind the cab. Amber crate: ammo truck. Green crate: supply truck.
    rrect(-14, -8, 17, 16, 2);
    ctx.fillStyle = t.role === 'ammo' ? '#8a5a1e' : col.dark; ctx.fill(); ctx.stroke();
    ctx.fillStyle = t.role === 'ammo' ? '#ffd24a' : '#7dffb2';
    ctx.fillRect(-9, -2.5, 7, 5);
    // Cab.
    rrect(4, -7, 10, 14, 2);
    ctx.fillStyle = col.main; ctx.fill(); ctx.stroke();
    ctx.fillStyle = col.light;
    ctx.fillRect(10, -4.5, 3, 9);
    // Wheels.
    ctx.fillStyle = '#0c1117';
    ctx.fillRect(-12, -10, 5, 2.6); ctx.fillRect(-12, 7.4, 5, 2.6);
    ctx.fillRect(4, -9.4, 4, 2.2); ctx.fillRect(4, 7.2, 4, 2.2);
    ctx.restore();
  }
}

function drawProjectiles() {
  for (const p of state.projectiles) {
    if (p.dead) continue;
    const shot = SHOTS[p.type];
    let ex = p.x, ey = p.y;
    const dx = p.x - p.px, dy = p.y - p.py;
    const d = Math.hypot(dx, dy);
    if (d > shot.len) { ex = p.x - dx / d * shot.len; ey = p.y - dy / d * shot.len; }
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(p.x, p.y);
    ctx.strokeStyle = shot.color; ctx.lineWidth = shot.width; ctx.lineCap = 'round'; ctx.stroke();
  }
  ctx.lineCap = 'butt';
}

function drawParticles() {
  for (const p of state.particles) {
    const a = clamp(p.life / p.maxLife, 0, 1);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.4 + a * 0.6), 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMarkers() {
  for (const m of state.markers) {
    const k = 1 - m.life / m.maxLife;
    ctx.globalAlpha = 1 - k;
    ctx.strokeStyle = m.color;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(m.x, m.y, 6 + k * 20, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// Far zoom: each building, squad and truck stays visible as a small mark of the same screen size.
function drawFarMarkers() {
  const z = state.cam.zoom, inv = 1 / z;
  ctx.save();
  ctx.lineJoin = 'round';
  // Trucks: small dots in the colour of their load.
  if (z < 0.25) {
    for (const t of state.trucks) {
      ctx.beginPath(); ctx.arc(t.x, t.y, 2.2 * inv, 0, Math.PI * 2);
      ctx.fillStyle = t.role === 'ammo' ? '#ffd24a' : '#7dffb2';
      ctx.fill();
      ctx.strokeStyle = '#0b1016'; ctx.lineWidth = 1.1 * inv; ctx.stroke();
    }
  }
  // Left mortars at far zoom: a small team-colour diamond.
  if (z < 0.25) {
    for (const g of state.gear) {
      if (g.dead || g.kind !== 'mortar') continue;
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(Math.PI / 4);
      const s = 3 * inv;
      ctx.fillStyle = TEAM[g.team].main;
      ctx.strokeStyle = '#0b1016'; ctx.lineWidth = 1.2 * inv;
      ctx.fillRect(-s, -s, s * 2, s * 2); ctx.strokeRect(-s, -s, s * 2, s * 2);
      ctx.restore();
    }
  }
  // Squads: a team-colour dot with a dark edge. A selected squad gets a ring.
  for (const u of state.units) {
    if (u.dead || u.radius * z >= 3.6) continue;
    const veh = !!UNIT_TYPES[u.type].vehicle;
    ctx.beginPath();
    // A Stryker ICV shows as a small box at far zoom; a squad shows as a dot.
    if (veh) ctx.rect(u.x - 4.6 * inv, u.y - 3 * inv, 9.2 * inv, 6 * inv);
    else ctx.arc(u.x, u.y, 3.8 * inv, 0, Math.PI * 2);
    ctx.fillStyle = u.type === 'poland_engineer' ? '#ffd24a' : veh ? TEAM[u.team].main : TEAM[u.team].light; ctx.fill();
    ctx.strokeStyle = '#0b1016'; ctx.lineWidth = 1.2 * inv; ctx.stroke();
    if (state.selection.includes(u)) {
      ctx.beginPath(); ctx.arc(u.x, u.y, 6.8 * inv, 0, Math.PI * 2);
      ctx.strokeStyle = TEAM[u.team].ring; ctx.lineWidth = 1.6 * inv; ctx.stroke();
    }
  }
  // Buildings: a team-colour square. The HQ is larger and has a light centre.
  for (const b of state.buildings) {
    if (b.dead || b.radius * z >= 6) continue;
    const half = (b.type === 'hq' ? 6 : 4.5) * inv;
    ctx.fillStyle = TEAM[b.team].main;
    ctx.strokeStyle = '#0b1016'; ctx.lineWidth = 1.4 * inv;
    ctx.beginPath(); ctx.rect(b.x - half, b.y - half, half * 2, half * 2);
    ctx.fill(); ctx.stroke();
    if (b.type === 'hq') {
      ctx.beginPath(); ctx.arc(b.x, b.y, 1.9 * inv, 0, Math.PI * 2);
      ctx.fillStyle = TEAM[b.team].light; ctx.fill();
    }
    if (state.selection.includes(b)) {
      ctx.beginPath(); ctx.arc(b.x, b.y, half * 1.75, 0, Math.PI * 2);
      ctx.strokeStyle = TEAM[b.team].ring; ctx.lineWidth = 1.6 * inv; ctx.stroke();
    }
  }
  ctx.restore();
}

function drawWorldOverlays() {
  drawFarMarkers();

  // FOB build sites: a ring that fills up while an engineer squad builds.
  for (const u of state.units) {
    if (u.dead || !u.order || u.order.type !== 'build') continue;
    const o = u.order;
    const inv = 1 / state.cam.zoom;
    const r = BUILDING_TYPES.fob.radius;
    const p = clamp((o.t || 0) / FOB_BUILD_TIME, 0, 1);
    ctx.save();
    ctx.lineWidth = 2 * inv;
    ctx.strokeStyle = 'rgba(255,210,74,0.45)';
    ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = TEAM[u.team].ring;
    ctx.beginPath(); ctx.arc(o.x, o.y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); ctx.stroke();
    ctx.restore();
  }

  // Placing guide: blue range rings for the build range, yellow farm marks for a FOB.
  if (state.placing) {
    // At far zoom the marks, the ghost and the cursor mark keep a size you can see on screen.
    const far = 1 / state.cam.zoom;
    const type = state.placing;
    ctx.save();
    if (type === 'fob') {
      ctx.setLineDash([8 * far, 8 * far]);
      ctx.strokeStyle = 'rgba(255,210,74,0.85)';
      ctx.fillStyle = 'rgba(255,210,74,0.12)';
      ctx.lineWidth = 1.6 * far;
      for (const f of FARMS) {
        ctx.beginPath(); ctx.rect(f.x - 475, f.y - 105, 950, 210); ctx.fill(); ctx.stroke();
        const s = f.up ? -1 : 1;
        ctx.beginPath(); ctx.rect(f.x - 150, Math.min(f.y + s * 175, f.y + s * 395), 300, 220); ctx.fill(); ctx.stroke();
      }
    } else {
      ctx.setLineDash([10 * far, 10 * far]);
      ctx.strokeStyle = 'rgba(63,169,255,0.16)';
      ctx.lineWidth = 1.5 * far;
      for (const b of state.buildings) {
        if (b.dead || b.team !== 'player') continue;
        ctx.beginPath(); ctx.arc(b.x, b.y, BUILD_RANGE, 0, Math.PI * 2); ctx.stroke();
      }
    }
    ctx.restore();

    const def = BUILDING_TYPES[type];
    const pos = { x: state.mouse.x, y: state.mouse.y };
    const full = type === 'fob' && fobCount('player') + pendingFobs('player') >= MAX_FOBS;
    const ok = canPlaceAt(type, 'player', pos.x, pos.y).ok && state.credits.player >= def.cost && !full;
    const big = far > 1;
    const gr = Math.max(def.radius, 6.5 * far);
    ctx.beginPath(); ctx.arc(pos.x, pos.y, gr, 0, Math.PI * 2);
    ctx.fillStyle = ok ? 'rgba(125,255,178,0.35)' : 'rgba(255,90,90,0.38)';
    ctx.fill();
    ctx.strokeStyle = ok ? '#7dffb2' : '#ff5a5a';
    ctx.lineWidth = (big ? 2 : 2.5) * far;
    ctx.stroke();
    ctx.save();
    ctx.setLineDash(big ? [5 * far, 5 * far] : [6, 6]);
    ctx.beginPath(); ctx.arc(pos.x, pos.y, big ? gr + 3 * far : def.radius + 6, 0, Math.PI * 2);
    ctx.strokeStyle = ok ? 'rgba(125,255,178,0.6)' : 'rgba(255,90,90,0.6)';
    ctx.lineWidth = 1.5 * far;
    ctx.stroke();
    ctx.restore();
  }

  // Target highlight under the cursor.
  const hov = state.hoverEnemy;
  if (hov && !hov.dead) {
    const hz = state.cam.zoom;
    ctx.strokeStyle = 'rgba(255,90,90,0.9)';
    ctx.lineWidth = 2 / hz;
    ctx.beginPath(); ctx.arc(hov.x, hov.y, Math.max(hov.radius + 7, 15 / hz), 0, Math.PI * 2); ctx.stroke();
  }

  const z = state.cam.zoom, inv = 1 / z;

  // Rally marker: where new squads walk to. A set rally point is always marked; the default
  // rally (the HQ) is marked while the HQ is selected. At far zoom it keeps a size you can see.
  const hqSelected = state.selection.some(e => !e.dead && e.kind === 'building' && e.team === 'player' && e.type === 'hq');
  if (state.rally || hqSelected) {
    const r = getRally('player');
    if (r) {
      const rr = Math.max(16, 9 * inv), lw = Math.max(2, 1.6 * inv);
      const dash = Math.max(5, 3 * inv), dot = Math.max(4, 2.2 * inv), alpha = state.rally ? 0.75 : 0.9;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.setLineDash([dash, dash]);
      ctx.strokeStyle = '#ffd24a';
      ctx.lineWidth = lw;
      ctx.beginPath(); ctx.arc(r.x, r.y, rr, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = alpha;
      ctx.beginPath(); ctx.arc(r.x, r.y, dot, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd24a'; ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  // Focus target of the selected squads: red corner marks on the enemy squad they all shoot at.
  const focusSet = new Set();
  for (const e of state.selection) {
    if (e.dead || e.kind !== 'unit' || e.team !== 'player' || !e.focus || e.focus.dead) continue;
    focusSet.add(e.focus);
  }
  ctx.strokeStyle = 'rgba(255,120,120,0.95)';
  ctx.lineWidth = 1.6 * inv;
  for (const f of focusSet) {
    const r = Math.max(f.radius + 5, 13 * inv), c = r * 0.45;
    ctx.beginPath();
    ctx.moveTo(f.x - r, f.y - r + c); ctx.lineTo(f.x - r, f.y - r); ctx.lineTo(f.x - r + c, f.y - r);
    ctx.moveTo(f.x + r - c, f.y - r); ctx.lineTo(f.x + r, f.y - r); ctx.lineTo(f.x + r, f.y - r + c);
    ctx.moveTo(f.x + r, f.y + r - c); ctx.lineTo(f.x + r, f.y + r); ctx.lineTo(f.x + r - c, f.y + r);
    ctx.moveTo(f.x - r + c, f.y + r); ctx.lineTo(f.x - r, f.y + r); ctx.lineTo(f.x - r, f.y + r - c);
    ctx.stroke();
  }

  // Health bars. At far zoom they keep a size you can see.
  for (const b of state.buildings) {
    if (b.dead) continue;
    const farBar = b.radius * z < 6;
    if (b.hp < b.maxHp || state.selection.includes(b)) {
      const w = Math.max(30, b.radius * 2.2, farBar ? 26 * inv : 0);
      const y = farBar ? b.y - (b.type === 'hq' ? 16 : 13) * inv : b.y - b.radius - 14;
      drawHealthBar(b.x, y, w, b.hp, b.maxHp, TEAM[b.team].main, farBar ? 3.2 * inv : 4);
    }
    // FOB ammo store: a thin bar under the FOB. Amber is ammo, red is an empty store.
    // At far zoom the bar keeps a size you can see, like the far-zoom health bar.
    if (b.type === 'fob' && typeof b.ammo === 'number') {
      const share = clamp(b.ammo / (BUILDING_TYPES.fob.ammoCap || 1), 0, 1);
      if (!farBar || share < 0.999 || state.selection.includes(b)) {
        const w = farBar ? 18 * inv : Math.max(24, b.radius * 1.8);
        const y = farBar ? b.y + 7.5 * inv : b.y + b.radius + 7;
        const h = farBar ? 2.6 * inv : 3, pad = farBar ? 1 * inv : 1;
        ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(b.x - w / 2 - pad, y - pad, w + pad * 2, h + pad * 2);
        ctx.fillStyle = share <= 0.005 ? 'rgba(255,122,122,0.6)' : share < 0.3 ? '#ffb347' : '#ffd24a';
        ctx.fillRect(b.x - w / 2, y, share <= 0.005 ? w : w * share, h);
      }
    }
    if (b.type === 'hq') {
      const prod = state.prod[b.team];
      const def = prod && prod.queue.length ? UNIT_TYPES[prod.queue[0]] : null;
      if (def) {
        const w = farBar ? 26 * inv : Math.max(36, b.radius * 2.2);
        const y = farBar ? b.y - 22 * inv : b.y - b.radius - 22;
        const h = farBar ? 3 * inv : 3, pad = farBar ? 1 * inv : 1;
        ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(b.x - w / 2 - pad, y - pad, w + pad * 2, h + pad * 2);
        ctx.fillStyle = TEAM[b.team].light;
        ctx.fillRect(b.x - w / 2, y, w * clamp(prod.timer / def.time, 0, 1), h);
      }
    }
  }
  for (const u of state.units) {
    if (u.dead) continue;
    const farBar = u.radius * z < 3.6;
    if (u.hp < u.maxHp || state.selection.includes(u)) {
      const w = Math.max(22, u.radius * 2.2, farBar ? 18 * inv : 0);
      const y = farBar ? u.y - 9 * inv : u.y - u.radius - 11;
      drawHealthBar(u.x, y, w, u.hp, u.maxHp, TEAM[u.team].main, farBar ? 3 * inv : 4);
    }
    // Squad ammo: a thin amber bar under the squad when it has used ammo. Red is an empty load.
    // At far zoom the bar sits under the dot and keeps a size you can see.
    const cap = squadAmmoMax(u);
    if (u.ammo < cap) {
      const share = clamp(u.ammo / cap, 0, 1);
      const w = farBar ? 14 * inv : 22, y = farBar ? u.y + 5.6 * inv : u.y + u.radius + 8;
      const h = farBar ? 2.4 * inv : 3, pad = farBar ? 1 * inv : 1;
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(u.x - w / 2 - pad, y - pad, w + pad * 2, h + pad * 2);
      ctx.fillStyle = share <= 0.005 ? 'rgba(255,122,122,0.6)' : share < 0.25 ? '#ffb347' : '#ffd24a';
      ctx.fillRect(u.x - w / 2, y, share <= 0.005 ? w : w * share, h);
    }
  }
}

function drawMinimap() {
  const W = mini.width, H = mini.height;
  const sx = W / WORLD_W, sy = H / WORLD_H;
  mctx.drawImage(getMiniTerrain(), 0, 0, W, H);

  for (const b of state.buildings) {
    if (b.dead) continue;
    const s = b.type === 'hq' ? 7 : 4.5;
    mctx.fillStyle = TEAM[b.team].main;
    mctx.fillRect(b.x * sx - s / 2, b.y * sy - s / 2, s, s);
  }
  for (const u of state.units) {
    if (u.dead) continue;
    mctx.fillStyle = TEAM[u.team].light;
    mctx.fillRect(u.x * sx - 1.2, u.y * sy - 1.2, 2.4, 2.4);
  }

  // Player rally point, when it is not the HQ: a small amber ring.
  if (state.rally) {
    const r = getRally('player');
    if (r) {
      mctx.strokeStyle = '#ffd24a'; mctx.lineWidth = 1.5;
      mctx.beginPath(); mctx.arc(r.x * sx, r.y * sy, 4, 0, Math.PI * 2); mctx.stroke();
    }
  }

  // Pings for base attacks and squad losses: a ring that fades out.
  for (const p of state.pings) {
    const k = p.t / 2.5;
    mctx.globalAlpha = 1 - k;
    mctx.beginPath();
    mctx.arc(p.x * sx, p.y * sy, 3 + k * 11, 0, Math.PI * 2);
    mctx.strokeStyle = p.color;
    mctx.lineWidth = 2;
    mctx.stroke();
    mctx.globalAlpha = 1;
  }

  const cam = state.cam;
  mctx.strokeStyle = 'rgba(255,255,255,0.85)';
  mctx.lineWidth = 1;
  mctx.strokeRect(cam.x * sx, cam.y * sy, (canvas.clientWidth / cam.zoom) * sx, (canvas.clientHeight / cam.zoom) * sy);
}

/* ===================== Main render ===================== */
function render() {
  const dpr = state.dpr;
  const vw = canvas.clientWidth, vh = canvas.clientHeight;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (view3D) ctx.clearRect(0, 0, vw, vh);
  else { ctx.fillStyle = '#070a0d'; ctx.fillRect(0, 0, vw, vh); }

  const cam = state.cam;
  ctx.save();
  ctx.translate(-cam.x * cam.zoom, -cam.y * cam.zoom);
  ctx.scale(cam.zoom, cam.zoom);

  if (!view3D) drawGround();

  // Selection rings (under the entities).
  if (!view3D) for (const e of state.selection) {
    if (e.dead) continue;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.radius + (e.kind === 'building' ? 9 : (e.kind === 'soldier' ? 5 : 6)), 0, Math.PI * 2);
    ctx.strokeStyle = TEAM[e.team].ring;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  if (!view3D) {
    for (const b of state.buildings) if (!b.dead) drawBuilding(b);
    for (const u of state.units) if (!u.dead) drawUnit(u);
    drawGear();
    drawTrucks();
  }
  drawProjectiles();
  if (settings.effects) { drawParticles(); drawMarkers(); }
  drawWorldOverlays();
  ctx.restore();

  // Selection box (screen space).
  const m = state.mouse;
  if (m.down && m.dragging && !state.placing) {
    const x = Math.min(m.dragStart.sx, m.sx), y = Math.min(m.dragStart.sy, m.sy);
    const w = Math.abs(m.sx - m.dragStart.sx), h = Math.abs(m.sy - m.dragStart.sy);
    ctx.fillStyle = 'rgba(125,255,178,0.08)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(125,255,178,0.85)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w, h);
  }

  if (screen === 'game' && state.paused && !state.over) {
    ctx.fillStyle = 'rgba(4,7,10,0.45)';
    ctx.fillRect(0, 0, vw, vh);
    ctx.fillStyle = '#e8eef5';
    ctx.font = '700 34px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', vw / 2, vh / 2);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = '#9fb3c7';
    ctx.fillText(pauseContinueText(), vw / 2, vh / 2 + 28);
    ctx.textAlign = 'left';
  }

  drawMinimap();
}

/* ===================== HUD ===================== */
const hudButtons = [];
let mergeBtn = null;
let splitBtn = null;
let mortarBtn = null;

function setText(el, text) {
  if (el.textContent !== text) el.textContent = text;
}

function selectAllArmy() {
  if (!state || screen !== 'game' || state.over || state.paused) return;
  const army = state.units.filter(u => !u.dead && u.team === 'player');
  if (!army.length) { toast('No squads yet'); return; }
  state.selection = army;
}

function homeToHq() {
  if (!state || screen !== 'game') return;
  const hq = state.buildings.find(b => !b.dead && b.team === 'player' && b.type === 'hq');
  if (hq) centerOn(hq.x, hq.y);
}

function buildHud() {
  const unitBar = document.getElementById('unitButtons');
  const buildBar = document.getElementById('buildButtons');
  if (unitBar) {
  const allBtn = document.createElement('button');
  allBtn.type = 'button';
  allBtn.className = 'gbtn';
  allBtn.title = 'Select all your squads';
  allBtn.innerHTML = '<span class="hot">Q</span><span class="bname">All squads</span><span class="bsub">Select army</span>';
  allBtn.addEventListener('click', ev => { ev.stopPropagation(); selectAllArmy(); allBtn.blur(); });
  for (const [type, key] of [['poland_rifle', '1'], ['poland_engineer', '2'], ['poland_mortar_lr', '3'], ['poland_mortar_lmp', '4'], ['poland_mortar_lmpm', '5'], ['poland_mortar_lm60c', '6'], ['poland_mortar_lm60d', '7'], ['poland_mortar_m98', '8'], ['poland_mortar_wz38', '9'], ['poland_mortar_2b11', '0']]) {
    const def = UNIT_TYPES[type];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gbtn';
    btn.dataset.type = type;
    btn.dataset.kind = 'unit';
    btn.title = def.desc;
    btn.innerHTML = '<span class="hot">' + key + '</span><span class="bname">' + (def.icon ? '<img class="bicon" src="' + def.icon + '" alt="">' : '') + (def.short || def.name) + '</span><span class="bcost">\u25c6 ' + def.cost + ' <i class="bmp">\u00b7 ' + def.mp + ' MP</i></span><span class="bsub bstatus"></span><span class="bprog"><i></i></span>';
    btn.addEventListener('click', ev => { ev.stopPropagation(); queueUnit(type); btn.blur(); });
    unitBar.appendChild(btn);
    hudButtons.push(btn);
  }
  unitBar.appendChild(allBtn);
  mergeBtn = document.createElement('button');
  mergeBtn.type = 'button';
  mergeBtn.className = 'gbtn';
  mergeBtn.title = 'Merge the selected squads into one. The squads must stand close together.';
  mergeBtn.innerHTML = '<span class="hot">M</span><span class="bname">Merge</span><span class="bsub">Join squads</span>';
  mergeBtn.addEventListener('click', ev => { ev.stopPropagation(); mergeSelectedSquads(); mergeBtn.blur(); });
  unitBar.appendChild(mergeBtn);
  splitBtn = document.createElement('button');
  splitBtn.type = 'button';
  splitBtn.className = 'gbtn';
  splitBtn.title = 'Split the selected squad in half, or make a new squad from the selected soldiers.';
  splitBtn.innerHTML = '<span class="hot">V</span><span class="bname">Split</span><span class="bsub">Make new squad</span>';
  splitBtn.addEventListener('click', ev => { ev.stopPropagation(); splitSelectedSquads(); splitBtn.blur(); });
  unitBar.appendChild(splitBtn);
  let reinforceBtn = document.createElement('button');
  reinforceBtn.type = 'button';
  reinforceBtn.className = 'gbtn';
  reinforceBtn.title = 'Fill empty slots in the selected squad with new men. Each man costs 1 MP.';
  reinforceBtn.innerHTML = '<span class="hot">R</span><span class="bname">Reinforce</span><span class="bsub">Fill slots</span>';
  reinforceBtn.addEventListener('click', ev => { ev.stopPropagation(); reinforceSelectedSquads(); reinforceBtn.blur(); });
  unitBar.appendChild(reinforceBtn);
  mortarBtn = document.createElement('button');
  mortarBtn.type = 'button';
  mortarBtn.className = 'gbtn';
  mortarBtn.title = 'Leave the mortar on the ground so the squad fights on foot. A squad that keeps its mortar packs it up to move and sets it up when it stops. Move a mortar squad to its left mortar to take it again.';
  mortarBtn.innerHTML = '<span class="hot">L</span><span class="bname">Mortar</span><span class="bsub">Leave / take</span>';
  mortarBtn.addEventListener('click', ev => { ev.stopPropagation(); toggleMortarEquipment(); mortarBtn.blur(); });
  unitBar.appendChild(mortarBtn);
  }  // end if (unitBar)
  // FOB button removed from UI; F key still toggles FOB placement.
}

function selectionText() {
  const sel = state.selection.filter(e => !e.dead);
  if (!sel.length) return 'Nothing selected';
  if (sel.length > 1) {
    const men = sel.reduce((n, e) => n + (e.kind === 'unit' ? aliveMembers(e) : (e.kind === 'soldier' ? 1 : 0)), 0);
    return sel.length + ' selected' + (men ? '  \u00b7  Men ' + men : '');
  }
  const e = sel[0];
  if (e.kind === 'soldier') {
    const r = ROLES[e.role];
    const squad = e.squad;
    let weapon = r.weapon;
    if (e.role === 'm_gunner' && squad && squad.hasMortar && UNIT_TYPES[squad.type].mortarName) weapon = UNIT_TYPES[squad.type].mortarName;
    let s = r.name + (weapon ? '  \u00b7  ' + weapon : '');
    if (e.parts) s += '  \u00b7  ' + bodyText(e);
    else s += '  \u00b7  HP ' + Math.max(0, Math.ceil(e.hp)) + '/' + e.maxHp;
    s += '  \u00b7  Ammo ' + memberAmmo(e) + '/' + r.ammo + '  \u00b7  ' + (e.reload > 0 ? 'Reloading' : 'Mag ' + e.mag + '/' + magSizeOf(r));
    const eg = gunOf(r);
    if (eg) s += '  \u00b7  ' + eg.calibers[0];
    if (e.parts) {
      if (e.treat > 0) s += '  \u00b7  First aid ' + Math.max(0, e.treat).toFixed(1) + ' s';
      else if (isBleeding(e)) s += '  \u00b7  Bleeding';
    }
    if (e.suppressed > 0) s += '  \u00b7  Pinned';
    const ot = e.order ? e.order.type : '';
    s += '  \u00b7  ' + (squad && squad.fallback > 0 ? 'Falling back'
      : ot === 'move' ? 'Moving' : ot === 'attackMove' ? 'Attack-move' : ot === 'attack' ? 'Attacking' : ot === 'rearm' ? 'Rearming' : 'Holding');
    if (squad) s += '  \u00b7  Squad ' + aliveMembers(squad) + '/' + squad.members.length;
    return s;
  }
  const def = e.kind === 'unit' ? UNIT_TYPES[e.type] : BUILDING_TYPES[e.type];
  let s = def.name;
  if (e.kind === 'building' || def.vehicle) s += '  \u00b7  HP ' + Math.max(0, Math.ceil(e.hp)) + '/' + e.maxHp;
  if (e.kind === 'unit') {
    s += '  \u00b7  ' + (def.vehicle ? 'Crew ' : 'Men ') + aliveMembers(e) + '/' + e.members.length;
    if (!def.vehicle) {
      let hurt = 0, broken = 0;
      for (const m of e.members) {
        if (m.dead) continue;
        let any = false;
        for (const key of BODY_PART_KEYS) {
          const st = partState(m, key);
          if (st === 2) { broken++; any = true; } else if (st === 1) any = true;
        }
        if (any) hurt++;
      }
      s += '  \u00b7  Hurt ' + hurt + '  \u00b7  Broken parts ' + broken;
    }
    s += '  \u00b7  Ammo ' + e.ammo + '/' + squadAmmoMax(e);
    if (!def.vehicle && squadPinned(e)) s += '  \u00b7  Pinned';
    if (isMortarSquad(e)) s += '  \u00b7  ' + (!e.hasMortar ? 'Mortar left' : (e.mortarSetup ? 'Mortar set up' : 'Mortar carried'));
    const ot = e.order ? e.order.type : '';
    s += '  \u00b7  ' + (e.fallback > 0 ? 'Falling back ' + Math.ceil(e.fallback) + ' s'
      : ot === 'move' ? 'Moving' : ot === 'attackMove' ? 'Attack-move' : ot === 'attack' ? 'Attacking' : ot === 'rearm' ? 'Rearming' : ot === 'build' ? 'Building FOB ' + Math.max(0, FOB_BUILD_TIME - (e.order.t || 0)).toFixed(0) + 's' : 'Holding');
  }
  if (e.kind === 'building' && typeof def.income === 'number') s += '  \u00b7  +' + def.income + '/s';
  if (e.kind === 'building' && typeof def.ammoCap === 'number') s += '  \u00b7  Ammo ' + Math.floor(e.ammo) + '/' + def.ammoCap;
  if (e.kind === 'building' && e.type === 'hq' && e.team === 'player') {
    s += '  \u00b7  Rally: ' + rallyLabel();
    const prod = state.prod.player;
    if (prod.queue.length) {
      const t = UNIT_TYPES[prod.queue[0]];
      s += '  \u00b7  Order: ' + t.name + ' (' + Math.max(0, t.time - prod.timer).toFixed(1) + 's)';
      if (prod.queue.length > 1) s += '  \u00b7  Queue: ' + prod.queue.map(q => UNIT_TYPES[q].name).join(', ');
    }
  }
  if (e.kind === 'building' && e.type === 'hq' && e.team === 'enemy') s = 'ENEMY ' + s + '  \u00b7  Destroy it to win';
  else if (e.team === 'enemy') s = 'ENEMY ' + s;
  return s;
}

function pauseContinueText() {
  return isTouch() ? 'Tap Pause or tap the screen to continue' : 'Press P or click Pause to continue';
}

function togglePause() {
  if (!state || state.over) return;
  state.paused = !state.paused;
  state.keys = {};
  state.mouse.down = false;
  state.mouse.dragging = false;
  touch = null;
}

function updateHud() {
  setText(els.pauseBtn, state.paused ? 'Resume' : 'Pause');
  els.pauseBtn.classList.toggle('on', state.paused);
  setText(els.credits, String(Math.floor(state.credits.player)));
  setText(els.income, '+' + Math.round(incomeRate('player')) + '/s');
  setText(els.manpower, String(Math.floor(state.manpower.player)));
  setText(els.ammo, String(Math.floor(ammoStore('player'))));
  setText(els.army, countArmy('player') + '/' + MAX_PLAYER_UNITS);
  setText(els.selinfo, selectionText());
  els.goalbar.classList.toggle('hidden', !!state.over);
  setText(els.matchInfo, FACTIONS[state.factions.player].name + ' vs ' + FACTIONS[state.factions.enemy].name);
  for (const btn of hudButtons) {
    const type = btn.dataset.type;
    if (btn.dataset.kind === 'unit') btn.classList.toggle('unavailable', !unitAvailable(type, state.date));
    const cost = btn.dataset.kind === 'unit' ? UNIT_TYPES[type].cost : BUILDING_TYPES[type].cost;
    const mp = btn.dataset.kind === 'unit' ? UNIT_TYPES[type].mp : 0;
    btn.classList.toggle('unaffordable', state.credits.player < cost || state.manpower.player < mp);
    btn.classList.toggle('active', state.placing === type);
    // Unit buttons show the training status: the time left for the first squad, the queue size
    // and a progress bar along the bottom edge.
    if (btn.dataset.kind === 'unit') {
      const q = state.prod.player.queue, first = q.length ? q[0] : null;
      if (type === 'poland_engineer') {
        let n = q.filter(x => x === 'poland_engineer').length;
        for (const u of state.units) if (!u.dead && u.team === 'player' && u.type === 'poland_engineer') n++;
        if (n >= MAX_ENGINEERS) btn.classList.add('unaffordable');
      }
      const bar = btn.querySelector('.bprog');
      bar.style.display = first ? 'block' : 'none';
      if (first) bar.firstChild.style.width = (clamp(state.prod.player.timer / UNIT_TYPES[first].time, 0, 1) * 100).toFixed(0) + '%';
      setText(btn.querySelector('.bstatus'), first ? (q.length > 1 ? 'Training \u00d7' + q.length : 'Training ' + Math.max(0, UNIT_TYPES[first].time - state.prod.player.timer).toFixed(1) + 's') : '');
    }
  }
  if (mergeBtn) mergeBtn.classList.toggle('unaffordable', !canMerge());
  if (splitBtn) splitBtn.classList.toggle('unaffordable', !canSplit());
  if (mortarBtn) {
    const leave = canLeaveMortar(), take = !leave && canTakeMortar();
    setText(mortarBtn.querySelector('.bname'), leave ? 'Leave mortar' : take ? 'Take mortar' : 'Mortar');
    setText(mortarBtn.querySelector('.bsub'), leave ? 'Fight on foot' : take ? 'Pick it up' : 'Leave / take');
    mortarBtn.classList.toggle('unaffordable', !leave && !take);
  }
  canvas.style.cursor = state.placing ? 'crosshair' : 'default';
  syncZoomSlider();
}

/* ===================== Input ===================== */
function assignMove(units, wx, wy, type) {
  cancelBuilds(units);
  const n = units.length;
  const cols = Math.ceil(Math.sqrt(n));
  const rows = Math.ceil(n / cols);
  units.forEach((u, i) => {
    const cx = i % cols, cy = Math.floor(i / cols);
    const ox = (cx - (cols - 1) / 2) * 28;
    const oy = (cy - (rows - 1) / 2) * 28;
    u.order = {
      type: type || 'move',
      x: clamp(wx + ox, 20, WORLD_W - 20),
      y: clamp(wy + oy, 20, WORLD_H - 20),
    };
    u.target = null;
    u.autoTarget = false;
    u.fallback = 0; // a new order cancels a fallback
  });
}

// attackMove is true for an attack-move: the squads fight everything on the way to the point.
function commandAt(wx, wy, attackMove) {
  if (state.over || state.paused) return;
  const own = state.selection.filter(e => !e.dead && e.team === 'player');
  const units = own.filter(e => e.kind === 'unit');
  const soldiers = own.filter(e => e.kind === 'soldier');
  const target = pickEntityAt(wx, wy, 'enemy');
  if (units.length || soldiers.length) {
    if (target) {
      cancelBuilds(units);
      for (const u of units) { u.order = { type: 'attack', target }; u.target = target; u.autoTarget = false; u.fallback = 0; }
      for (const m of soldiers) { m.order = { type: 'attack', target }; m.target = target; m.autoTarget = false; }
      addMarker(target.x, target.y, '#ff5a5a');
    } else {
      if (units.length) assignMove(units, wx, wy, attackMove ? 'attackMove' : 'move');
      // assignMove cancels a FOB build and gives the money back.
      if (soldiers.length) {
        const n = soldiers.length;
        const cols = Math.ceil(Math.sqrt(n));
        const rows = Math.ceil(n / cols);
        soldiers.forEach((m, i) => {
          const cx = i % cols, cy = Math.floor(i / cols);
          const ox = (cx - (cols - 1) / 2) * 12;
          const oy = (cy - (rows - 1) / 2) * 12;
          m.order = {
            type: attackMove ? 'attackMove' : 'move',
            x: clamp(wx + ox, 20, WORLD_W - 20),
            y: clamp(wy + oy, 20, WORLD_H - 20),
          };
          m.target = null;
          m.autoTarget = false;
        });
      }
      addMarker(wx, wy, attackMove ? '#ffb347' : '#7dffb2');
    }
    sfxOrder();
  } else if (own.some(e => e.kind === 'building' && e.type === 'hq')) {
    // HQ selected: right-click sets the rally point. A FOB or the HQ itself can be the target.
    const hitOwn = (type) => state.buildings.find(b => !b.dead && b.team === 'player' && b.type === type
      && Math.hypot(b.x - wx, b.y - wy) <= b.radius + 8);
    const hq = hitOwn('hq');
    const fob = hitOwn('fob');
    if (hq) {
      state.rally = null;
      addMarker(hq.x, hq.y, '#ffd24a');
      toast('Rally point: HQ');
    } else if (fob) {
      state.rally = { fobId: fob.id };
      addMarker(fob.x, fob.y, '#ffd24a');
      toast('Rally point: FOB');
    } else {
      state.rally = { x: clamp(wx, 20, WORLD_W - 20), y: clamp(wy, 20, WORLD_H - 20) };
      addMarker(wx, wy, '#ffd24a');
      toast('Rally point set');
    }
  }
}

function clickSelect(sx, sy, shift) {
  const w = screenToWorld(sx, sy);
  const ent = pickEntityAt(w.x, w.y, null);
  if (!ent) { if (!shift) state.selection = []; return; }
  if (shift && ent.team === 'player' && (ent.kind === 'unit' || ent.kind === 'soldier')) {
    const i = state.selection.indexOf(ent);
    if (i >= 0) state.selection.splice(i, 1); else state.selection.push(ent);
    return;
  }
  state.selection = [ent];
}

function boxSelect(s1, s2, shift) {
  const a = screenToWorld(Math.min(s1.sx, s2.sx), Math.min(s1.sy, s2.sy));
  const b = screenToWorld(Math.max(s1.sx, s2.sx), Math.max(s1.sy, s2.sy));
  const found = state.units.filter(u => !u.dead && u.team === 'player'
    && u.x >= a.x && u.x <= b.x && u.y >= a.y && u.y <= b.y);
  if (shift) {
    for (const e of found) if (!state.selection.includes(e)) state.selection.push(e);
  } else {
    state.selection = found;
  }
}

function onMouseDown(e) {
  if (!state || screen !== 'game' || state.over || state.paused) return;
  if (e.button === 0) {
    if (state.placing) {
      const w = screenToWorld(e.clientX, e.clientY);
      tryPlace(w.x, w.y);
      return;
    }
    state.mouse.down = true;
    state.mouse.dragStart = { sx: e.clientX, sy: e.clientY };
    state.mouse.dragging = false;
  } else if (e.button === 2) {
    if (state.placing) { state.placing = null; return; }
    const w = screenToWorld(e.clientX, e.clientY);
    commandAt(w.x, w.y, e.ctrlKey || e.metaKey);
  }
}

function onMouseMove(e) {
  if (!state || screen !== 'game') return;
  state.mouse.sx = e.clientX;
  state.mouse.sy = e.clientY;
  const w = screenToWorld(e.clientX, e.clientY);
  state.mouse.x = w.x;
  state.mouse.y = w.y;
  if (state.mouse.down && !state.placing) {
    const s = state.mouse.dragStart;
    if (Math.hypot(e.clientX - s.sx, e.clientY - s.sy) > 6) state.mouse.dragging = true;
  }
  if (state.miniDrag) miniMove(e);
  state.hoverEnemy = (!state.placing && !state.over) ? pickEntityAt(w.x, w.y, 'enemy') : null;
}

function onMouseUp(e) {
  if (!state || screen !== 'game') return;
  if (e.button === 0) state.miniDrag = false;
  if (!state.mouse.down) return;
  const wasDragging = state.mouse.dragging;
  state.mouse.down = false;
  state.mouse.dragging = false;
  if (e.button !== 0 || state.placing || state.paused || state.over) return;
  if (wasDragging) boxSelect(state.mouse.dragStart, { sx: e.clientX, sy: e.clientY }, e.shiftKey);
  else clickSelect(e.clientX, e.clientY, e.shiftKey);
}

// attackMove is true on a long press: the tap becomes an attack-move on the ground.
function tapAt(sx, sy, attackMove) {
  const w = screenToWorld(sx, sy);
  const ent = pickEntityAt(w.x, w.y, null);
  const own = state.selection.filter(e => !e.dead && e.team === 'player');
  if (ent && ent.team === 'player') {
    // HQ selected, tap own FOB: make the FOB the rally point.
    if (ent.kind === 'building' && ent.type === 'fob' && own.some(e => e.kind === 'building' && e.type === 'hq')) {
      commandAt(w.x, w.y);
      return;
    }
    state.selection = [ent];
    return;
  }
  if (own.length) {
    const canCommand = own.some(e => e.kind === 'unit') || own.some(e => e.kind === 'soldier') || own.some(e => e.kind === 'building' && e.type === 'hq');
    if (canCommand) { commandAt(w.x, w.y, attackMove); return; }
  }
  state.selection = [];
}

function touchPoint(t) { return { sx: t.clientX, sy: t.clientY }; }

function setPointer(sx, sy) {
  state.mouse.sx = sx;
  state.mouse.sy = sy;
  const w = screenToWorld(sx, sy);
  state.mouse.x = w.x;
  state.mouse.y = w.y;
}

function twoInfo(touches) {
  const a = touchPoint(touches[0]), b = touchPoint(touches[1]);
  const mid = { sx: (a.sx + b.sx) / 2, sy: (a.sy + b.sy) / 2 };
  return {
    mode: 'two',
    dist: Math.max(1, Math.hypot(a.sx - b.sx, a.sy - b.sy)),
    mid: { sx: mid.sx, sy: mid.sy },
    startMid: { sx: mid.sx, sy: mid.sy },
    zoom: state.cam.zoom,
    startTime: performance.now(),
    lastDist: Math.max(1, Math.hypot(a.sx - b.sx, a.sy - b.sy)),
  };
}

function onTouchStart(e) {
  if (!state || screen !== 'game' || state.over) return;
  if (state.paused) { state.paused = false; return; }
  e.preventDefault();
  if (e.touches.length >= 2) {
    touch = twoInfo(e.touches);
    state.mouse.down = false;
    state.mouse.dragging = false;
    return;
  }
  const p = touchPoint(e.touches[0]);
  setPointer(p.sx, p.sy);
  if (state.placing) { tryPlace(state.mouse.x, state.mouse.y); touch = null; state.mouse.down = false; return; }
  touch = { mode: 'pan', start: p, last: p, moved: false, startTime: performance.now(), totalMove: 0 };
}

function onTouchMove(e) {
  if (!state || screen !== 'game') return;
  e.preventDefault();
  if (touch && touch.mode === 'two') {
    if (e.touches.length < 2) return;
    const a = touchPoint(e.touches[0]), b = touchPoint(e.touches[1]);
    const mid = { sx: (a.sx + b.sx) / 2, sy: (a.sy + b.sy) / 2 };
    const d = Math.max(1, Math.hypot(a.sx - b.sx, a.sy - b.sy));
    touch.lastDist = d;
    const before = screenToWorld(mid.sx, mid.sy);
    state.cam.zoom = clamp(touch.zoom * d / touch.dist, zoomMin(), zoomMax());
    const after = screenToWorld(mid.sx, mid.sy);
    state.cam.x += before.x - after.x;
    state.cam.y += before.y - after.y;
    clampCam();
    touch.mid = mid;
    setPointer(mid.sx, mid.sy);
    const moved = Math.hypot(mid.sx - touch.startMid.sx, mid.sy - touch.startMid.sy) > 12;
    state.mouse.down = moved;
    state.mouse.dragging = moved;
    if (moved) state.mouse.dragStart = { sx: touch.startMid.sx, sy: touch.startMid.sy };
    return;
  }
  if (!touch || touch.mode !== 'pan' || e.touches.length !== 1) return;
  const p = touchPoint(e.touches[0]);
  if (!touch.moved) {
    const dist = Math.hypot(p.sx - touch.start.sx, p.sy - touch.start.sy);
    touch.totalMove = Math.max(touch.totalMove || 0, dist);
    if (dist <= 12) return;
    if (performance.now() - touch.startTime < 130 && dist < 26) return;
    touch.moved = true;
    touch.last = touch.start;
  }
  const z = state.cam.zoom, s = settings.invertPan ? -1 : 1;
  const sens = settings.sensitivity || 1;
  state.cam.x += s * (p.sx - touch.last.sx) / z * sens;
  state.cam.y += s * (p.sy - touch.last.sy) / z * sens;
  clampCam();
  touch.last = p;
  setPointer(p.sx, p.sy);
}

function onTouchEnd(e) {
  if (!state || screen !== 'game') return;
  e.preventDefault();
  if (e.touches.length >= 2) {
    touch = twoInfo(e.touches);
    state.mouse.down = false;
    state.mouse.dragging = false;
    return;
  }
  if (touch && touch.mode === 'two') {
    const m = touch.mid, s = touch.startMid;
    const dragged = Math.hypot(m.sx - s.sx, m.sy - s.sy) > 12;
    const zoomed = touch.lastDist && Math.abs(touch.lastDist / touch.dist - 1) > 0.08;
    state.mouse.down = false;
    state.mouse.dragging = false;
    if (dragged && !zoomed && !state.placing && !state.paused && !state.over) boxSelect(s, m, false);
    if (e.touches.length === 1) {
      const pp = touchPoint(e.touches[0]);
      setPointer(pp.sx, pp.sy);
      touch = { mode: 'pan', start: pp, last: pp, moved: true, startTime: performance.now(), totalMove: 0 };
    } else {
      touch = null;
    }
    return;
  }
  const p = e.changedTouches[0];
  const wasTap = touch && touch.mode === 'pan' && !touch.moved && (touch.totalMove || 0) < 40;
  const held = touch && touch.startTime ? performance.now() - touch.startTime : 0;
  touch = e.touches.length === 1 ? { mode: 'idle' } : null;
  state.mouse.down = false;
  state.mouse.dragging = false;
  if (!p || state.placing || state.paused || state.over) return;
  if (wasTap) tapAt(p.clientX, p.clientY, held > 450);
}

const ZOOM_IN_SPAN = 5;
function zoomMin() { return Math.min(window.innerWidth / WORLD_W, window.innerHeight / WORLD_H); }
function zoomMax() { return Math.max(window.innerWidth, window.innerHeight) / ZOOM_IN_SPAN; }
function zoomFromSlider(v) {
  const lo = zoomMin(), hi = zoomMax();
  return lo * Math.pow(hi / lo, clamp(v, 0, 1000) / 1000);
}
function zoomToSlider(z) {
  const lo = zoomMin(), hi = zoomMax();
  return Math.round(1000 * Math.log(clamp(z, lo, hi) / lo) / Math.log(hi / lo));
}
function syncZoomSlider() {
  if (!els.zoomSlider) return;
  const v = zoomToSlider(state.cam.zoom);
  if (Math.abs(parseFloat(els.zoomSlider.value) - v) > 1) els.zoomSlider.value = String(v);
}
function setZoomAround(z, sx, sy) {
  if (!state) return;
  z = clamp(z, zoomMin(), zoomMax());
  const before = screenToWorld(sx, sy);
  state.cam.zoom = z;
  const after = screenToWorld(sx, sy);
  state.cam.x += before.x - after.x;
  state.cam.y += before.y - after.y;
  clampCam();
  syncZoomSlider();
}
function onWheel(e) {
  if (!state || screen !== 'game' || state.over) return;
  e.preventDefault();
  setZoomAround(state.cam.zoom * (e.deltaY < 0 ? 1.1 : 0.9), e.clientX, e.clientY);
}

function onKeyDown(e) {
  if (!state) return;
  if (screen !== 'game') {
    if (e.code === 'Escape' && !e.repeat) goBack();
    return;
  }
  if (e.code === 'KeyA' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    if (!e.repeat && !state.over && !state.paused) selectAllArmy();
    return;
  }
  state.keys[e.code] = true;
  if (e.repeat) return;
  if (e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'ArrowLeft' || e.code === 'ArrowRight' || e.code === 'Space') e.preventDefault();
  if (e.code === 'Home') { e.preventDefault(); homeToHq(); return; }
  if (state.over) return;
  if (state.paused && e.code !== 'KeyP' && e.code !== 'Escape') return;
  if (e.code === 'Digit1') queueUnit('poland_rifle');
  else if (e.code === 'Digit2') queueUnit('poland_engineer');
  else if (e.code === 'Digit3') queueUnit('poland_mortar_lr');
  else if (e.code === 'Digit4') queueUnit('poland_mortar_lmp');
  else if (e.code === 'Digit5') queueUnit('poland_mortar_lmpm');
  else if (e.code === 'Digit6') queueUnit('poland_mortar_lm60c');
  else if (e.code === 'Digit7') queueUnit('poland_mortar_lm60d');
  else if (e.code === 'Digit8') queueUnit('poland_mortar_m98');
  else if (e.code === 'Digit9') queueUnit('poland_mortar_wz38');
  else if (e.code === 'Digit0') queueUnit('poland_mortar_2b11');
  else if (e.code === 'Digit0') openAbramsMenu();
  else if (e.code === 'KeyU') openUSMCMenu();
  else if (e.code === 'KeyZ') openAlgeriaMenu();
  else if (e.code === 'KeyQ') selectAllArmy();
  else if (e.code === 'KeyF') togglePlacing('fob');
  else if (e.code === 'KeyM') mergeSelectedSquads();
  else if (e.code === 'KeyV') splitSelectedSquads();
  else if (e.code === 'KeyR') reinforceSelectedSquads();
  else if (e.code === 'KeyL') toggleMortarEquipment();
  else if (e.code === 'Escape') {
    if (state.placing) state.placing = null;
    else state.selection = [];
  } else if (e.code === 'KeyP') togglePause();
}

function onKeyUp(e) {
  if (state) state.keys[e.code] = false;
}

function miniMove(e) {
  const r = mini.getBoundingClientRect();
  const mx = clamp((e.clientX - r.left) / r.width, 0, 1);
  const my = clamp((e.clientY - r.top) / r.height, 0, 1);
  const z = state.cam.zoom;
  state.cam.x = mx * WORLD_W - canvas.clientWidth / z / 2;
  state.cam.y = my * WORLD_H - canvas.clientHeight / z / 2;
  clampCam();
}

/* ===================== Camera ===================== */
function clampCam() {
  const z = state.cam.zoom;
  const vw = canvas.clientWidth / z, vh = canvas.clientHeight / z;
  state.cam.x = vw >= WORLD_W ? (WORLD_W - vw) / 2 : clamp(state.cam.x, 0, WORLD_W - vw);
  state.cam.y = vh >= WORLD_H ? (WORLD_H - vh) / 2 : clamp(state.cam.y, 0, WORLD_H - vh);
}

function centerOn(x, y) {
  const z = state.cam.zoom;
  state.cam.x = x - canvas.clientWidth / z / 2;
  state.cam.y = y - canvas.clientHeight / z / 2;
  clampCam();
}

function updateCamera(dt) {
  const k = state.keys;
  const sp = 950 * settings.sensitivity / state.cam.zoom * dt;
  let dx = 0, dy = 0;
  if (k['KeyA'] || k['ArrowLeft']) dx -= 1;
  if (k['KeyD'] || k['ArrowRight']) dx += 1;
  if (k['KeyW'] || k['ArrowUp']) dy -= 1;
  if (k['KeyS'] || k['ArrowDown']) dy += 1;
  if (dx || dy) {
    const n = Math.hypot(dx, dy), s = settings.invertPan ? -1 : 1;
    state.cam.x += s * dx / n * sp;
    state.cam.y += s * dy / n * sp;
    clampCam();
  }
}

/* ===================== Menus, saves and settings ===================== */
const MISSIONS = [];
// Missions that are not ready yet. The Campaign screen shows them as locked rows.
const K_AUTO = 'rustfront.auto';
const K_SAVES = 'rustfront.saves';
const K_SETTINGS = 'rustfront.settings';
const K_TIPS = 'rustfront.tips';
const SLOT_COUNT = 3;

// Local storage can be off (private mode, old browser). Never let it stop the game.
const store = {
  get(key) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  },
  del(key) {
    try { localStorage.removeItem(key); } catch (e) { /* no storage */ }
  },
};

const DEFAULT_SETTINGS = { sensitivity: 1, invertPan: false, effects: true, healthBars: true, sound: true };
function loadSettings() {
  const s = store.get(K_SETTINGS);
  const out = Object.assign({}, DEFAULT_SETTINGS);
  if (s && typeof s === 'object') {
    if (typeof s.sensitivity === 'number' && isFinite(s.sensitivity)) out.sensitivity = clamp(s.sensitivity, 1, 1000);
    if (typeof s.invertPan === 'boolean') out.invertPan = s.invertPan;
    if (typeof s.effects === 'boolean') out.effects = s.effects;
    if (typeof s.healthBars === 'boolean') out.healthBars = s.healthBars;
    if (typeof s.sound === 'boolean') out.sound = s.sound;
  }
  return out;
}
let settings = loadSettings();
function saveSettings() { store.set(K_SETTINGS, settings); }

let screen = 'menu';       // 'menu' or 'game'
let menuView = 'main';     // 'main' | 'campaign' | 'saves' | 'settings'
let savesMode = 'load';    // 'load' or 'save'
let autosaveTimer = 0;

/* --- Save data: a copy of the game state, with entity links kept by id. --- */
const SAVE_SKIP = new Set(['keys', 'mouse', 'hoverEnemy', 'miniDrag', 'placing', 'particles', 'markers', 'projectiles', 'dpr']);

function encodeState(st) {
  const enc = (v, expand) => {
    if (v && typeof v === 'object') {
      if (!expand && (v.kind === 'unit' || v.kind === 'building') && typeof v.id === 'number') return { $ref: v.id };
      if (Array.isArray(v)) return v.map(x => enc(x, false));
      const o = {};
      for (const k in v) {
        if (SAVE_SKIP.has(k)) continue;
        o[k] = enc(v[k], false);
      }
      return o;
    }
    return v;
  };
  const out = {};
  for (const k in st) {
    if (SAVE_SKIP.has(k)) continue;
    // Units and buildings are written in full; links to them (targets, selection) become ids.
    if (k === 'units' || k === 'buildings') out[k] = st[k].map(x => enc(x, true));
    else out[k] = enc(st[k], false);
  }
  return out;
}

function decodeState(data) {
  const map = new Map();
  const raw = {};
  for (const key of ['units', 'buildings']) {
    raw[key] = (Array.isArray(data[key]) ? data[key] : []).map(r => {
      const o = {};
      if (r && typeof r.id === 'number') map.set(r.id, o);
      return { r, o };
    });
  }
  const dec = v => {
    if (Array.isArray(v)) return v.map(dec);
    if (v && typeof v === 'object') {
      if (typeof v.$ref === 'number') return map.get(v.$ref) || null;
      const o = {};
      for (const k in v) o[k] = dec(v[k]);
      return o;
    }
    return v;
  };
  const out = {};
  for (const k in data) {
    if (k !== 'units' && k !== 'buildings') out[k] = dec(data[k]);
  }
  for (const key of ['units', 'buildings']) {
    for (const { r, o } of raw[key]) {
      if (!r || typeof r !== 'object') continue;
      for (const f in r) o[f] = (f === 'id') ? r.id : dec(r[f]);
    }
    out[key] = raw[key].map(x => x.o);
  }
  return out;
}

function validSave(s) {
  return !!(s && s.v === 1 && s.data && Array.isArray(s.data.units) && Array.isArray(s.data.buildings)
    && s.data.credits);
}

function makeSave() {
  return {
    v: 1, savedAt: Date.now(),
    mission: state.mission || 'm1',
    map: currentMap || 'test',
    time: state.time || 0,
    data: encodeState(state),
  };
}

function applySave(save) {
  if (!validSave(save)) return false;
  try {
    const st = decodeState(save.data);
    const fresh = baseState();
    state = Object.assign(fresh, st);
    state.mission = save.mission || state.mission || 'm1';
    if (!MISSIONS.some(m => m.id === state.mission)) state.mission = '';
    // Battle setup. An old save has no setup: Poland against Poland on the default date.
    if (!state.factions || typeof state.factions !== 'object') state.factions = { player: 'poland', enemy: 'poland' };
    if (!FACTIONS[state.factions.player]) state.factions.player = 'poland';
    if (!FACTIONS[state.factions.enemy]) state.factions.enemy = 'poland';
    state.over = null;
    state.paused = false;
    state.placing = null;
    state.keys = {};
    state.hoverEnemy = null;
    state.miniDrag = false;
    state.particles = [];
    state.markers = [];
    state.projectiles = [];
    if (!Array.isArray(state.pings)) state.pings = [];
    if (!state.alert || typeof state.alert !== 'object') state.alert = { base: -99, lost: -99, fallback: -99 };
    if (typeof state.alert.fallback !== 'number') state.alert.fallback = -99;
    if (!state.stats || typeof state.stats !== 'object') state.stats = fresh.stats;
    for (const k of ['built', 'lost', 'fobs']) {
      const o = state.stats[k];
      state.stats[k] = { player: (o && typeof o.player === 'number') ? o.player : 0, enemy: (o && typeof o.enemy === 'number') ? o.enemy : 0 };
    }
    state.mouse = fresh.mouse;
    state.ai = Object.assign({}, fresh.ai, state.ai || {});
    // Units that are gone now are dropped. Bad soldier data is repaired.
    state.units = (Array.isArray(state.units) ? state.units : []).filter(u => u && UNIT_TYPES[u.type]);
    for (const u of state.units) {
      const def = UNIT_TYPES[u.type];
      const sq = SQUADS[u.type];
      u.maxHp = def.hp || 0;
      u.radius = def.radius;
      u.target = null; u.autoTarget = false; u.focus = null;
      if (u.order && u.order.type === 'attack') u.order = null;
      if (u.order && u.order.type === 'build' && (typeof u.order.x !== 'number' || typeof u.order.y !== 'number' || !isFinite(u.order.t))) u.order = null;
      // Old saves have no soldiers: fill a fresh squad. Bad soldier data is repaired.
      let fresh = !Array.isArray(u.members) || u.members.length !== sq.length;
      if (!fresh) for (let i = 0; i < sq.length; i++) if (!u.members[i] || !ROLES[u.members[i].role]) fresh = true;
      const veh = !!def.vehicle;
      if (fresh) u.members = sq.map(([sx, sy, role]) => makeMember(u.team, role, sx, sy, veh));
      // Mortar equipment. Old saves had mortar teams as vehicles, so they start with a mortar.
      if (isMortarSquad(u)) {
        if (typeof u.hasMortar !== 'boolean') u.hasMortar = true;
        if (typeof u.mortarAmmo !== 'number' || !isFinite(u.mortarAmmo)) u.mortarAmmo = u.hasMortar ? def.ammo : 0;
        u.mortarAmmo = u.hasMortar ? clamp(Math.floor(u.mortarAmmo), 0, def.ammo) : 0;
        u.mortarSetup = false;
      }
      u.movingNow = false;
      // Morale state. Old saves start with a full-strength, steady squad.
      if (typeof u.losses !== 'number' || !isFinite(u.losses)) u.losses = 0;
      if (typeof u.brokenLosses !== 'number' || !isFinite(u.brokenLosses)) u.brokenLosses = 0;
      if (typeof u.fallback !== 'number' || !isFinite(u.fallback)) u.fallback = 0;
      u.fallback = clamp(u.fallback, 0, FALLBACK_TIME);
      if (typeof u.fallbackX !== 'number' || !isFinite(u.fallbackX)) u.fallbackX = u.x;
      if (typeof u.fallbackY !== 'number' || !isFinite(u.fallbackY)) u.fallbackY = u.y;
      let alive = 0, place = fresh;
      for (let i = 0; i < u.members.length; i++) {
        const m = u.members[i], r = ROLES[m.role];
        m.kind = 'soldier'; m.squad = u;
        if (typeof m.id !== 'number' || !m.id) m.id = state.nextId++;
        m.team = u.team; m.radius = 3;
        if (veh) {
          // Vehicle crews keep the hull hit points.
          m.maxHp = def.hp;
          if (typeof m.hp !== 'number' || !isFinite(m.hp)) m.hp = def.hp;
          m.hp = clamp(m.hp, 0, def.hp);
          delete m.parts;
          m.dead = !!m.dead || m.hp <= 0;
        } else {
          // Infantry use body parts. Old saves start with fresh parts.
          if (!m.parts || typeof m.parts !== 'object') m.parts = freshParts();
          for (const k of BODY_PART_KEYS) {
            let v = m.parts[k];
            if (typeof v !== 'number' || !isFinite(v) || v < 0) v = 0;
            m.parts[k] = Math.min(v, BODY_PARTS[k].limit);
          }
          delete m.hp; delete m.maxHp;
          m.dead = !!m.dead || m.parts.head >= BODY_PARTS.head.limit || m.parts.torso >= BODY_PARTS.torso.limit;
        }
        // Magazine state. An old save has only "ammo": the loaded magazine comes out of it.
        const magCap = magSizeOf(r);
        if (typeof m.ammo !== 'number' || !isFinite(m.ammo)) m.ammo = r.ammo;
        m.ammo = clamp(Math.floor(m.ammo), 0, r.ammo);
        if (typeof m.mag !== 'number' || !isFinite(m.mag)) {
          m.mag = Math.min(magCap, m.ammo);
          m.ammo -= m.mag;
        }
        m.mag = clamp(Math.floor(m.mag), 0, magCap);
        if (typeof m.reload !== 'number' || !isFinite(m.reload)) m.reload = 0;
        m.reload = clamp(m.reload, 0, reloadTimeOf(r));
        // Old saves may carry an ammo type from an earlier version. It is no longer used.
        if ('ammoType' in m) delete m.ammoType;
        // Wounds: bleeding, blood loss, dressings and field aid. An old save has no bleed data:
        // every hurt part of an old save starts to bleed.
        const oldBleed = !m.bleed || typeof m.bleed !== 'object';
        if (oldBleed) m.bleed = freshBleed();
        for (const k of BODY_PART_KEYS) m.bleed[k] = partState(m, k) === 1 && (oldBleed || m.bleed[k] === true);
        if (typeof m.blood !== 'number' || !isFinite(m.blood)) m.blood = BLOOD_MAX;
        m.blood = clamp(m.blood, 0, BLOOD_MAX);
        if (typeof m.aid !== 'number' || !isFinite(m.aid)) m.aid = DRESSINGS;
        m.aid = clamp(Math.floor(m.aid), 0, DRESSINGS);
        if (typeof m.treat !== 'number' || !isFinite(m.treat)) m.treat = 0;
        m.treat = clamp(m.treat, 0, AID_TIME);
        m.treatBy = null; m.treating = null;
        if (typeof m.cd !== 'number' || !isFinite(m.cd)) m.cd = 0;
        if (typeof m.walk !== 'number' || !isFinite(m.walk)) m.walk = 0;
        if (typeof m.phase !== 'number' || !isFinite(m.phase)) m.phase = i * 0.7;
        if (typeof m.x !== 'number' || typeof m.y !== 'number' || !isFinite(m.x) || !isFinite(m.y)) place = true;
        m.flash = 0; m.recoil = 0; m.moving = false; m.target = null; m.autoTarget = false;
        if (typeof m.suppressed !== 'number' || !isFinite(m.suppressed)) m.suppressed = 0;
        if (typeof m.pressure !== 'number' || !isFinite(m.pressure)) m.pressure = 0;
        m.pressure = clamp(m.pressure, 0, 1);
        // Restore individual orders only when the order point is valid.
        if (m.order && typeof m.order === 'object') {
          if (m.order.type === 'move' || m.order.type === 'attackMove') {
            if (typeof m.order.x !== 'number' || typeof m.order.y !== 'number') m.order = null;
          } else if (m.order.type === 'attack') {
            m.order = null; // targets are not saved as refs for soldiers
          } else {
            m.order = null;
          }
        } else {
          m.order = null;
        }
        if (!m.dead) alive++;
      }
      if (place) placeSquadMembers(u);
      const tot = squadTotals(u);
      u.hp = tot.hp; u.maxHp = tot.maxHp; u.ammo = tot.ammo;
      if (!alive) u.dead = true;
    }
    state.units = state.units.filter(u => !u.dead);
    state.buildings = (Array.isArray(state.buildings) ? state.buildings : [])
      .filter(b => b && BUILDING_TYPES[b.type] && !b.dead);
    // Left mortars on the ground.
    state.gear = (Array.isArray(state.gear) ? state.gear : [])
      .filter(g => g && g.kind === 'mortar' && UNIT_TYPES[g.type] && UNIT_TYPES[g.type].equip === 'mortar'
        && (g.team === 'player' || g.team === 'enemy') && typeof g.x === 'number' && typeof g.y === 'number' && isFinite(g.x) && isFinite(g.y));
    for (const g of state.gear) {
      if (typeof g.id !== 'number') g.id = state.nextId++;
      g.ammo = clamp(Math.floor(typeof g.ammo === 'number' && isFinite(g.ammo) ? g.ammo : 0), 0, UNIT_TYPES[g.type].ammo);
      if (typeof g.angle !== 'number' || !isFinite(g.angle)) g.angle = 0;
      g.x = clamp(g.x, 10, WORLD_W - 10); g.y = clamp(g.y, 10, WORLD_H - 10);
    }
    state.selection = (state.selection || []).filter(e => e && !e.dead
      && (e.kind === 'unit' ? !!UNIT_TYPES[e.type]
        : e.kind === 'soldier' ? (e.squad && !e.squad.dead)
        : !!BUILDING_TYPES[e.type]));
    // Re-link selected soldiers to the actual members by id, since decode created separate copies.
    const soldierSel = [];
    for (const e of (state.selection || [])) {
      if (e && e.kind === 'soldier' && typeof e.id === 'number') {
        for (const u of state.units) {
          if (u.dead) continue;
          for (const m of u.members) {
            if (!m.dead && m.id === e.id) soldierSel.push(m);
          }
        }
      } else {
        soldierSel.push(e);
      }
    }
    state.selection = soldierSel;
    delete state.nodes;
    if (!state.prod) state.prod = fresh.prod;
    for (const team of ['player', 'enemy']) {
      const p = (state.prod[team] && typeof state.prod[team] === 'object') ? state.prod[team] : { queue: [], timer: 0 };
      p.queue = Array.isArray(p.queue) ? p.queue.filter(q => UNIT_TYPES[q]) : [];
      p.timer = (typeof p.timer === 'number' && isFinite(p.timer)) ? p.timer : 0;
      state.prod[team] = p;
    }
    if (state.rally && typeof state.rally !== 'object') state.rally = null;
    if (!state.credits) state.credits = { player: 700, enemy: 700 };
    // Supply fields: old saves have no manpower, ammo or trucks. Fill the defaults.
    if (!state.manpower || typeof state.manpower !== 'object') state.manpower = { player: 100, enemy: 100 };
    if (!state.supply || typeof state.supply !== 'object') state.supply = { player: { timer: 5 }, enemy: { timer: 5 } };
    if (!state.ammoTimer || typeof state.ammoTimer !== 'object') state.ammoTimer = { player: 0, enemy: 0 };
    state.trucks = (Array.isArray(state.trucks) ? state.trucks : [])
      .filter(t => t && (t.role === 'supply' || t.role === 'ammo') && typeof t.destId === 'number');
    for (const team of ['player', 'enemy']) {
      if (typeof state.manpower[team] !== 'number' || !isFinite(state.manpower[team])) state.manpower[team] = 100;
      const sp = state.supply[team];
      if (!sp || typeof sp.timer !== 'number' || !isFinite(sp.timer)) state.supply[team] = { timer: 5 };
      if (typeof state.ammoTimer[team] !== 'number' || !isFinite(state.ammoTimer[team])) state.ammoTimer[team] = 0;
    }
    for (const b of state.buildings) {
      const bdef = BUILDING_TYPES[b.type];
      if (typeof b.ammo !== 'number' || !isFinite(b.ammo)) b.ammo = bdef.ammo || 0;
    }
    for (const u of state.units) {
      if (typeof u.ammo !== 'number' || !isFinite(u.ammo)) u.ammo = UNIT_TYPES[u.type].ammo;
      if (u.order && u.order.type === 'rearm') u.order = null;
    }
    // Restore the map this save was played on.
    if (save && save.map) currentMap = save.map;
    overviewArt = null;
    miniTerrainArt = null;
    if (isBialystok()) loadHeightmap();
    touch = null;
    resize();
    clampCam();
    return true;
  } catch (e) {
    return false;
  }
}

function saveAuto() {
  if (!state || state.over) return;
  store.set(K_AUTO, makeSave());
}
function loadAuto() {
  const s = store.get(K_AUTO);
  return validSave(s) ? s : null;
}
function readSaves() {
  const arr = store.get(K_SAVES);
  const out = [];
  for (let i = 0; i < SLOT_COUNT; i++) out.push(Array.isArray(arr) && validSave(arr[i]) ? arr[i] : null);
  return out;
}
function writeSaves(arr) { store.set(K_SAVES, arr); }

function fmtTime(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(sec / 60), s = sec % 60;
  return m + ':' + (s < 10 ? '0' : '') + s;
}
function missionName(id) {
  const m = MISSIONS.find(x => x.id === id);
  return m ? ('Mission ' + m.num) : 'Skirmish';
}
function saveNote(save) {
  return missionName(save.mission) + ' \u00b7 ' + fmtTime(save.time) + ' played \u00b7 saved ' + new Date(save.savedAt).toLocaleString();
}

/* --- Menu screens --- */
const MENU_VIEWS = ['Main', 'Skirmish', 'Setup', 'Saves', 'Settings', 'Help', 'Intel'];
// Military Intelligence: countries and their services. Only the US and the US Army for now.
const MI_COUNTRIES = {
  us: { name: 'United States', comingSoon: true, services: { army: { name: 'US Army', branch: 'United States Army' }, usmc: { name: 'US Marine Corps', branch: 'United States Marine Corps' }, nationalguard: { name: 'US National Guard', branch: 'United States National Guard', comingSoon: true } } },
  algeria: { name: 'Algeria', comingSoon: true, services: { army: { name: 'Algerian Land Forces', branch: 'Algerian Land Forces' } } },
  libya: { name: 'Libya', comingSoon: true },
  vietnam: { name: 'Vietnam', comingSoon: true },
  poland: { name: 'Poland', services: { landforces: { name: 'Polish Land Forces', branch: 'Polish Land Forces' }, territorial: { name: 'Territorial Defence Forces', branch: 'Territorial Defence Forces', comingSoon: true } } },
  iraq: { name: 'Iraq', comingSoon: true },
  syria: { name: 'Syria', comingSoon: true },
  indonesia: { name: 'Indonesia', comingSoon: true },
};
let intelStep = 'country';   // 'country', 'service', 'detail', 'squad' or 'weapons'
let intelCountry = null;
let intelService = null;
let intelSquadKey = 'rifle';

// Weapons & Vehicles card: every gun and truck in the game, with the stats from ROLES and SUPPLY.
const WEAPONS = [];
const VEHICLES = [];


// Full detail lines for one gun: its caliber, rate of fire, magazine, range, muzzle velocity
// and its other stats.
function gunIntelLines(gun) {
  const er = gun.effRange[0] === gun.effRange[1] ? String(gun.effRange[0]) : gun.effRange[0] + '\u2013' + gun.effRange[1];
  const magText = gun.mag === 1 ? '1 round' : gun.mag + ' rounds';
  const rateLine = gun.singleUse
    ? 'Single shot (single-use launcher) \u00b7 magazine: 1 round'
    : gun.fireMode
      ? gun.fireMode + ' \u00b7 magazine: ' + magText
      : 'Rate of fire: ' + (gun.rpm[0] === gun.rpm[1] ? gun.rpm[0] : gun.rpm[0] + '\u2013' + gun.rpm[1]) + ' rounds/min' + (gun.practicalRpm ? ' (practical ' + gun.practicalRpm + ' rounds/min)' : '') + ' \u00b7 magazine: ' + magText;
  const lines = [
    'Used by: ' + gun.users,
    'Caliber: ' + gun.calibers.join(' / '),
    rateLine,
    'Effective range: ' + er + ' m' + (gun.maxRange ? ' (maximum ' + gun.maxRange + ' m)' : '') + ' \u00b7 muzzle velocity: ' + gun.muzzleVelocity + ' m/s',
  ];
  if (gun.feed) lines.push('Feed system: ' + gun.feed);
  if (gun.lethalRadius) lines.push('Lethal radius: ' + gun.lethalRadius + ' m');
  if (gun.armingDistance) lines.push('Arming distance: ' + gun.armingDistance);
  if (gun.note) lines.push(gun.note);
  return lines;
}

// Fill the Weapons & Vehicles view: every gun first, then the trucks.
function renderIntelWeapons() {
  const list = document.getElementById('intelWeaponsList');
  list.textContent = '';
  const isAlg = intelCountry === 'algeria';
  const isUsmcService = intelCountry === 'us' && intelService === 'usmc';
  const algWeaponNames = new Set(['125 mm smoothbore cannon', '115 mm cannon', '100 mm cannon', '90 mm cannon', 'Kornet-EM ATGM', '9M113 Konkurs', 'Barq ATGM', 'PLZ-45 155 mm howitzer', '2S1 Gvozdika 122 mm', '2S3 Akatsiya 152 mm', 'D-44 85 mm', 'MT-12 100 mm', 'D-30 122 mm', 'M-30 122 mm', 'M-1931/37 152 mm', 'D-74 122 mm', 'M-46 130 mm', 'ML-20 152 mm', 'WA-021 155 mm']);
  const addHead = text => {
    const h = document.createElement('div');
    h.className = 'mheadersub mmore';
    h.textContent = text;
    list.appendChild(h);
  };
  const addRow = (name, lines) => {
    const row = document.createElement('div');
    row.className = 'row sold';
    const icon = document.createElement('img');
    icon.className = 'mi-icon mi-icon-rect';
    icon.src = 'weapons-mark.png';
    icon.alt = 'Weapons and vehicles mark';
    const info = document.createElement('div');
    info.className = 'rinfo';
    const n = document.createElement('div');
    n.className = 'rname';
    n.textContent = name;
    const note = document.createElement('div');
    note.className = 'rnote';
    note.textContent = lines.join('\n');
    info.appendChild(n);
    info.appendChild(note);
    row.appendChild(icon);
    row.appendChild(info);
    list.appendChild(row);
  };
  addHead('Guns');
  for (const key of Object.keys(GUNS)) {
    const gun = GUNS[key];
    // Only Polish services use the C16 for now.
    if (intelCountry && intelCountry !== 'poland') continue;
    if (WEAPONS.some(w => w.name === gun.name)) continue;
    addRow(gun.name, gunIntelLines(gun));
  }
  for (const w of WEAPONS) {
    const isAlgWeapon = algWeaponNames.has(w.name);
    if (isAlg !== isAlgWeapon) continue;
    const rate = (1 / w.cd).toFixed(2).replace(/0$/, '') + ' shots/s';
    addRow(w.name, ['Used by: ' + w.users, 'Damage: ' + w.dmg, 'Fire rate: ' + rate + ' \u00b7 range ' + w.rng + ' \u00b7 sight ' + w.sight, 'Ammo: ' + w.ammo, w.note]);
  }
  addHead('Vehicles');
  for (const v of VEHICLES) {
    const isAlgVehicle = v.lines.some(l => /Algerian land forces/i.test(l));
    if (isAlg !== isAlgVehicle) continue;
    const isUsmcVehicle = !isAlg && (/^ACV-/.test(v.name) || /^LAV-/.test(v.name) || v.name === 'EFV' || v.name === 'M142 HIMARS');
    if (!isAlg) {
      if (isUsmcService && !isUsmcVehicle) continue;
      if (!isUsmcService && isUsmcVehicle) continue;
    }
    addRow(v.name, v.lines);
  }
}

// One line for a soldier in the squad view: his job, weapon and game stats.
function soldierDesc(r, pos) {
  const notes = [];
  if (r.falloff) notes.push('He fires fast and holds the enemy down. He does less damage at long range.');
  if (r.splash) notes.push('His grenades hit all enemy soldiers close to the impact.');
  if (r === ROLES.eng) notes.push('He builds FOBs. A FOB costs 250 money and takes 20 s. You can have 2 Engineer Squads.');
  const shots = (1 / r.cd).toFixed(2).replace(/0$/, '') + ' shots/s';
  const lines = [
    'Position: ' + pos,
    'Weapon: ' + r.weapon,
    'Fire rate: ' + shots + ' \u00b7 range ' + r.range + ' m \u00b7 sight ' + r.aggro + ' m',
    'Body parts: head, torso, 2 arms, 2 legs \u00b7 ammo: ' + r.ammo + ' \u00b7 magazine: ' + magSizeOf(r) + ' \u00b7 reload: ' + reloadTimeOf(r) + ' s \u00b7 speed: ' + r.speed,
  ];
  if (notes.length) lines.push(notes.join(' '));
  return lines.join('\n');
}

// Fill the squad view with each soldier of the squad, in the order of the formation.
function renderIntelSquad() {
  const list = document.getElementById('intelSquadList');
  list.textContent = '';
  const roster = INTEL_ROSTERS[intelSquadKey];
  const sq = SQUADS[intelSquadKey] || SQUADS.rifle;
  const count = roster ? roster.rows.length : sq.length;
  for (let i = 0; i < count; i++) {
    const e = roster ? roster.rows[i] : null;
    const slot = e ? null : sq[i];
    const r = e ? ROLES.rifle : ROLES[slot[2]];
    // Alpha team is on top of the formation, Bravo team is below.
    const team = e ? e.name : (slot[2] === 'tl' ? (slot[1] < 0 ? 'Team Leader (Alpha Team)' : 'Team Leader (Bravo Team)') : r.name);
    const row = document.createElement('div');
    row.className = 'row sold';
    const icon = document.createElement('img');
    icon.className = 'mi-icon mi-icon-rect';
    icon.src = (roster && roster.icon) || 'infantry-mark.png';
    icon.alt = (roster && roster.alt) || 'Infantry squad mark';
    const info = document.createElement('div');
    info.className = 'rinfo';
    const name = document.createElement('div');
    name.className = 'rname';
    name.textContent = (i + 1) + '. ' + team;
    const note = document.createElement('div');
    note.className = 'rnote';
    if (e) {
      note.textContent = ['Position: ' + (i + 1) + ' of ' + count, 'Weapon: ' + e.weapon, 'Job: ' + e.role].join('\n');
      // Add the detail lines of each gun the soldier carries.
      for (const gun of Object.values(GUNS)) {
        if (e.weapon.includes(gun.name)) note.textContent += '\n' + gunIntelLines(gun).join('\n');
      }
    } else {
      note.textContent = soldierDesc(r, i + 1 + ' of ' + count);
    }
    info.appendChild(name);
    info.appendChild(note);
    row.appendChild(icon);
    row.appendChild(info);
    list.appendChild(row);
  }
}

function showIntelStep(step) {
  intelStep = step;
  document.getElementById('intelCountry').classList.toggle('hidden', step !== 'country');
  document.getElementById('intelService').classList.toggle('hidden', step !== 'service');
  document.getElementById('intelDetail').classList.toggle('hidden', step !== 'detail');
  document.getElementById('intelSquad').classList.toggle('hidden', step !== 'squad');
  document.getElementById('intelWeapons').classList.toggle('hidden', step !== 'weapons');
  const sub = document.getElementById('intelSub');
  if (step === 'country') {
    intelCountry = null;
    intelService = null;
    sub.textContent = 'Choose a country';
  } else {
    const id = intelCountry || 'us';
    const c = MI_COUNTRIES[id] || MI_COUNTRIES.us;
    if (step === 'service') {
      sub.textContent = c.name + ' \u2014 choose a service';
      renderIntelService();
    } else if (step === 'detail') {
      const svc = (c.services && c.services[intelService]) ? c.services[intelService] : c.services.army;
      sub.textContent = svc.name;
      renderIntelDetail();
    } else if (step === 'squad') {
      const name = INTEL_SQUAD_TITLES[intelSquadKey] || (UNIT_TYPES[intelSquadKey] ? UNIT_TYPES[intelSquadKey].name : 'Infantry Squad');
      sub.textContent = name + ' \u2014 soldiers';
      renderIntelSquad();
    } else if (step === 'weapons') {
      sub.textContent = 'Weapons & Vehicles';
      renderIntelWeapons();
    } else {
      const svc = (c.services && c.services[intelService]) ? c.services[intelService] : c.services.army;
      sub.textContent = svc.name;
    }
  }
}

function showMenuView(view) {
  menuView = view;
  for (const v of MENU_VIEWS) els['view' + v].classList.add('hidden');
  els.menu.classList.remove('hidden');
  if (view === 'intel') {
    showIntelStep('country');
    els.viewIntel.classList.remove('hidden');
  } else if (view === 'skirmish') {
    renderSkirmish();
    els.viewSkirmish.classList.remove('hidden');
  } else if (view === 'setup') {
    renderSetup();
    els.viewSetup.classList.remove('hidden');
  } else if (view === 'saves') {
    renderSaves();
    els.viewSaves.classList.remove('hidden');
  } else if (view === 'settings') {
    syncSettingsUi();
    els.viewSettings.classList.remove('hidden');
  } else if (view === 'help') {
    els.viewHelp.classList.remove('hidden');
  } else {
    refreshContinue();
    els.viewMain.classList.remove('hidden');
  }
}

function openMenu() {
  if (screen === 'game' && state && !state.over) saveAuto();
  screen = 'menu';
  savesMode = 'load';
  if (state) {
    state.placing = null;
    state.mouse.down = false;
    state.mouse.dragging = false;
  }
  touch = null;
  els.overlay.classList.add('hidden');
  showMenuView('main');
}

function renderIntelService() {
  const el = document.getElementById('intelService');
  if (!el) return;
  const id = intelCountry || 'us';
  const c = MI_COUNTRIES[id] || MI_COUNTRIES.us;
  let html = '';
  if (c.services) {
    for (const key in c.services) {
      const svc = c.services[key];
      let icon = 'army-mark.png';
      if (id === 'us' && key === 'army') icon = 'flag-us-army.svg';
      if (id === 'us' && key === 'usmc') icon = 'flag-usmc.svg';
      if (id === 'us' && key === 'nationalguard') icon = 'army-mark.png';
      if (id === 'algeria') icon = 'flag-algeria-land-forces.png';
      if (id === 'poland' && key === 'landforces') icon = 'flag-poland-land-forces.svg';
      if (id === 'poland' && key === 'territorial') icon = 'flag-poland-tdf.svg';
      const note = svc.comingSoon ? 'Coming soon' : svc.branch;
      html += '<button type="button" class="mbtn mi-row" data-service="' + key + '">' +
        '<img class="mi-icon" src="' + icon + '" alt="' + svc.name + '">' +
        '<span class="mi-text"><span class="mname">' + svc.name + '</span><span class="mnote">' + note + '</span></span>' +
        '</button>';
    }
  }
  el.innerHTML = html + '<div class="mheadersub mmore">More services are coming later</div>';
}

function renderIntelDetail() {
  const el = document.getElementById('intelDetail');
  if (!el) return;
  if (intelCountry === 'algeria') {
    el.innerHTML = '<p class="mi-desc">The Algerian Land Forces are the land branch of the Algerian People\u2019s National Army. They use tanks, infantry fighting vehicles, artillery and light armored vehicles. In this game the Algerian units are the T-90SA, T-72M1M, VT-4B, T-62, T-55AMV, BMP-2M, BCL-M5, and their artillery, mortars and light vehicles.</p>' +
      '<div class="mlist">' +
      '</div>';
    return;
  }
  if (intelCountry === 'poland') {
    el.innerHTML = '<p class="mi-desc">The Polish Land Forces are the land branch of the Polish Armed Forces. They use modern rifles, machine guns, anti-tank weapons and designated marksman rifles. In this game the Polish riflemen squad uses the MSBS Grot, UKM-2000P, Carl-Gustaf M4 and MSBS Grot 762N.</p>' +
      '<div class="mlist">' +
      '<button type="button" class="mbtn mi-row" data-squad="poland_rifle"><img class="mi-icon mi-icon-rect" src="infantry-mark.png" alt="Riflemen squad mark"><span class="mi-text"><span class="mname">Riflemen Squad</span><span class="mnote">Tap to see the soldiers in the squad</span></span></button>' +
      '<button type="button" class="mbtn mi-row" data-squad="poland_engineer"><img class="mi-icon mi-icon-rect" src="engineer-mark.png" alt="Engineer squad mark"><span class="mi-text"><span class="mname">Engineer Squad</span><span class="mnote">Tap to see the soldiers in the squad</span></span></button>' +
      '<button type="button" class="mbtn mi-row" data-squad="poland_mortar"><img class="mi-icon mi-icon-rect" src="mortar-mark.png" alt="Mortar team mark"><span class="mi-text"><span class="mname">Mortar Team (LRM vz. 99)</span><span class="mnote">Tap to see the soldiers in the team</span></span></button>' +
      '<button type="button" class="mbtn mi-row" data-squad="poland_mortar_lmp"><img class="mi-icon mi-icon-rect" src="mortar-mark.png" alt="Mortar team mark"><span class="mi-text"><span class="mname">Mortar Team (LMP-2017)</span><span class="mnote">Tap to see the soldiers in the team</span></span></button>' +
      '<button type="button" class="mbtn mi-row" data-squad="poland_mortar_lmpm"><img class="mi-icon mi-icon-rect" src="mortar-mark.png" alt="Mortar team mark"><span class="mi-text"><span class="mname">Mortar Team (LMP-2017M)</span><span class="mnote">Tap to see the soldiers in the team</span></span></button>' +
      '<button type="button" class="mbtn mi-row" data-squad="poland_mortar_lm60c"><img class="mi-icon mi-icon-rect" src="mortar-mark.png" alt="Mortar team mark"><span class="mi-text"><span class="mname">Mortar Team (LM-60C)</span><span class="mnote">Tap to see the soldiers in the team</span></span></button>' +
      '<button type="button" class="mbtn mi-row" data-squad="poland_mortar_lm60d"><img class="mi-icon mi-icon-rect" src="mortar-mark.png" alt="Mortar team mark"><span class="mi-text"><span class="mname">Mortar Team (LM-60D)</span><span class="mnote">Tap to see the soldiers in the team</span></span></button>' +
      '<button type="button" class="mbtn mi-row" data-squad="poland_mortar_m98"><img class="mi-icon mi-icon-rect" src="mortar-mark.png" alt="Mortar team mark"><span class="mi-text"><span class="mname">Mortar Team (M-98)</span><span class="mnote">Tap to see the soldiers in the team</span></span></button>' +
      '<button type="button" class="mbtn mi-row" data-squad="poland_mortar_wz38"><img class="mi-icon mi-icon-rect" src="mortar-mark.png" alt="Mortar team mark"><span class="mi-text"><span class="mname">Mortar Team (Wz. 38/43)</span><span class="mnote">Tap to see the soldiers in the team</span></span></button>' +
      '<button type="button" class="mbtn mi-row" data-squad="poland_mortar_2b11"><img class="mi-icon mi-icon-rect" src="mortar-mark.png" alt="Mortar team mark"><span class="mi-text"><span class="mname">Mortar Team (2B11)</span><span class="mnote">Tap to see the soldiers in the team</span></span></button>' +
      INTEL_WEAPONS_BTN +
      '</div>';
    return;
  }
  if (intelService === 'usmc') {
    el.innerHTML = '<p class="mi-desc">The United States Marine Corps is the land and sea branch of the U.S. Armed Forces. Marines fight on land and from ships. They use light armored vehicles, amphibious vehicles and artillery. In this game the Marine units are the ACV-30, LAV-25, LAV-AT, LAV-M, EFV and their support vehicles.</p>' +
      '<div class="mlist">' +
      '</div>';
  } else {
    el.innerHTML = '<p class="mi-desc">The United States Army is the land branch of the U.S. Armed Forces. It began on 14 June 1775. Army soldiers serve on land, on foot and with vehicles. Their job is to protect the country, take ground and hold it. The Army also helps after floods, storms and other disasters, and it keeps the peace in other countries.</p>' +
      '<div class="mlist">' +
      '<button type="button" class="mbtn mi-row" data-squad="rifle"><img class="mi-icon mi-icon-rect" src="infantry-mark.png" alt="Infantry squad mark"><span class="mi-text"><span class="mname">Infantry Squad</span><span class="mnote">Tap to see the soldiers in the squad</span></span></button>' +
      '<button type="button" class="mbtn mi-row" data-squad="engineer"><img class="mi-icon mi-icon-rect" src="engineer-mark.png" alt="Engineer squad mark"><span class="mi-text"><span class="mname">Engineer Squad</span><span class="mnote">Tap to see the soldiers in the squad</span></span></button>' +
      INTEL_WEAPONS_BTN +
      '</div>';
  }
}

function goBack() {
  if (menuView === 'intel') {
    if (intelStep === 'squad' || intelStep === 'weapons') { showIntelStep('detail'); return; }
    if (intelStep === 'detail') { showIntelStep('service'); return; }
    if (intelStep === 'service') { showIntelStep('country'); return; }
    showMenuView('main');
    return;
  }
  if (menuView === 'setup') { showMenuView('skirmish'); return; }
  if (menuView === 'saves' && savesMode === 'save') {
    screen = 'game';
    els.menu.classList.add('hidden');
    autosaveTimer = 0;
    return;
  }
  showMenuView('main');
}

function enterGame() {
  screen = 'game';
  autosaveTimer = 0;
  touch = null;
  els.menu.classList.add('hidden');
  els.overlay.classList.add('hidden');
}

function resumeGame(save) {
  if (!applySave(save)) { toast('This save cannot be loaded'); return; }
  if (scene3D) {
    clearAllProps3D();
    if (!isBialystok()) buildProps3D();
    rebuildTerrainMesh3D();
    if (isBialystok()) Promise.all([loadHeightmap(), loadOsmData()]).then(([_, d]) => { if (d) buildOsmProps3D(); });
  }
  enterGame();
}


function startSkirmish(setup) {
  currentMap = selectedMap || 'test';
  overviewArt = null;
  miniTerrainArt = null;
  if (isBialystok()) loadHeightmap();
  if (scene3D) {
    clearAllProps3D();
    if (!isBialystok()) buildProps3D();
    rebuildTerrainMesh3D();
    if (isBialystok()) Promise.all([loadHeightmap(), loadOsmData()]).then(([_, d]) => { if (d) buildOsmProps3D(); });
  }
  newGame(null, setup);
  enterGame();
  saveAuto();
  toast('Skirmish: ' + (currentMap === 'bialystok' ? 'Białystok, Poland' : 'Test map'));
  // First mission on a touch screen: two short tips. The Help screen has the full list.
  if (isTouch() && !store.get(K_TIPS)) {
    store.set(K_TIPS, 1);
    tipQueue.push('Tap a squad, then tap the ground to move it');
    tipQueue.push('Hold a finger on the ground: attack-move');
    tipQueue.push('Menu, then Help: all controls');
  }
}

function refreshContinue() {
  const a = loadAuto();
  els.mContinue.disabled = !a;
  els.mContinueNote.textContent = a ? saveNote(a) : 'No saved game';
}

function renderSkirmish() {
  const box = document.getElementById('skirmishList');
  if (!box) return;
  box.textContent = '';
  const maps = [
    { id: 'test', name: 'Test map', note: 'The river valley map.' },
    { id: 'bialystok', name: 'Białystok, Poland', note: 'Real terrain from satellite and elevation data.' },
  ];
  for (const m of maps) {
    const row = document.createElement('div');
    row.className = 'row';
    const info = document.createElement('div');
    info.className = 'rinfo';
    const name = document.createElement('div');
    name.className = 'rname';
    name.textContent = m.name;
    const note = document.createElement('div');
    note.className = 'rnote';
    note.textContent = m.note;
    info.appendChild(name);
    info.appendChild(note);
    row.appendChild(info);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rbtn';
    btn.textContent = 'Play';
    btn.addEventListener('click', ev => { ev.stopPropagation(); selectedMap = m.id; showMenuView('setup'); });
    row.appendChild(btn);
    box.appendChild(row);
  }
}

// Battle setup: both sides pick a country, then the battle date. Only Poland can be picked
// for now. The build bar lists only the units in service on the battle date.
function fillCountrySelect(select) {
  select.textContent = '';
  for (const id in MI_COUNTRIES) {
    const playable = !!FACTIONS[id];
    const opt = document.createElement('option');
    opt.value = id;
    opt.textContent = MI_COUNTRIES[id].name + (playable ? '' : ' (Coming soon)');
    opt.disabled = !playable;
    select.appendChild(opt);
  }
  select.value = 'poland';
}
function refreshSetupNote() {
  const p = els.setupPlayer.value, e = els.setupEnemy.value;
  els.setupStartNote.textContent = MI_COUNTRIES[p].name + ' vs ' + MI_COUNTRIES[e].name;
}
function renderSetup() {
  fillCountrySelect(els.setupPlayer);
  fillCountrySelect(els.setupEnemy);
  refreshSetupNote();
}

function renderSaves() {
  const saveMode = savesMode === 'save';
  els.savesTitle.textContent = saveMode ? 'SAVE GAME' : 'SAVES';
  els.savesSub.textContent = saveMode ? 'Pick a slot for this game' : 'Pick a save to load';
  const box = els.savesList;
  box.textContent = '';

  const makeRowBtn = (label, cls, fn) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'rbtn' + (cls ? ' ' + cls : '');
    b.textContent = label;
    b.addEventListener('click', ev => { ev.stopPropagation(); fn(); });
    return b;
  };
  const addRow = (name, note, buttons, locked) => {
    const row = document.createElement('div');
    row.className = 'row' + (locked ? ' locked' : '');
    const info = document.createElement('div');
    info.className = 'rinfo';
    const n = document.createElement('div');
    n.className = 'rname';
    n.textContent = name;
    const t = document.createElement('div');
    t.className = 'rnote';
    t.textContent = note;
    info.appendChild(n);
    info.appendChild(t);
    row.appendChild(info);
    for (const b of buttons) row.appendChild(b);
    box.appendChild(row);
  };

  const saves = readSaves();
  if (!saveMode) {
    const a = loadAuto();
    addRow('Last game (auto)', a ? saveNote(a) : 'No saved game', a ? [makeRowBtn('Load', '', () => resumeGame(a))] : [], !a);
  }
  for (let i = 0; i < SLOT_COUNT; i++) {
    const s = saves[i];
    const name = 'Slot ' + (i + 1);
    if (saveMode) {
      addRow(name, s ? saveNote(s) : 'Empty', [makeRowBtn(s ? 'Overwrite' : 'Save here', '', () => {
        saves[i] = makeSave();
        writeSaves(saves);
        toast('Game saved in ' + name);
        renderSaves();
      })], false);
    } else if (s) {
      addRow(name, saveNote(s), [
        makeRowBtn('Load', '', () => resumeGame(s)),
        makeRowBtn('Delete', 'danger', () => {
          saves[i] = null;
          writeSaves(saves);
          renderSaves();
        }),
      ], false);
    } else {
      addRow(name, 'Empty', [], true);
    }
  }
}

function syncSettingsUi() {
  els.setPan.value = String(settings.sensitivity);
  els.setPanVal.textContent = Math.round(settings.sensitivity) + '\u00d7';
  els.setInvertPan.checked = settings.invertPan;
  els.setEffects.checked = settings.effects;
  els.setBars.checked = settings.healthBars;
  els.setSound.checked = settings.sound;
}

function initMenu() {
  els.mContinue.addEventListener('click', () => { const a = loadAuto(); if (a) resumeGame(a); });
  els.mMultiplayer.addEventListener('click', () => toast('Multiplayer is under development'));
  els.mSkirmish.addEventListener('click', () => showMenuView('skirmish'));
  els.setupStart.addEventListener('click', () => startSkirmish({ player: els.setupPlayer.value, enemy: els.setupEnemy.value }));
  for (const el of [els.setupPlayer, els.setupEnemy]) el.addEventListener('change', refreshSetupNote);
  els.mSaves.addEventListener('click', () => { savesMode = 'load'; showMenuView('saves'); });
  els.mSettings.addEventListener('click', () => showMenuView('settings'));
  els.mHelp.addEventListener('click', () => showMenuView('help'));
  els.mIntel.addEventListener('click', () => showMenuView('intel'));
  document.getElementById('intelCountry').addEventListener('click', ev => {
    const b = ev.target.closest ? ev.target.closest('[data-country]') : null;
    if (!b || !MI_COUNTRIES[b.dataset.country]) return;
    if (MI_COUNTRIES[b.dataset.country].comingSoon) { toast('Coming soon'); return; }
    intelCountry = b.dataset.country;
    showIntelStep('service');
  });
  document.getElementById('intelService').addEventListener('click', ev => {
    const b = ev.target.closest ? ev.target.closest('[data-service]') : null;
    if (!b || !b.dataset.service) return;
    const id = intelCountry || 'us';
    const c = MI_COUNTRIES[id] || MI_COUNTRIES.us;
    if (c.services && c.services[b.dataset.service] && c.services[b.dataset.service].comingSoon) { toast('Coming soon'); return; }
    intelService = b.dataset.service;
    showIntelStep('detail');
  });
  document.getElementById('intelDetail').addEventListener('click', ev => {
    if (ev.target.closest && ev.target.closest('[data-weapons]')) { showIntelStep('weapons'); return; }
    const b = ev.target.closest ? ev.target.closest('[data-squad]') : null;
    if (!b || !b.dataset.squad) return;
    intelSquadKey = b.dataset.squad;
    showIntelStep('squad');
  });

  els.menu.addEventListener('click', ev => {
    const b = ev.target.closest ? ev.target.closest('[data-back]') : null;
    if (b) goBack();
  });

  els.pauseBtn.addEventListener('click', () => { togglePause(); els.pauseBtn.blur(); });
  els.menuBtn.addEventListener('click', () => { if (screen === 'game') openMenu(); else { screen = 'menu'; showMenuView('main'); } });
  els.overMenuBtn.addEventListener('click', () => { if (screen === 'game') openMenu(); else { screen = 'menu'; showMenuView('main'); } });
  els.saveBtn.addEventListener('click', () => {
    if (!state || screen !== 'game' || state.over) return;
    savesMode = 'save';
    screen = 'menu';
    state.placing = null;
    state.mouse.down = false;
    state.mouse.dragging = false;
    touch = null;
    showMenuView('saves');
  });
  els.againBtn.addEventListener('click', () => {
    const setup = state ? { player: state.factions.player, enemy: state.factions.enemy, date: state.date } : null;
    newGame((state && state.mission) || 'm1', setup);
    enterGame();
    saveAuto();
  });

  els.setPan.addEventListener('input', () => {
    settings.sensitivity = clamp(parseFloat(els.setPan.value) || 1, 1, 1000);
    els.setPanVal.textContent = Math.round(settings.sensitivity) + '\u00d7';
    saveSettings();
  });
  els.setInvertPan.addEventListener('change', () => { settings.invertPan = els.setInvertPan.checked; saveSettings(); });
  els.setEffects.addEventListener('change', () => { settings.effects = els.setEffects.checked; saveSettings(); });
  els.setBars.addEventListener('change', () => { settings.healthBars = els.setBars.checked; saveSettings(); });
  els.setSound.addEventListener('change', () => { settings.sound = els.setSound.checked; saveSettings(); });

  const saveOnExit = () => { if (screen === 'game' && state && !state.over) saveAuto(); };
  window.addEventListener('pagehide', saveOnExit);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveOnExit(); });

  openMenu();
}

/* ===================== Setup & loop ===================== */
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = window.innerWidth + 'px';
  canvas.style.height = window.innerHeight + 'px';
  state.dpr = dpr;
  state.cam.zoom = clamp(state.cam.zoom, zoomMin(), zoomMax());
  clampCam();
  syncZoomSlider();
  if (threeReady && renderer3D) {
    const w = window.innerWidth, h = window.innerHeight;
    renderer3D.setSize(w, h);
    renderer3D.setPixelRatio(window.devicePixelRatio || 1);
    if (camera3D) { camera3D.aspect = w / h; camera3D.updateProjectionMatrix(); }
  }
}

function newGame(missionId, setup) {
  state = baseState();
  state.mission = MISSIONS.some(m => m.id === missionId) ? missionId : '';
  if (setup) {
    state.factions = { player: FACTIONS[setup.player] ? setup.player : 'poland', enemy: FACTIONS[setup.enemy] ? setup.enemy : 'poland' };
  }

  // Units and HQ/FOB bases are disabled: keep the map, terrain and mechanics only.

  resize();
  centerOn(2400, 17400);
}

function baseState() {
  const st = {
    time: 0, over: null, paused: false, dpr: 1, nextId: 1, mission: '',
    factions: { player: 'poland', enemy: 'poland' }, date: todayIso(),
    credits: { player: 700, enemy: 700 },
    manpower: { player: 100, enemy: 100 },
    trucks: [], gear: [],
    supply: { player: { timer: 5 }, enemy: { timer: 5 } },
    ammoTimer: { player: 0, enemy: 0 },
    buildings: [], units: [], projectiles: [], particles: [], markers: [], pings: [], selection: [],
    placing: null, rally: null,
    alert: { base: -99, lost: -99, fallback: -99 },
    stats: { built: { player: 0, enemy: 0 }, lost: { player: 0, enemy: 0 }, fobs: { player: 0, enemy: 0 } },
    prod: { player: { queue: [], timer: 0 }, enemy: { queue: [], timer: 0 } },
    mouse: { x: 0, y: 0, sx: 0, sy: 0, down: false, dragging: false, dragStart: { sx: 0, sy: 0 } },
    keys: {}, hoverEnemy: null, miniDrag: false,
    ai: { decision: 0.4, waveTimer: 28, waveSize: 4, incomeMult: AI_INCOME_MULT, maxUnits: MAX_ENEMY_UNITS, rallyFobId: null },
    cam: { x: 0, y: 0, zoom: 1 },
  };
  return st;
}

function showOver() {
  const win = state.over === 'win';
  els.overTitle.textContent = win ? 'VICTORY' : 'DEFEAT';
  els.overTitle.style.color = win ? '#7dffb2' : '#ff7a7a';
  const st = state.stats;
  els.overText.textContent = (win ? 'The enemy HQ is destroyed.' : 'Your HQ was destroyed.')
    + '\nMission time ' + fmtTime(Math.floor(state.time))
    + ' \u00b7 Squads built ' + st.built.player
    + ' \u00b7 Squads lost ' + st.lost.player
    + ' \u00b7 Enemy squads destroyed ' + st.lost.enemy
    + ' \u00b7 FOBs built ' + st.fobs.player;
  els.overlay.classList.remove('hidden');
  state.placing = null;
  store.del(K_AUTO);
  sfxEnd(win);
}

let lastTime = 0;
function frame(now) {
  if (!lastTime) lastTime = now;
  let dt = (now - lastTime) / 1000;
  lastTime = now;
  dt = Math.min(dt, 0.05);
  if (screen === 'game' && !state.paused && !state.over) {
    update(dt);
    autosaveTimer += dt;
    if (autosaveTimer >= 5) { autosaveTimer = 0; saveAuto(); }
  }
  if (screen === 'game') updateCamera(dt);
  if (view3D && !threeReady) { try { init3D(); } catch (e) { console.error('init3D failed', e); threeReady = false; view3D = false; } }
  if (view3D) update3D(dt);
  render();
  if (screen === 'game') updateHud();
  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) {
      if (tipQueue.length) toast(tipQueue.shift());
      else els.toast.style.opacity = '0';
    }
  }
  requestAnimationFrame(frame);
}

/* ===================== 3D view (Three.js) ===================== */
// A toggleable 3D view: terrain as a heightmap mesh, units as 3D models.
// Press V to toggle. 2D remains the default so the game keeps working if WebGL fails.
const view3D = true; // 3D terrain map only.
let currentMap = 'test';
let selectedMap = 'test';
let heightmapData = null;
let heightmapW = 0, heightmapH = 0;
let scene3D = null, camera3D = null, renderer3D = null, terrainMesh3D = null;
const unitModels3D = new Map();
const unitModelCache3D = new Map();
const unitModelLoading3D = new Set();
function unitModelType(u) {
  if (u.type && u.type.startsWith('poland_mortar')) return 'poland_mortar';
  return u.type;
}
function unitModelNames(type) {
  if (type === 'poland_engineer') return { soldier: 'soldier_eng', gun: 'gun_m4a1' };
  if (type === 'poland_mortar') return { soldier: 'soldier_m_leader', gun: 'gun_msbs' };
  return { soldier: 'soldier_rifle', gun: 'gun_msbs' };
}
async function loadUnitModelTemplate3D(type) {
  if (unitModelCache3D.has(type)) return unitModelCache3D.get(type);
  if (unitModelLoading3D.has(type)) return null;
  unitModelLoading3D.add(type);
  const names = unitModelNames(type);
  try {
    const mod = await import('three/addons/loaders/GLTFLoader.js');
    const GLTFLoader = mod.GLTFLoader || mod.default;
    const loader = new GLTFLoader();
    const [sg, gg] = await Promise.all([
      new Promise((res, rej) => loader.load(names.soldier + '.glb', res, undefined, rej)),
      new Promise((res, rej) => loader.load(names.gun + '.glb', res, undefined, rej)),
    ]);
    const group = new THREE.Group();
    const soldierScene = sg.scene.clone(true);
    soldierScene.scale.setScalar(140);
    group.add(soldierScene);
    const gunScene = gg.scene.clone(true);
    gunScene.scale.setScalar(80);
    gunScene.position.set(14, 100, 6);
    gunScene.rotation.y = Math.PI / 2;
    group.add(gunScene);
    unitModelCache3D.set(type, group);
    unitModelLoading3D.delete(type);
    return group;
  } catch (e) {
    console.warn('unit model load failed', type, e);
    unitModelLoading3D.delete(type);
    return null;
  }
}

const buildings3D = new Map();
const selectionRings3D = new Map();
const propMeshes3D = [];
const osmMeshes3D = [];
let osmData = null;
let osmDataPromise = null;
function isBialystok() { return currentMap === 'bialystok'; }
let threeReady = false;

function buildProps3D() {
  if (!scene3D) return;
  // Trees as 3D cones.
  const treeMat = new THREE.MeshStandardMaterial({ color: 0x2f4a2c, roughness: 0.9 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3a2a, roughness: 0.9 });
  for (const t of (TMAP.trees || [])) {
    const h = t.size * 1.2;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.size * 0.9, h, 8), treeMat);
    cone.position.set(t.x, terrainHeight(t.x, t.y) * 600 + h / 2, t.y);
    scene3D.add(cone); propMeshes3D.push(cone);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(t.size * 0.15, t.size * 0.2, h * 0.3, 6), trunkMat);
    trunk.position.set(t.x, terrainHeight(t.x, t.y) * 600 + h * 0.15, t.y);
    scene3D.add(trunk); propMeshes3D.push(trunk);
  }
  // Rocks as 3D.
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x5a6064, roughness: 0.95 });
  for (const rk of ROCKS) {
    const r = rk.r || 20;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r * 0.9, 0), rockMat);
    rock.position.set(rk.x, terrainHeight(rk.x, rk.y) * 600 + r * 0.5, rk.y);
    scene3D.add(rock); propMeshes3D.push(rock);
  }
  // Road as a thin dark plane along TMAP.road.
  if (TMAP.road && TMAP.road.length > 1) {
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x303338, roughness: 0.9 });
    for (let i = 0; i < TMAP.road.length - 1; i++) {
      const a = TMAP.road[i], b = TMAP.road[i + 1];
      const dx = b.x - a.x, dy = b.y - a.y;
      const len = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const seg = new THREE.Mesh(new THREE.PlaneGeometry(len, 42, 1, 1), roadMat);
      seg.rotation.x = -Math.PI / 2;
      seg.rotation.z = -ang;
      seg.position.set((a.x + b.x) / 2, 3, (a.y + b.y) / 2);
      scene3D.add(seg); propMeshes3D.push(seg);
    }
  }
  // Compounds as 3D boxes.
  const compoundMat = new THREE.MeshStandardMaterial({ color: 0x6a5440, roughness: 0.85 });
  for (const c of COMPOUNDS) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(c.w, 40, c.h), compoundMat);
    mesh.position.set(c.x + c.w / 2, terrainHeight(c.x + c.w / 2, c.y + c.h / 2) * 600 + 20, c.y + c.h / 2);
    scene3D.add(mesh); propMeshes3D.push(mesh);
  }
}

function clearProps3D() {
  for (const m of propMeshes3D) { scene3D.remove(m); if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); }
  propMeshes3D.length = 0;
}

function clearOsmProps3D() {
  for (const m of osmMeshes3D) { scene3D.remove(m); if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); }
  osmMeshes3D.length = 0;
}
function clearAllProps3D() { clearProps3D(); clearOsmProps3D(); }

function loadOsmData() {
  if (!osmDataPromise) {
    osmDataPromise = fetch('bialystok_osm.json')
      .then(r => r.json())
      .then(d => { osmData = d; return d; })
      .catch(e => { console.error('osm load failed', e); osmDataPromise = null; return null; });
  }
  return osmDataPromise;
}

async function buildOsmProps3D() {
  if (!scene3D || !osmData) return;
  clearOsmProps3D();
  // Buildings: load 200 distinct variants from Blender and apply them randomly.
  const bs = osmData.buildings || [];
  if (bs.length) {
    let gltf = null;
    try {
      const mod = await import('three/addons/loaders/GLTFLoader.js');
      const GLTFLoader = mod.GLTFLoader || mod.default;
      const loader = new GLTFLoader();
      gltf = await new Promise((resolve, reject) => loader.load('buildings200.glb', resolve, undefined, reject));
    } catch (e) {
      console.warn('buildings200 load failed, falling back to boxes', e);
      gltf = null;
    }
    if (gltf) {
      // Group meshes by variant index (parsed from name prefix V###).
      const variantMeshes = new Map();
      gltf.scene.traverse(o => {
        if (!o.isMesh || !o.geometry) return;
        const m = (o.name || '').match(/^V(\d{3})/);
        if (!m) return;
        const vi = parseInt(m[1], 10);
        if (!variantMeshes.has(vi)) variantMeshes.set(vi, []);
        variantMeshes.get(vi).push(o);
      });
      const variants = Array.from(variantMeshes.keys());
      const numV = variants.length;
      // Assign a random variant to each building (deterministic by index).
      const assign = (i) => variants[(i * 9301 + 49297) % numV];
      // Group building indices by variant.
      const groups = new Map();
      for (let i = 0; i < bs.length; i++) {
        const v = assign(i);
        if (!groups.has(v)) groups.set(v, []);
        groups.get(v).push(i);
      }
      const dummy = new THREE.Object3D();
      for (const [v, idxs] of groups) {
        const meshes = variantMeshes.get(v) || [];
        for (const m of meshes) {
          const geom = m.geometry;
          const mat = (m.material && m.material.clone) ? m.material.clone() : new THREE.MeshStandardMaterial({ color: 0xb8a890, roughness: 0.85, metalness: 0.05 });
          const inst = new THREE.InstancedMesh(geom, mat, idxs.length);
          for (let k = 0; k < idxs.length; k++) {
            const b = bs[idxs[k]];
            const h = (b.height || 12) / 0.09;
            const s = (b.w + b.h) / 2;
            dummy.position.set(b.x, terrainHeight(b.x, b.y) * 600 + h / 2, b.y);
            dummy.scale.set(s, h, s);
            dummy.updateMatrix();
            inst.setMatrixAt(k, dummy.matrix);
          }
          inst.instanceMatrix.needsUpdate = true;
          inst.castShadow = false;
          scene3D.add(inst);
          osmMeshes3D.push(inst);
        }
      }
    } else {
      // Fallback to boxes.
      const geom = new THREE.BoxGeometry(1, 1, 1);
      const mat = new THREE.MeshStandardMaterial({ color: 0xb8a890, roughness: 0.85, metalness: 0.05 });
      const mesh = new THREE.InstancedMesh(geom, mat, bs.length);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < bs.length; i++) {
        const b = bs[i];
        const h = (b.height || 12) / 0.09;
        const s = (b.w + b.h) / 2;
        dummy.position.set(b.x, terrainHeight(b.x, b.y) * 600 + h / 2, b.y);
        dummy.scale.set(s, h, s);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.castShadow = false;
      scene3D.add(mesh);
      osmMeshes3D.push(mesh);
    }
  }

  // Roads as a single line-segments object.
  const rds = osmData.roads || [];
  if (rds.length) {
    const positions = [];
    for (const r of rds) {
      const pts = r.pts || [];
      for (let i = 0; i < pts.length - 1; i++) {
        positions.push(pts[i][0], terrainHeight(pts[i][0], pts[i][1]) * 600 + 2, pts[i][1]);
        positions.push(pts[i+1][0], terrainHeight(pts[i+1][0], pts[i+1][1]) * 600 + 2, pts[i+1][1]);
      }
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({ color: 0x6a6a6a, linewidth: 1 });
    const lines = new THREE.LineSegments(geom, mat);
    scene3D.add(lines);
    osmMeshes3D.push(lines);
  }
  // Trees: load a real 3D model from Blender (tree.glb) and instance it.
  const trs = osmData.trees || [];
  if (trs.length) {
    try {
      const mod = await import('three/addons/loaders/GLTFLoader.js');
      const GLTFLoader = mod.GLTFLoader || mod.default;
      const loader = new GLTFLoader();
      const gltf = await new Promise((resolve, reject) => loader.load('tree.glb', resolve, undefined, reject));
      // Collect all meshes (trunk + canopy cones) and instance each.
      const meshes = [];
      gltf.scene.traverse(o => { if (o.isMesh && o.geometry) meshes.push(o); });
      const dummy = new THREE.Object3D();
      for (const m of meshes) {
        // Rebuild geometry with global THREE (module THREE differs from global).
        const g = m.geometry;
        const geom = new THREE.BufferGeometry();
        const pos = g.attributes.position;
        geom.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos.array), pos.itemSize));
        if (g.attributes.normal) { const n=g.attributes.normal; geom.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n.array), n.itemSize)); }
        if (g.attributes.uv) { const u=g.attributes.uv; geom.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(u.array), u.itemSize)); }
        if (g.index) geom.setIndex(new THREE.BufferAttribute(new (g.index.array.constructor)(g.index.array), 1));
        // Determine color: trunk brown, canopy green.
        const name = (m.name || '').toLowerCase();
        const isTrunk = name.includes('cylinder') || name.includes('trunk');
        const mat = new THREE.MeshStandardMaterial({ color: isTrunk ? 0x5a3a1f : 0x2f5a2c, roughness: 0.9 });
        const inst = new THREE.InstancedMesh(geom, mat, trs.length);
        for (let i = 0; i < trs.length; i++) {
          const t = trs[i];
          const size = 18;
          dummy.position.set(t.x, terrainHeight(t.x, t.y) * 600, t.y);
          dummy.scale.set(size, size, size);
          dummy.updateMatrix();
          inst.setMatrixAt(i, dummy.matrix);
        }
        inst.instanceMatrix.needsUpdate = true;
        scene3D.add(inst);
        osmMeshes3D.push(inst);
      }
    } catch (e) {
      console.warn('tree.glb load failed, falling back to cones', e);
      const geom = new THREE.ConeGeometry(1, 1, 6);
      const mat = new THREE.MeshStandardMaterial({ color: 0x2f5a2c, roughness: 0.9 });
      const mesh = new THREE.InstancedMesh(geom, mat, trs.length);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < trs.length; i++) {
        const t = trs[i];
        const size = 18;
        const h = size * 1.2;
        dummy.position.set(t.x, terrainHeight(t.x, t.y) * 600 + h / 2, t.y);
        dummy.scale.set(size * 0.9, h, size * 0.9);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      scene3D.add(mesh);
      osmMeshes3D.push(mesh);
    }
  }
}

function init3D() {
  if (threeReady) return;
  if (typeof THREE === 'undefined') { console.warn('Three.js not loaded'); return; }
  const vw = canvas.clientWidth || window.innerWidth, vh = canvas.clientHeight || window.innerHeight;
  renderer3D = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer3D.setSize(vw, vh);
  renderer3D.setPixelRatio(window.devicePixelRatio || 1);
  renderer3D.domElement.style.position = 'absolute';
  renderer3D.domElement.style.left = '0';
  renderer3D.domElement.style.top = '0';
  renderer3D.domElement.style.zIndex = '0';
  renderer3D.domElement.style.pointerEvents = 'none';
  renderer3D.domElement.style.touchAction = 'none';
  canvas.parentNode.insertBefore(renderer3D.domElement, canvas);
  canvas.style.position = 'relative';
  canvas.style.zIndex = '1';
  canvas.style.background = 'transparent';

  scene3D = new THREE.Scene();
  scene3D.background = new THREE.Color(0x070a0d);
  scene3D.fog = new THREE.Fog(0x070a0d, 12000, 32000);

  camera3D = new THREE.PerspectiveCamera(55, vw / vh, 100, 60000);

  // Lights.
  const hemi = new THREE.HemisphereLight(0x9bb8d8, 0x1a2a18, 0.6);
  scene3D.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff2d0, 1.1);
  sun.position.set(8000, 18000, 6000);
  scene3D.add(sun);

  // Terrain mesh from terrainHeight.
  const seg = 120;
  const geo = new THREE.PlaneGeometry(WORLD_W, WORLD_H, seg, seg);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    // PlaneGeometry is in XY; map world x->x, world y-> -z (or y). Use x,z plane.
    const h = terrainHeight(x + WORLD_W / 2, -y + WORLD_H / 2) * 600;
    pos.setZ(i, h);
  }
  geo.computeVertexNormals();
  // Apply satellite texture for real-world look.
  const satTex = new THREE.TextureLoader().load('bialystok_sat_stitched.jpg');
  satTex.wrapS = THREE.ClampToEdgeWrapping;
  satTex.wrapT = THREE.ClampToEdgeWrapping;
  const mat = new THREE.MeshStandardMaterial({ map: satTex, roughness: 0.85, metalness: 0.05, flatShading: false });
  terrainMesh3D = new THREE.Mesh(geo, mat);
  terrainMesh3D.rotation.x = -Math.PI / 2;
  terrainMesh3D.position.set(WORLD_W / 2, 0, WORLD_H / 2);
  scene3D.add(terrainMesh3D);

  // Procedural props only on the default (Test) map.
  if (!isBialystok()) buildProps3D();
  // Building meshes tracked separately.
  buildings3D.clear();
  rebuildBuildingMeshes3D();

  // Unit 3D models are created lazily in update3D().

  threeReady = true;
}


function rebuildBuildingMeshes3D() {
  if (!scene3D) return;
  const map = buildings3D;
  const alive = new Set(state.buildings.filter(b => !b.dead));
  // Remove dead.
  for (const [b, m] of [...map.entries()]) {
    if (!alive.has(b)) { scene3D.remove(m); map.delete(b); }
  }
  // Add new.
  for (const b of state.buildings) {
    if (b.dead || map.has(b)) continue;
    const col = b.team === 'player' ? 0x3fa9ff : 0xff5a5a;
    const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.6, metalness: 0.2 });
    const r = b.radius || 40;
    const h = (b.type === 'hq' ? 120 : 60);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(r * 1.6, h, r * 1.6), mat);
    mesh.position.set(b.x, terrainHeight(b.x, b.y) * 600 + h / 2, b.y);
    scene3D.add(mesh);
    map.set(b, mesh);
  }
}

function rebuildTerrainMesh3D() {
  if (!terrainMesh3D) return;
  const pos = terrainMesh3D.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const h = terrainHeight(x + 10000, -y + 10000) * 600;
    pos.setZ(i, h);
  }
  pos.needsUpdate = true;
  terrainMesh3D.geometry.computeVertexNormals();
}

function update3D(dt) {
  if (!threeReady || !view3D) return;
  // Camera follows the 2D camera.
  const cam = state.cam;
  const vw = canvas.clientWidth, vh = canvas.clientHeight;
  const cx = cam.x + vw / (2 * cam.zoom);
  const cy = cam.y + vh / (2 * cam.zoom);
  const dist = 14000 / Math.max(0.3, cam.zoom);
  camera3D.position.set(cx, dist, cy + dist * 0.6);
  camera3D.lookAt(cx, 0, cy);
  camera3D.aspect = vw / vh;
  camera3D.updateProjectionMatrix();
  renderer3D.setSize(vw, vh);

  rebuildBuildingMeshes3D();

  // Update unit 3D models.
  const alive = new Set(state.units.filter(u => !u.dead));
  for (const [u, g] of [...unitModels3D.entries()]) {
    if (!alive.has(u)) { scene3D.remove(g); unitModels3D.delete(u); continue; }
    g.position.set(u.x, terrainHeight(u.x, u.y) * 600, u.y);
    g.rotation.y = -(u.angle || 0) - Math.PI / 2;
  }
  // Add new units.
  for (const u of state.units) {
    if (u.dead || unitModels3D.has(u)) continue;
    const type = unitModelType(u);
    const template = unitModelCache3D.get(type);
    if (!template) {
      loadUnitModelTemplate3D(type).then(t => {
        if (!t || u.dead || unitModels3D.has(u)) return;
        const clone = t.clone(true);
        if (u.team !== 'player') {
          clone.traverse(o => { if (o.isMesh && o.material) { const m = o.material.clone(); if (m.color) m.color.lerp(new THREE.Color(0xff4444), 0.35); o.material = m; } });
        }
        clone.position.set(u.x, terrainHeight(u.x, u.y) * 600, u.y);
        clone.rotation.y = -(u.angle || 0) - Math.PI / 2;
        scene3D.add(clone);
        unitModels3D.set(u, clone);
      });
      continue;
    }
    const clone = template.clone(true);
    if (u.team !== 'player') {
      clone.traverse(o => { if (o.isMesh && o.material) { const m = o.material.clone(); if (m.color) m.color.lerp(new THREE.Color(0xff4444), 0.35); o.material = m; } });
    }
    clone.position.set(u.x, terrainHeight(u.x, u.y) * 600, u.y);
    clone.rotation.y = -(u.angle || 0) - Math.PI / 2;
    scene3D.add(clone);
    unitModels3D.set(u, clone);
  }

  // Selection rings on the ground for selected soldiers.
  const selSet = new Set((state.selection || []).filter(e => e && !e.dead && e.kind === 'soldier'));
  for (const [u, ring] of [...selectionRings3D.entries()]) {
    if (!selSet.has(u)) { scene3D.remove(ring); selectionRings3D.delete(u); }
  }
  for (const u of selSet) {
    if (selectionRings3D.has(u)) continue;
    const r = u.radius || 6;
    const ringGeo = new THREE.RingGeometry(r + 4, r + 7, 24);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x7dffb2, transparent: true, opacity: 0.8, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    scene3D.add(ring);
    selectionRings3D.set(u, ring);
  }
  for (const [u, ring] of selectionRings3D.entries()) {
    ring.position.set(u.x, terrainHeight(u.x, u.y) * 600 + 2, u.y);
  }

  renderer3D.render(scene3D, camera3D);
}

function toggle3D() {
  // 3D terrain map only: 2D view is disabled.
  return;
}


function init() {
  newGame('m1');
  buildHud();
  initMenu();

  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', onMouseUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  if (els.zoomSlider) els.zoomSlider.addEventListener('input', () => {
    if (!state || screen !== 'game' || state.over || state.paused) return;
    setZoomAround(zoomFromSlider(parseFloat(els.zoomSlider.value)), window.innerWidth / 2, window.innerHeight / 2);
  });
  document.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('resize', resize);
  window.addEventListener('blur', () => {
    if (!state) return;
    state.keys = {};
    state.mouse.down = false;
    state.mouse.dragging = false;
    state.miniDrag = false;
    touch = null;
  });

  mini.addEventListener('mousedown', e => {
    if (e.button !== 0 || !state || screen !== 'game' || state.over) return;
    e.stopPropagation();
    state.miniDrag = true;
    miniMove(e);
  });
  const miniTouch = e => {
    if (!state || screen !== 'game' || state.over) return;
    e.preventDefault();
    const t = e.touches[0];
    if (t) miniMove({ clientX: t.clientX, clientY: t.clientY });
  };
  mini.addEventListener('touchstart', miniTouch, { passive: false });
  mini.addEventListener('touchmove', miniTouch, { passive: false });

  // Sound can start only after a user gesture: unlock it on the first click, tap or key press.
  window.addEventListener('pointerdown', unlockAudio, { capture: true });
  window.addEventListener('keydown', unlockAudio, { capture: true });
  window.addEventListener('touchstart', unlockAudio, { capture: true, passive: true });

  window.__game = { get state() { return state; }, get screen() { return screen; }, get settings() { return settings; }, get audio() { return audio; } };
  canvas.addEventListener('touchstart', onTouchStart, { passive: false });
  canvas.addEventListener('touchmove', onTouchMove, { passive: false });
  canvas.addEventListener('touchend', onTouchEnd, { passive: false });
  canvas.addEventListener('touchcancel', onTouchEnd, { passive: false });

  requestAnimationFrame(frame);
}

init();
