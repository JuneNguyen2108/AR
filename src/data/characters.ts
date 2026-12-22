export const CATEGORIES = {
  avengers: { name: 'Avengers', colour: '#ee5a36' },
  fantastic: { name: 'Fantastic Four', colour: '#5b9bea' },
  xmen: { name: 'X-Men', colour: '#f2b92c' },
  dc: { name: 'DC', colour: '#8fb0a4' },
  anime: { name: 'Anime', colour: '#f58fae' },
} as const;
export type CategoryId = keyof typeof CATEGORIES;

export interface Power {
  name: string;
  /** What the player physically does. */
  move: string;
  /** What it does to enemies. */
  effect: string;
}

export interface Character {
  id: string;
  name: string;
  category: CategoryId;
  role: 'Blaster' | 'Bruiser' | 'Controller' | 'Defender' | 'Summoner' | 'Marksman';
  /** AR equipment to attach, designed in the powers phase. */
  gear: string[];
  powers: [Power, Power, Power];
  /** Alternative suits. The first ready one is used by default. */
  versions?: Version[];
}

export interface Version { id: string; name: string; from: string; strength: string; ready: boolean }

const p = (name: string, move: string, effect: string): Power => ({ name, move, effect });

/** The one source for the roster. Research behind each entry: docs/characters/. */
export const CHARACTERS: Character[] = [
  { id: 'iron-man', name: 'Iron Man', category: 'avengers', role: 'Blaster', gear: ['Helmet', 'Palm emitters', 'Chest light'], powers: [
    p('Palm blast', 'Raise an open palm to the screen', 'Fast single-target shot'),
    p('Chest beam', 'Hold both fists at your ribs, elbows out', 'Charged beam down one lane'),
    p('Micro missiles', 'Raise one forearm, fist closed', 'Homes in on up to six enemies')],
    versions: [
      { id: 'mark-3', name: 'Mark III', from: 'Iron Man', strength: 'All-rounder: fast shots, beam and missiles', ready: true },
      { id: 'hulkbuster', name: 'Hulkbuster', from: 'Age of Ultron', strength: 'Slow and huge: heavy punches', ready: false },
      { id: 'nano', name: 'Nano suit', from: 'Endgame', strength: 'Changes shape: builds weapons from the suit', ready: false },
    ] },
  { id: 'captain-america', name: 'Captain America', category: 'avengers', role: 'Defender', gear: ['Helmet', 'Forearm shield'], powers: [
    p('Shield throw', 'Swing your forearm across your body', 'Bounces between enemies'),
    p('Block', 'Hold your forearm in front of your chest', 'Stops incoming attacks'),
    p('Ground slam', 'Bring a raised fist down', 'Knocks back the front row')] },
  { id: 'hawkeye', name: 'Hawkeye', category: 'avengers', role: 'Marksman', gear: ['Bow', 'Quiver', 'Arm guard'], powers: [
    p('Precision arrow', 'Draw one hand back to your cheek, then open it', 'Long-range critical hit'),
    p('Explosive arrow', 'Hold the draw for a full charge', 'Blast on impact'),
    p('Split arrow', 'Tilt the bow sideways and release', 'Spreads across all lanes')] },
  { id: 'doctor-strange', name: 'Doctor Strange', category: 'avengers', role: 'Controller', gear: ['High-collar cloak', 'Hand mandalas', 'Amulet'], powers: [
    p('Mandala shield', 'Open both hands fully, all ten fingers', 'Wards that block and burn'),
    p('Portal', 'One palm open, circle two fingers of the other hand', 'Sends enemies back to the start'),
    p('Energy whip', 'Touch your fists together, then pull them apart', 'A whip between your fists for close enemies')] },
  { id: 'scarlet-witch', name: 'Scarlet Witch', category: 'avengers', role: 'Controller', gear: ['Pointed headpiece', 'Hand energy'], powers: [
    p('Hex bolt', 'Curl your fingers, then push out', 'Energy shot that curses'),
    p('Lift', 'Raise both hands, palms up', 'Lifts enemies off the ground'),
    p('Chaos wave', 'Hands together, then sweep them apart', 'Hits every lane')] },
  { id: 'thor', name: 'Thor', category: 'avengers', role: 'Bruiser', gear: ['Winged helmet', 'Hammer', 'Cape'], powers: [
    p('Hammer throw', 'Overhand throwing swing', 'Flies out, returns to your hand'),
    p('Call lightning', 'Raise a fist straight up', 'Strikes and chains between enemies'),
    p('Thunder clap', 'Clap your hands', 'Stuns the front row')] },
  { id: 'war-machine', name: 'War Machine', category: 'avengers', role: 'Marksman', gear: ['Heavy helmet', 'Shoulder cannon', 'Wrist guns'], powers: [
    p('Shoulder cannon', 'Turn your head to aim, one fist up', 'Rapid fire where you look'),
    p('Wrist guns', 'Punch both fists forward and hold', 'Sustained damage in one lane'),
    p('Missile barrage', 'Cross your arms, then open them', 'Area damage, long recharge')] },
  { id: 'thanos', name: 'Thanos', category: 'avengers', role: 'Bruiser', gear: ['Heavy helm', 'Six-gem gauntlet'], powers: [
    p('Power punch', 'Punch with your gauntlet hand', 'Shockwave down one lane'),
    p('Gravity crush', 'Open hand, then slowly close your fist', 'Pulls enemies together'),
    p('Snap', 'Touch thumb to middle finger, then flick', 'Removes half the wave, once per game')] },
  { id: 'ultron', name: 'Ultron', category: 'avengers', role: 'Summoner', gear: ['Metal faceplate', 'Glowing hand cores'], powers: [
    p('Energy beam', 'Point an open hand and hold', 'Continuous beam'),
    p('Drone swarm', 'Raise both arms wide', 'Summons helper drones'),
    p('Override', 'Hand to temple', 'Turns an enemy robot to your side')] },
  { id: 'spider-man', name: 'Spider-Man', category: 'avengers', role: 'Controller', gear: ['Full mask', 'Wrist launchers'], powers: [
    p('Web shot', 'Thumb, index and little finger out', 'Sticks one enemy in place'),
    p('Web net', 'Same hand sign with both hands', 'Slows a whole lane'),
    p('Web yank', 'Web shot, then pull your arm back', 'Slams a flyer to the ground')] },

  { id: 'doctor-doom', name: 'Dr. Doom', category: 'fantastic', role: 'Controller', gear: ['Metal mask', 'Hood', 'Gauntlets'], powers: [
    p('Gauntlet bolt', 'Punch one fist forward', 'Shock that chains'),
    p('Rune ring', 'Hold both open hands out to your sides', 'Burning ring on the ground'),
    p('Force field', 'Cross your forearms', 'Reflects projectiles')] },
  { id: 'sue-storm', name: 'Sue Storm', category: 'fantastic', role: 'Defender', gear: ['Force-field bubble', 'Suit collar'], powers: [
    p('Force wall', 'Push both palms forward', 'Blocks a lane'),
    p('Vanish', 'Cross your hands over your face', 'Enemies lose their target'),
    p('Field crush', 'Bring your palms together slowly', 'Squeezes trapped enemies')] },

  { id: 'cyclops', name: 'Cyclops', category: 'xmen', role: 'Blaster', gear: ['Single-lens visor'], powers: [
    p('Eye beam', 'Fingers to one temple, turn your head to aim', 'Beam follows your head'),
    p('Wide beam', 'Both hands to your temples', 'Lower damage across all lanes'),
    p('Ricochet', 'Fingers to one temple, then nod', 'Beam bounces between enemies')] },
  { id: 'magneto', name: 'Magneto', category: 'xmen', role: 'Controller', gear: ['Open-face helmet', 'Cape'], powers: [
    p('Metal storm', 'Sweep an open hand across the screen', 'Throws scrap at a lane'),
    p('Crush', 'Reach out and close your fist', 'Big damage to robots'),
    p('Magnetic lift', 'Raise both hands slowly', 'Holds all metal enemies in the air')] },

  { id: 'batman', name: 'Batman', category: 'dc', role: 'Marksman', gear: ['Eared cowl', 'Cape', 'Utility belt'], powers: [
    p('Throwing blade', 'Flick your wrist outwards', 'Fast throws, high critical'),
    p('Grapple', 'Point a fist up, then pull down', 'Drags a flyer down'),
    p('Smoke bomb', 'Throw your open hand down', 'Blinds and slows the front row')] },
  { id: 'superman', name: 'Superman', category: 'dc', role: 'Bruiser', gear: ['Cape', 'Eye glow'], powers: [
    p('Heat vision', 'Both fists at your hips, look at a target', 'Burning beam follows your head'),
    p('Freeze breath', 'Lean in with your mouth rounded', 'Freezes a lane'),
    p('Flying punch', 'One fist straight up, then forward', 'Charges through a lane')] },
  { id: 'wonder-woman', name: 'Wonder Woman', category: 'dc', role: 'Defender', gear: ['Tiara', 'Wrist cuffs', 'Glowing lasso'], powers: [
    p('Bracer shockwave', 'Cross your wrists, then push out', 'Knocks back every lane'),
    p('Lasso', 'Circle one hand overhead, then throw', 'Binds one strong enemy'),
    p('Tiara throw', 'Hand to forehead, then flick out', 'Returning blade')] },

  { id: 'naruto', name: 'Naruto', category: 'anime', role: 'Summoner', gear: ['Forehead protector', 'Spiky wig', 'Cheek marks'], powers: [
    p('Shadow clones', 'Cross two fingers over two fingers', 'Clones fight beside you'),
    p('Spiral sphere', 'One palm up, circle the other hand above it', 'Heavy hit at close range'),
    p('Wind star', 'Raise one open hand, then throw', 'Large area damage')] },
  { id: 'son-goku', name: 'Son Goku', category: 'anime', role: 'Blaster', gear: ['Spiky wig', 'Energy aura'], powers: [
    p('Energy wave', 'Cup hands at your hip, then push forward', 'Charged beam down one lane'),
    p('Teleport strike', 'Two fingers to your forehead', 'Jumps to the strongest enemy'),
    p('Power up', 'Fists down by your sides, hold', 'Golden aura, more damage')] },
];

export const characterById = (id: string) => CHARACTERS.find((c) => c.id === id);
