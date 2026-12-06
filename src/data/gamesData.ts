export type GameCategory =
  | 'Simulators & Driving'
  | 'Browser & Arcade'
  | 'Party & Trivia'
  | 'Retro & ROMs'
  | 'Game Creation & Learning'

export interface GameItem {
  name: string
  url: string
  description: string
  category: GameCategory
}

export const GAMES_LIST: GameItem[] = [
  {
    name: 'GeoFS',
    url: 'https://www.geo-fs.com/',
    description: 'An online flight simulator based on CesiumJS, allowing users to fly globally using satellite imagery.',
    category: 'Simulators & Driving',
  },
  {
    name: 'AirConsole',
    url: 'https://www.airconsole.com/',
    description: 'A cloud gaming platform that turns your browser into a console and smartphones into controllers.',
    category: 'Party & Trivia',
  },
  {
    name: 'Lostgamer.io',
    url: 'https://lostgamer.io/',
    description: "A 'GeoGuessr for videogames' where players guess their location within various video game maps.",
    category: 'Party & Trivia',
  },
  {
    name: 'ZType',
    url: 'https://zty.pe/',
    description: "A fast-paced typing shoot 'em up game where players defeat incoming enemies by typing words.",
    category: 'Browser & Arcade',
  },
  {
    name: 'Tough Love Arena',
    url: 'https://toughlovearena.com/',
    description: 'An indie browser fighting game with 6 unique characters and crisp rollback netcode.',
    category: 'Browser & Arcade',
  },
  {
    name: 'Drift Hunters',
    url: 'https://drift-hunters.co/drift-hunters-games',
    description: 'A popular browser-based 3D drifting game powered by the Unity engine with tunable cars.',
    category: 'Simulators & Driving',
  },
  {
    name: 'PlayGlenn',
    url: 'https://playglenn.com/',
    description: 'A 3D driving game that lets you explore a virtual rendition of the entire world in your browser.',
    category: 'Simulators & Driving',
  },
  {
    name: 'Motor Matchup',
    url: 'https://www.motormatchup.com/',
    description: 'A car specifications website and advanced drag race simulator allowing users to compare vehicles and simulate races.',
    category: 'Simulators & Driving',
  },
  {
    name: 'Romspedia',
    url: 'https://www.romspedia.com/',
    description: 'An online encyclopedia for ROMs and ISOs, offering a vast collection of game ROMs and ISOs for various retro consoles.',
    category: 'Retro & ROMs',
  },
  {
    name: 'Romsfun',
    url: 'https://romsfun.com/',
    description: 'A directory to browse and download ROMs and emulators for classic retro gaming consoles.',
    category: 'Retro & ROMs',
  },
  {
    name: 'Gambo.ai',
    url: 'https://www.gambo.ai/',
    description: 'An AI-powered no-code game development platform that allows users to create 2D platformer games using text prompts.',
    category: 'Game Creation & Learning',
  },
  {
    name: 'Lingo Looper',
    url: 'https://www.lingolooper.com/',
    description: 'Immerse yourself in real-world language conversations with interactive AI avatars.',
    category: 'Game Creation & Learning',
  },
]

