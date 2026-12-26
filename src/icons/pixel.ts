// Every pixel icon on the site, by name: 16x16 art saved 8x as public/icons/<name>.png by
// `node scripts/icons.mjs`. Add or change one here, run the script, and use it as <Icon name="..." />.
// src/icons/index.ts puts these and the line icons in one list.
//
// The style is Boxpix Studio's Social Icons Pack (whose own files are the `file` entries): a bold shape in
// one color ramp, outlined in a dark shade of it (darker along the bottom), lit along the top and shaded
// at the foot, with features in white. Three kinds:
//   tile: a rounded tile in a ramp carrying a white glyph ('#' is the glyph), for pages and support links.
//   art:  free 16x16 drawing, one character a pixel ('.' is clear), each character's color in `colors`.
//   file: a PNG kept as is in public/icons/, from the pack named.

/** Outline, bottom outline, light, base, shade: the pack's own ramps. */
export const RAMPS = {
  orange: ['6a2710', '46190a', 'ff7d38', 'fa5920', 'ab340e'],
  blue: ['0b2a5c', '061c40', '5aa9ff', '2d7ff0', '1a52b0'],
  teal: ['0d3b47', '08262e', '4fd1e6', '1fa3bd', '137a8f'],
  green: ['0f4a1e', '0a3314', '6ee27a', '2fbf4a', '1d8a33'],
  slate: ['2c3845', '202931', '8fa3b8', '64788e', '4f5e70'],
  pink: ['5c1a3a', '3d1027', 'ff8fc8', 'f0569f', 'b0336f'],
  yellow: ['5c3d05', '402a03', 'ffd24a', 'e8a710', 'b37a0a'],
  black: ['0c0c0c', '050505', '4d4d4d', '2a2a2a', '1c1c1c'],
} as const;

type Tile = { tile: keyof typeof RAMPS; glyph: string[] };
type Art = { art: string[]; colors: Record<string, string> };
type File = { file: string };
export type PixelSpec = Tile | Art | File;

const BOXPIX = 'Social Icons Pack by Boxpix Studio';

export const PIXEL = {
  // Pages (LANDING_NAV in src/site.ts).
  // A pencil.
  blog: { tile: 'orange', glyph: ['.......###', '......####', '.....####.', '....####..', '...####...', '..####....', '..#.##....', '.###......', '.##.......', '#.........'] },
  // A rocket with its window.
  projects: { tile: 'blue', glyph: ['...##...', '..####..', '..#..#..', '..#..#..', '..####..', '.######.', '##.##.##', '#..##..#', '...##...'] },
  // An hourglass, the sand run down.
  timeline: { tile: 'teal', glyph: ['########', '.#....#.', '..#..#..', '...##...', '...##...', '..####..', '.######.', '########'] },
  // A head and shoulders.
  resume: { tile: 'slate', glyph: ['..####..', '..####..', '..####..', '........', '.######.', '########', '########'] },

  // Ways to reach me (the Contact page).
  // An envelope, its flap folded down.
  letter: { tile: 'teal', glyph: ['##########', '##......##', '#.#....#.#', '#..#..#..#', '#...##...#', '#........#', '##########'] },
  // A calendar page, its rings on top.
  calendar: { tile: 'orange', glyph: ['.#.....#.', '#########', '#########', '#.......#', '#.#.#.#.#', '#.......#', '#.#.#.#.#', '#.......#', '#########'] },
  // A speech bubble.
  chat: { tile: 'green', glyph: ['.#######.', '#########', '##.#.#.##', '#########', '.#######.', '..##.....', '.#.......'] },

  // Support links (SUPPORT in src/site.ts), named after the platform.
  // A heart.
  'github-sponsors': { tile: 'pink', glyph: ['.##.##.', '#######', '#######', '#######', '.#####.', '..###..', '...#...'] },
  // A cup of coffee, steaming.
  'buy-me-a-coffee': { tile: 'yellow', glyph: ['.#.#.#...', '#.#.#....', '.........', '#######..', '#######.#', '#######.#', '#######..', '.#####...'] },
  'ko-fi': { file: BOXPIX },

  // Socials (SOCIALS in src/site.ts).
  discord: { file: BOXPIX },
  github: { file: BOXPIX },
  instagram: { file: BOXPIX },
  linkedin: { file: BOXPIX },
  // Medium's mark: a circle, an oval and a sliver.
  medium: { tile: 'black', glyph: ['.###......', '#####.##.#', '#####.##.#', '#####.##.#', '#####.##.#', '#####.##.#', '.###......'] },
  telegram: { file: BOXPIX },
  reddit: { file: BOXPIX },
  twitter: { file: BOXPIX },
  youtube: { file: BOXPIX },
  // Product Hunt's mark: a round badge with its P.
  'product-hunt': {
    art: [
      '................',
      '.....OOOOOO.....',
      '...OOLLLLLLOO...',
      '..OLBBBBBBBBLO..',
      '..OBBBBBBBBBBO..',
      '.OBBBWWWWWBBBBO.',
      '.OBBBWWWWWWBBBO.',
      '.OBBBWWBBWWBBBO.',
      '.oBBBWWBBWWBBBo.',
      '.oBBBWWWWWWBBBo.',
      '.oBBBWWWWWBBBBo.',
      '..oBBWWBBBBBBo..',
      '..oDBWWBBBBBDo..',
      '...ooDDDDDDoo...',
      '.....oooooo.....',
      '................',
    ],
    colors: { O: '6a2110', o: '46150a', L: 'ff9a7d', B: 'f0532f', D: 'b0361a', W: 'ffffff' },
  },

  // The about text's highlights (src/content/pages/landing.md).
  // weeblet: the OC's head, black hair with its tan streaks and the ahoge, square glasses, odd eyes.
  weeblet: {
    art: [
      '.......KK.......',
      '......KhK.......',
      '...KKKKKKKKKK...',
      '..KhhhHHHHHHHK..',
      '.KhhHTTHHTTHHHK.',
      '.KhHTTHHTTHHTHK.',
      'KHHHHHHHHHHHHHHK',
      'KHHSHHHSSHHHSHHK',
      'KHSSSSSSSSSSSSHK',
      'KHGGGGGSSGGGGGHK',
      'KHGWgSGGGGWbSGHK',
      'KHGggSGSSGbbSGHK',
      'KHGGGGGSSGGGGGHK',
      'KHpSSSSSSSSSSpHK',
      '.KHsSSSmmSSSsHK.',
      '..KKssssssssKK..',
    ],
    colors: { K: '17111f', H: '2f2645', h: '4c4070', T: 'b08a58', S: 'ffe8d6', s: 'f0bea2', G: '5e2b1c', W: 'ffffff', g: 'ffd23c', b: '52b8ff', p: 'ffa0a6', m: 'a0505c' },
  },
  // Construct Computer: its light blue four-lobed mark with two pill eyes.
  construct: {
    art: [
      '...OOOO..OOOO...',
      '..OLLLLOOLLLLO..',
      '.OLBBBBBBBBBBLO.',
      'OLBBBBBBBBBBBBLO',
      'OLBBBBBBBBBBBBBO',
      'OBBBBBBBBBBBBBBO',
      '.OBBwEBBBBwEBBO.',
      '.OBBEEBBBBEEBBO.',
      '.oBBEEBBBBEEBBo.',
      '.oBBEEBBBBEEBBo.',
      'oBBBBBBBBBBBBBBo',
      'oDBBBBBBBBBBBBDo',
      'oDBBBBBBBBBBBBDo',
      '.oDBBBBBBBBBBDo.',
      '..oDDDDooDDDDo..',
      '...oooo..oooo...',
    ],
    colors: { O: '1f4f8a', o: '143865', L: 'd8efff', B: '93cbf7', D: '5f9fdf', E: '15365e', w: '4f86c6' },
  },
  // Spitfire: its rune, two crossing blades, burning from red at the top to pale yellow at the foot.
  spitfire: {
    art: [
      '......KKKK......',
      '.....KKrrKK.....',
      '....KKrrrrKK....',
      '...KKrrKKrrKK...',
      '...KooKKKKooK...',
      '...KooKooKooK...',
      '...KooKoooKKK...',
      '...KKooKoooKK...',
      '...KKyyyKyyKK...',
      '...KKKyyyKyyK...',
      '...KyyKyyKyyK...',
      '...KyyKKKKyyK...',
      '...KKppKKppKK...',
      '....KKppppKK....',
      '.....KKppKK.....',
      '......KKKK......',
    ],
    colors: { K: '2a0d05', r: 'f4480a', o: 'ff7d18', y: 'ffa733', p: 'ffd98c' },
  },
  // Devtools (BetterIDEa, APM): an editor window, its title bar lit, </> in the code.
  devtools: {
    art: [
      '................',
      '.OOOOOOOOOOOOOO.',
      'OLLLLLLLLLLLLLLO',
      'OBWBWBWBBBBBBBDO',
      'OOOOOOOOOOOOOOOO',
      'OkkkkkkkkkkkkkkO',
      'OkkkkkkkkkkkkkkO',
      'OkkkgkkkkgkgkkkO',
      'okkgkkkkgkkkgkko',
      'okgkkkkkgkkkkgko',
      'okkgkkkgkkkkgkko',
      'okkkgkgkkkkgkkko',
      'okkkkkkkkkkkkkko',
      'okkkkkkkkkkkkkko',
      '.oooooooooooooo.',
      '................',
    ],
    colors: { O: '0f4a1e', o: '0a3314', L: '6ee27a', B: '2fbf4a', D: '1d8a33', W: 'ffffff', k: '10241a', g: '8dff9c' },
  },
  // 3dsDL: its app icon, a cyan SD card with a download label, a yellow arrow coming down into it.
  '3dsdl': {
    art: [
      '......ZZZZ......',
      '......ZYyZ......',
      '....ZYYYYYyZ....',
      '....OZYYYyZOOO..',
      '...OLLZYyZLLLO..',
      '..OLBBBZZBBBBO..',
      '..OBWWWaaWWWBO..',
      '..OBWWWaaWWWBO..',
      '..oBWaaaaaaWBo..',
      '..oBWWaaaaWWBo..',
      '..oBWWWaaWWWBo..',
      '..oBWWWWWWWWBo..',
      '..oBBBBBBBBBBo..',
      '..oDcDcDDcDcDo..',
      '..oDDDDDDDDDDo..',
      '...oooooooooo...',
    ],
    colors: { O: '0d4f6b', o: '093a50', L: '9fe8ff', B: '45c6ee', D: '2596c0', W: 'f4fbff', a: '2c6aa6', c: 'cfeeff', Z: '7a4a05', Y: 'ffd23a', y: 'e09a12' },
  },
  // sh23ds: its mark, nine red squares on black.
  sh23ds: {
    art: [
      '.OOOOOOOOOOOOOO.',
      'OrrrrKrrrrKrrrrO',
      'ORRRRKRRRRKRRRRO',
      'ORRRRKRRRRKRRRRO',
      'OddddKddddKddddO',
      'OKKKKKKKKKKKKKKO',
      'OrrrrKrrrrKrrrrO',
      'ORRRRKRRRRKRRRRO',
      'oRRRRKRRRRKRRRRo',
      'oddddKddddKddddo',
      'oKKKKKKKKKKKKKKo',
      'orrrrKrrrrKrrrro',
      'oRRRRKRRRRKRRRRo',
      'oRRRRKRRRRKRRRRo',
      'oddddKddddKddddo',
      '.oooooooooooooo.',
    ],
    colors: { O: '3d3535', o: '272121', K: '0a0a0a', r: 'e2353e', R: 'b3121b', d: '78090f' },
  },
  // Homebrew of the month: a gold trophy.
  trophy: {
    art: [
      '................',
      '..ZZZZZZZZZZZZ..',
      'ZZZLLLLLLLLLLZZZ',
      'Z.ZYWYYYYYYYDZ.Z',
      'Z.ZYWYYYYYYYDZ.Z',
      '.ZZYYYYYYYYYDZZ.',
      '...ZYYYYYYYDZ...',
      '....ZYYYYYDZ....',
      '.....zDDDDz.....',
      '......zYDz......',
      '......zYDz......',
      '.....zYYYDz.....',
      '....zLLLLLLz....',
      '...zYYYYYYYDz...',
      '...zDDDDDDDDz...',
      '...zzzzzzzzzz...',
    ],
    colors: { Z: '5c3d05', z: '402a03', L: 'ffd24a', Y: 'e8a710', D: 'b37a0a', W: 'ffffff' },
  },
} satisfies Record<string, PixelSpec>;

export type PixelName = keyof typeof PIXEL;
