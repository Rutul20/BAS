// The five example cards. Picking one shows its slab across the site.
export interface SlabCard {
  name: string
  set: string
  grade: string
  gradeName: string
  image: string
  // Printed on the slab's label. The cert numbers and sub-grades are examples, like the cards.
  series: string
  title: string
  detail: string
  cert: string
  subs: [string, string, string, string] // centering, corners, edges, surface
}

export interface ShowcaseCard extends SlabCard {
  id: string
}

const asset = (file: string): string => `${import.meta.env.BASE_URL}cards/${file}`

export const cards: ShowcaseCard[] = [
  {
    id: 'luffy',
    name: 'Monkey D. Luffy',
    set: 'Gum-Gum Red Hawk',
    grade: '10',
    gradeName: 'Gem Mint',
    image: asset('luffy.jpg'),
    series: '2023 ONE PIECE CARD GAME',
    title: 'MONKEY D. LUFFY (OP05-119)',
    detail: 'SECRET MANGA BACKGROUND \u2022 FOIL',
    cert: '#BAS-883190',
    subs: ['10', '10', '10', '9.5']
  },
  {
    id: 'dragon',
    name: 'Magma Blaze Dragon',
    set: 'Holographic foil',
    grade: '9.5',
    gradeName: 'Mint+',
    image: asset('magma-blaze-dragon.jpg'),
    series: 'HOLOGRAPHIC DRAGON SERIES',
    title: 'MAGMA BLAZE DRAGON LV. 72',
    detail: 'HOLOGRAPHIC FOIL',
    cert: '#BAS-771204',
    subs: ['9.5', '10', '9.5', '9.5']
  },
  {
    id: 'marcus',
    name: 'Marcus Davis',
    set: 'Skyline Crimson',
    grade: '9',
    gradeName: 'Mint',
    image: asset('marcus-davis.jpg'),
    series: "RETRO HOOPS '87",
    title: 'MARCUS "THE LEAP" DAVIS',
    detail: 'SKYLINE CRIMSON \u2022 TOP STAR ATHLETE',
    cert: '#BAS-640318',
    subs: ['9', '9', '9.5', '9']
  },
  {
    id: 'lotus',
    name: 'Black Lotus',
    set: 'Black Light',
    grade: '9.5',
    gradeName: 'Mint+',
    image: asset('black-lotus.jpg'),
    series: 'CAVULS COLLECTION',
    title: 'BLACK LOTUS',
    detail: 'BLACK LIGHT \u2022 HAND-PAINTED ART',
    cert: '#BAS-915527',
    subs: ['10', '9.5', '9.5', '9.5']
  },
  {
    id: 'kaira',
    name: 'Kaira Volt',
    set: 'Storm Couriers',
    grade: '10',
    gradeName: 'Gem Mint',
    image: asset('kaira-volt.jpg'),
    series: 'STORM COURIERS',
    title: 'KAIRA VOLT',
    detail: 'FIRST PRINT \u2022 FOIL',
    cert: '#BAS-204466',
    subs: ['10', '10', '9.5', '10']
  }
]
