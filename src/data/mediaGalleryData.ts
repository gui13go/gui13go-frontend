export interface VideoItem {
  id: string
  title: string
  path: string
  description: string
  category: 'Paper Animator' | 'Animations'
}

export interface PhotoItem {
  id: string
  title: string
  path: string
  tag: string
  year: string
  category: 'AI-generated' | 'Captured Moment' | 'Multiverse'
}

export interface SongItem {
  id: string
  title: string
  artist: string
  path: string
}

export const VIDEOS_LIST: VideoItem[] = [
  {
    id: 'paperanimator-obrigado',
    title: 'Paper Animator - Obrigado',
    path: '/videos/paperanimator_obrigado.mp4',
    description: "Paper animation of 'Obrigado' highlighted.",
    category: 'Paper Animator',
  },
  {
    id: 'paperanimator-thank-you',
    title: 'Paper Animator - thank You',
    path: '/videos/paperanimator_thank_you.mp4',
    description: "Paper animation of 'thank You' highlighted.",
    category: 'Paper Animator',
  },
  {
    id: 'paperanimator-guilherme-viegas',
    title: 'Paper Animator - Guilherme Viegas',
    path: '/videos/paperanimator_guilherme_viegas.mp4',
    description: "Paper animation of 'Guilherme Viegas' highlighted.",
    category: 'Paper Animator',
  },
  {
    id: 'blue-mass',
    title: 'Blue Mass',
    path: '/videos/blue_mass.mp4',
    description: 'Abstract blue mass visualization.',
    category: 'Animations',
  },
  {
    id: 'orange-lazy-cat',
    title: 'Orange Lazy Cat',
    path: '/videos/orange_lazy_cat.mp4',
    description: 'A lazy orange cat relaxing.',
    category: 'Animations',
  },
  {
    id: 'pink-grumpy-cat',
    title: 'Pink Grumpy Cat',
    path: '/videos/pink_grumpy_cat.mp4',
    description: 'A grumpy pink cat staring.',
    category: 'Animations',
  },
  {
    id: 'squeleton',
    title: 'Squeleton',
    path: '/videos/squeleton.mp4',
    description: 'Skeleton animation.',
    category: 'Animations',
  },
]

export const PHOTOS_LIST: PhotoItem[] = [
  { id: 'guigo1emma', title: 'Date with Emma', path: '/photos/guigo1emma.png', tag: 'AI-generated', year: '2025', category: 'AI-generated' },
  { id: 'guigo1sketch', title: 'Half Sketch', path: '/photos/guigo1sketch.png', tag: 'AI-generated', year: '2025', category: 'AI-generated' },
  { id: 'guigo2interestinghub', title: 'Interesting Hub 2', path: '/photos/guigo2interestinghub.png', tag: 'AI-generated', year: '2025', category: 'AI-generated' },
  { id: 'guigo1interestinghub', title: 'Interesting Hub 1', path: '/photos/guigo1interestinghub.png', tag: 'AI-generated', year: '2025', category: 'AI-generated' },
  { id: 'guigo1bigben', title: 'Guigo at the Big Ben', path: '/photos/guigo1bigben.png', tag: 'AI-generated', year: '2025', category: 'AI-generated' },
  { id: 'guigo1cloud', title: 'Guigo at the Cloud', path: '/photos/guigo1cloud.png', tag: 'AI-generated', year: '2025', category: 'AI-generated' },
  { id: 'guigo1socialnetwork', title: 'Guigo at the Social Network', path: '/photos/guigo1socialnetwork.png', tag: 'AI-generated', year: '2025', category: 'AI-generated' },
  { id: 'guigo1ww', title: 'Guigo with Walter White', path: '/photos/guigo1ww.png', tag: 'AI-generated', year: '2025', category: 'AI-generated' },
  { id: 'guigo1underwater', title: 'Guigo underwater shark', path: '/photos/guigo1underwater.png', tag: 'AI-generated', year: '2025', category: 'AI-generated' },
  { id: 'guigo-matrix5', title: 'Guigo in the Matrix 5', path: '/photos/guigo-matrix5.png', tag: 'AI-generated', year: '2025', category: 'AI-generated' },
  { id: 'guigo-zizek', title: 'Guigo & Zizek', path: '/photos/guigo.zizek.png', tag: 'AI-generated', year: '2025', category: 'AI-generated' },
  { id: 'himym-guigo-zizek', title: 'HIMYM Guigo & Zizek', path: '/photos/himym-guigo-zizek.png', tag: 'AI-generated', year: '2025', category: 'AI-generated' },
  { id: 'exterminator-guigo', title: 'Exterminator and Guigo', path: '/photos/exterminator-guigo.png', tag: 'AI-generated', year: '2025', category: 'AI-generated' },
  { id: 'guigo-spoon', title: 'Guigo with the Spoon', path: '/photos/guigo-spoon.png', tag: 'AI-generated', year: '2025', category: 'AI-generated' },
  { id: 'giant-guigo-fln', title: 'Giant Guigo FLN', path: '/photos/giant-guigo-fln.png', tag: 'AI-generated', year: '2025', category: 'AI-generated' },
  { id: 'img-20241123-1', title: 'Photo 2024-11-23', path: '/photos/IMG_20241123_111412287.jpg', tag: 'Captured Moment', year: '2024', category: 'Captured Moment' },
  { id: 'img-20241123-2', title: 'Photo 2024-11-23', path: '/photos/IMG_20241123_111502505.jpg', tag: 'Captured Moment', year: '2024', category: 'Captured Moment' },
  { id: 'pxl-20250530', title: 'Photo 2025-05-30', path: '/photos/PXL_20250530_161603787.jpg', tag: 'Captured Moment', year: '2025', category: 'Captured Moment' },
  { id: 'pxl-20250627', title: 'Photo 2025-06-27', path: '/photos/PXL_20250627_161717415.jpg', tag: 'Captured Moment', year: '2025', category: 'Captured Moment' },
  { id: 'pxl-20250711', title: 'Photo 2025-07-11', path: '/photos/PXL_20250711_155630798.jpg', tag: 'Captured Moment', year: '2025', category: 'Captured Moment' },
  { id: 'pxl-20250924', title: 'Photo 2025-09-24', path: '/photos/PXL_20250924_171042814.jpg', tag: 'Captured Moment', year: '2025', category: 'Captured Moment' },
  { id: 'pxl-20250928', title: 'Photo 2025-09-28', path: '/photos/PXL_20250928_121646101.MP.jpg', tag: 'Captured Moment', year: '2025', category: 'Captured Moment' },
  { id: 'pxl-20251005', title: 'Photo 2025-10-05', path: '/photos/PXL_20251005_095108269.jpg', tag: 'Captured Moment', year: '2025', category: 'Captured Moment' },
  { id: 'pxl-20251016', title: 'Photo 2025-10-16', path: '/photos/PXL_20251016_081614003.jpg', tag: 'Captured Moment', year: '2025', category: 'Captured Moment' },
  { id: 'guigo-rm-1', title: 'Guigo in Rick and Morty 1', path: '/photos/guigoRickMorty1.png', tag: 'Multiverse, AI-generated', year: '2025', category: 'Multiverse' },
  { id: 'guigo-rm-2', title: 'Guigo in Rick and Morty 2', path: '/photos/guigoRickMorty2.png', tag: 'Multiverse, AI-generated', year: '2025', category: 'Multiverse' },
  { id: 'guigo-rm-3', title: 'Guigo in Rick and Morty 3', path: '/photos/guigoRickMorty3.png', tag: 'Multiverse, AI-generated', year: '2025', category: 'Multiverse' },
  { id: 'guigo-rm-4', title: 'Guigo in Rick and Morty 4', path: '/photos/guigoRickMorty4.png', tag: 'Multiverse, AI-generated', year: '2025', category: 'Multiverse' },
  { id: 'luigi1guigo', title: 'Guigo as Luigi', path: '/photos/luigi1guigo.png', tag: 'Mushroom Kingdom, AI-generated', year: '2025', category: 'Multiverse' },
  { id: 'rb-pill', title: 'Red and Blue Pill', path: '/photos/rb_pill.png', tag: 'The Matrix, AI-generated', year: '2025', category: 'Multiverse' },
]

export const SONGS_LIST: SongItem[] = [
  { id: 'ocean-eyes', title: 'Ocean Eyes (Breakcore Mix)', artist: 'Atalea*', path: '/songs/ocean_eyes-breakcore_mix.mp3' },
  { id: 'devils-kiss', title: "Devil's Kiss (Breakcore Mix)", artist: 'Atalea*', path: '/songs/devil_s_kiss-breakcore_mix.mp3' },
  { id: 'jet-pilot', title: 'Jet Pilot', artist: 'System of a Down', path: '/songs/Jet_Pilot-System_of_a_down.mp3' },
  { id: 'somebody-else', title: 'Somebody Else', artist: 'Kings Of The Rollers', path: '/songs/Kings_Of_The_Rollers-Somebody_Else.mp3' },
  { id: 'we-got-the-power', title: 'We Got The Power (Claptone Remix)', artist: 'Gorillaz', path: '/songs/gorillaz-we_got_the_power_(claptone_remix).mp3' },
  { id: 'paranoid', title: 'Paranoid', artist: 'Hallucinator', path: '/songs/hallucinator-paranoid.mp3' },
  { id: 'suggestions', title: 'Suggestions', artist: 'System of a Down', path: '/songs/system_of_a_down-suggestions.mp3' },
  { id: 'think-its-done', title: "Think It's Done", artist: 'Katharsys', path: '/songs/katharsys-think_Its_done.mp3' },
  { id: 'yankis-de-mierda', title: 'Yankis de Mierda!', artist: 'Unknown', path: '/songs/yankis_de_mierda!.mp3' },
  { id: 'sleep-when-im-dead', title: "Sleep When I'm Dead", artist: 'Jack Kays', path: '/songs/jack_kays-sleep_when_i_m_dead.mp3' },
  { id: 'guten-morgen', title: 'Guten Morgen Sonnenschein', artist: 'Unknown', path: '/songs/guten_morgen_sonnenschein.mp3' },
  { id: 'beat-do-titanic', title: 'Beat do Titanic', artist: 'Unknown', path: '/songs/beat_do_titanic.mp3' },
]

