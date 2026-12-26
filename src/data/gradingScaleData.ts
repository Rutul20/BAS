// Comprehensive Card Grading Data for BAS Grading Authority

export interface Grade {
  number: number
  displayNumber: string
  name: string
  tier: 'pristine' | 'mint' | 'near-mint' | 'excellent' | 'vintage'
  description: string
  centering: string
  corners: string
  edges: string
  surface: string
  characteristics: string[]
  idealCondition: string
}

// Complete 10-point scale with all 19 official grades as requested
export const gradingScale: Grade[] = [
  {
    number: 10,
    displayNumber: '10',
    name: 'Gem Mint',
    tier: 'pristine',
    description: 'The absolute pinnacle of card preservation. Pristine in every dimension under 10x magnification. No imperfections visible even to trained professional eyes.',
    centering: '50/50 front (or within 55/45), 60/40 or better reverse',
    corners: 'Four razor-sharp corners with flawless alignment and zero fraying',
    edges: 'Pristine, crisp edge cut with complete absence of whitening or chipping',
    surface: 'Immaculate gloss, zero scratches, print spots, roller lines, or blemishes',
    characteristics: [
      'Virtually perfect centering with balanced border borders',
      'Original factory gloss and foil sheen fully intact',
      'Zero microscopic whitening along any border or cut line',
      'Corners maintain original laser-cut sharpness',
      'Card stock rigid, completely flat with zero warping'
    ],
    idealCondition: 'Fewer than 3% of all inspected cards achieve this flawless distinction. Represents a museum-grade archival collectible.'
  },
  {
    number: 9.5,
    displayNumber: '9.5',
    name: 'Mint+',
    tier: 'pristine',
    description: 'An exceptional high-end card that missed Gem Mint 10 on only a solitary, microscopic sub-grade nuance detectable solely under laboratory magnification.',
    centering: '52/48 or better front, 65/35 or better reverse',
    corners: 'Sharp corners with at most one nearly imperceptible microscopic pinpoint',
    edges: 'Clean edges with almost zero handling evidence',
    surface: 'Flawless surface with perhaps a microscopic factory print dot',
    characteristics: [
      'Outstanding centering that approaches perfect symmetry',
      'Full original gloss and color vibrancy',
      'Corners sharp to the naked eye under normal daylight',
      'Card stock pristine with factory stiffness'
    ],
    idealCondition: 'A top-tier collector grade for modern ultra-modern and vintage specimens alike.'
  },
  {
    number: 9,
    displayNumber: '9',
    name: 'Mint',
    tier: 'mint',
    description: 'A superb, clean, and sharp card with only minor flaws that do not detract from overall presentation and eye appeal.',
    centering: '55/45 or better front, 70/30 or better reverse',
    corners: 'Sharp corners; microscopic softness allowed on a single corner',
    edges: 'Clean edges with minimal factory rough cut or faint pinpoint speck',
    surface: 'High gloss with zero scratches; minor factory print imperfection permitted',
    characteristics: [
      'Strong centering within 55/45 parameters',
      'Vibrant original color and deep ink saturation',
      'Minimal handling evidence from pack opening',
      'Rigid, flat card stock'
    ],
    idealCondition: 'The standard benchmark for pristine modern pack-pulled cards.'
  },
  {
    number: 8.5,
    displayNumber: '8.5',
    name: 'Near Mint/Mint+',
    tier: 'mint',
    description: 'A premium Near Mint/Mint card featuring superior eye appeal with slight factory or handling touches that prevent a straight Mint 9.',
    centering: '58/42 or better front, 75/25 reverse',
    corners: 'Sharp corners with subtle touch of wear on one corner',
    edges: 'Very clean edges with faint whitening on one side',
    surface: 'Smooth surface; minor factory print line or speck allowed',
    characteristics: [
      'Very appealing centering and border balance',
      'Original gloss preserved across both sides',
      'No creases, indentations, or heavy marks',
      'Corners sharp with minor softness under 10x magnification'
    ],
    idealCondition: 'High investment value with exceptional aesthetic appeal.'
  },
  {
    number: 8,
    displayNumber: '8',
    name: 'Near Mint/Mint',
    tier: 'near-mint',
    description: 'An attractive, high-end card showing minor wear visible upon close inspection. Retains strong collector appeal and solid market standing.',
    centering: '60/40 or better front, 75/25 reverse',
    corners: 'Slight fraying or minor touch on two corners',
    edges: 'Minor edge chipping or whitening limited to small localized regions',
    surface: 'Minor surface scratch visible only under angled light; no creases',
    characteristics: [
      'Solid centering with acceptable visual balance',
      'Light handling wear consistent with careful sleeve removal',
      'Sharp overall impression in protective holder',
      'Card stock flat with clean borders'
    ],
    idealCondition: 'Standard grade for vintage cards from the 1980s to 1990s kept in protective binders.'
  },
  {
    number: 7.5,
    displayNumber: '7.5',
    name: 'Near Mint+',
    tier: 'near-mint',
    description: 'A card that exceeds Near Mint 7 standards in eye appeal and centering, but exhibits subtle multi-factor wear that limits a grade of 8.',
    centering: '62/38 or better front, 80/20 reverse',
    corners: 'Minor corner touch visible under standard lighting',
    edges: 'Noticeable light whitening on two edges',
    surface: 'Minor surface friction or print defect; clean appearance',
    characteristics: [
      'Well-centered card with clear imagery and text',
      'Free of structural bends, creases, or surface indents',
      'Minor localized edge wear noticeable upon close inspection'
    ],
    idealCondition: 'A strong collectible grade for vintage and pre-modern gaming cards.'
  },
  {
    number: 7,
    displayNumber: '7',
    name: 'Near Mint',
    tier: 'near-mint',
    description: 'Shows slight handling wear such as minor corner fraying, small edge whitening, or faint surface scratches, yet retains great overall visual presentation.',
    centering: '65/35 or better front, 80/20 reverse',
    corners: 'Slight rounding on two corners or wear on all four',
    edges: 'Visible light chipping or whitening along multiple edges',
    surface: 'Minor scratches or scuffs; gloss remains evident',
    characteristics: [
      'Acceptable centering within 65/35 front borders',
      'No deep scratches or moisture damage',
      'Original color saturation remains sharp',
      'Card lies flat'
    ],
    idealCondition: 'A very respectable grade for vintage cards from the 1960s-1970s.'
  },
  {
    number: 6.5,
    displayNumber: '6.5',
    name: 'Excellent/Near Mint+',
    tier: 'excellent',
    description: 'Bridges Excellent and Near Mint. Eye appeal is above average, but noticeable corner softness or moderate edge whitening is present.',
    centering: '70/30 or better front, 85/15 reverse',
    corners: 'Noticeable corner softness or minor blunting',
    edges: 'Moderate edge chipping or continuous light whitening',
    surface: 'Surface may show minor scuffs, print lines, or small pressure point',
    characteristics: [
      'Good eye appeal from arm length',
      'Moderate edge wear visible without magnification',
      'No severe creases or structural tears'
    ],
    idealCondition: 'Popular for mid-tier vintage collectors seeking high eye appeal at affordable prices.'
  },
  {
    number: 6,
    displayNumber: '6',
    name: 'Excellent/Near Mint',
    tier: 'excellent',
    description: 'A solid card with obvious surface wear, moderate edge whitening, or slight corner rounding. Free from severe damage.',
    centering: '70/30 or better front, 90/10 reverse',
    corners: 'Moderate corner rounding or fuzziness on multiple corners',
    edges: 'Edge whitening noticeable along top and bottom edges',
    surface: 'Several light scratches or minor loss of original gloss',
    characteristics: [
      'Original artwork and text completely legible',
      'Visible handling wear from casual play or unsleeved storage',
      'No heavy creasing or peeling corners'
    ],
    idealCondition: 'Common grade for lightly played Pokémon or Magic cards from early sets.'
  },
  {
    number: 5.5,
    displayNumber: '5.5',
    name: 'Excellent+',
    tier: 'excellent',
    description: 'Displays multiple minor wear factors but maintains respectable eye appeal with no major creasing across the central artwork.',
    centering: '75/25 or better front, 90/10 reverse',
    corners: 'Visible corner rounding with fibers exposed',
    edges: 'Noticeable chipping and whitening across all borders',
    surface: 'Scuffs and minor indentations; no heavy paper breakdown',
    characteristics: [
      'Fairly centered with identifiable artwork',
      'No staining, handwriting, or severe moisture damage',
      'May have a faint micro-crease outside the central subject'
    ],
    idealCondition: 'Clean binder card that displays well in a protective slab.'
  },
  {
    number: 5,
    displayNumber: '5',
    name: 'Excellent',
    tier: 'excellent',
    description: 'Shows moderate wear across all areas. Corners have definite rounding, edges show noticeable chipping, and surface gloss is reduced.',
    centering: '75/25 or better front, 90/10 reverse',
    corners: 'Definite corner rounding across all four corners',
    edges: 'Whitening and slight roughness along edges',
    surface: 'Surface scratches, minor print defects, possible hairline crease',
    characteristics: [
      'Moderate play wear or binder album ring impressions',
      'Artwork colors may show slight fading from age',
      'No structural separation of card layers'
    ],
    idealCondition: 'Typical grade for vintage cards played without card sleeves in the 1970s and 1980s.'
  },
  {
    number: 4.5,
    displayNumber: '4.5',
    name: 'Very Good/Excellent+',
    tier: 'vintage',
    description: 'Exhibits wear typical of a card enjoyed in regular games or handled frequently, but still complete and structurally intact.',
    centering: '80/20 or better front, 90/10 reverse',
    corners: 'Rounded corners with light fraying',
    edges: 'Significant whitening along multiple borders',
    surface: 'Moderate scratches, loss of gloss, light surface crease',
    characteristics: [
      'Card is complete with original dimensions',
      'Surface wear evident in normal lighting',
      'No writing, tears, or major paper loss'
    ],
    idealCondition: 'Entry-level grade for holy grail vintage cards such as 1952 Mantle or Base Set Charizard.'
  },
  {
    number: 4,
    displayNumber: '4',
    name: 'Very Good/Excellent',
    tier: 'vintage',
    description: 'Evident handling wear including noticeable corner rounding, edge chipping, surface scratches, and a light crease that does not break paper fibers.',
    centering: '85/15 or better front, 90/10 reverse',
    corners: 'Heavily rounded corners without sharp points',
    edges: 'Widespread whitening and edge roughness',
    surface: 'Obvious surface scratches, slight soiling, light crease',
    characteristics: [
      'Clear subject visibility despite overall wear',
      'Lies reasonably flat in card slab',
      'Intact card structure without lamination peeling'
    ],
    idealCondition: 'Affordable collector grade for rare vintage cards.'
  },
  {
    number: 3.5,
    displayNumber: '3.5',
    name: 'Very Good+',
    tier: 'vintage',
    description: 'Shows significant wear but maintains better overall visual integrity than a straight Very Good 3.',
    centering: '85/15 or better front, 95/5 reverse',
    corners: 'Pronounced corner wear and blunting',
    edges: 'Substantial edge chipping and roughness',
    surface: 'Moderate creasing, scuffing, or light soiling',
    characteristics: [
      'All text and artwork remain discernible',
      'Creasing does not tear through the card core',
      'No missing pieces'
    ],
    idealCondition: 'Honest vintage survivor with character and history.'
  },
  {
    number: 3,
    displayNumber: '3',
    name: 'Very Good',
    tier: 'vintage',
    description: 'Shows heavy wear throughout. Corners are completely rounded, edges are rough with heavy whitening, and creasing is noticeable.',
    centering: '90/10 or better front, 95/5 reverse',
    corners: 'Rounded, blunt corners with fiber separation',
    edges: 'Extensive chipping, flaking, or whitening',
    surface: 'Multiple creases, scuff marks, surface dirt or faint staining',
    characteristics: [
      'Card has been extensively handled and played',
      'Creases may be visible across artwork',
      'Card remains intact without missing paper'
    ],
    idealCondition: 'Accessible grade for iconic vintage grail cards.'
  },
  {
    number: 2.5,
    displayNumber: '2.5',
    name: 'Good+',
    tier: 'vintage',
    description: 'A heavily worn card with pronounced defects, deep creases, or heavy edge fraying, but free from structural separation.',
    centering: '90/10 or better front, 95/5 reverse',
    corners: 'Severely rounded corners',
    edges: 'Rough, worn edges with possible small nick',
    surface: 'Heavy creasing, surface scuffing, loss of gloss',
    characteristics: [
      'Noticeable wear from across the room',
      'Card core remains structurally sound',
      'Original card identity is unmistakable'
    ],
    idealCondition: 'Valuable for complete set builders of rare vintage editions.'
  },
  {
    number: 2,
    displayNumber: '2',
    name: 'Good',
    tier: 'vintage',
    description: 'Heavily worn with obvious creasing, softened corners, widespread edge chipping, and surface soiling or loss of gloss.',
    centering: 'No centering minimum',
    corners: 'Completely blunt or worn corners',
    edges: 'Severe edge wear, chipping, and roughness',
    surface: 'Deep creases, scuffs, moderate staining, or pinholes',
    characteristics: [
      'Heavy signs of play or improper storage',
      'Artwork and text still identifiable',
      'No major missing pieces'
    ],
    idealCondition: 'Preserves authentic vintage treasures that survived playground trades.'
  },
  {
    number: 1.5,
    displayNumber: '1.5',
    name: 'Fair',
    tier: 'vintage',
    description: 'Extreme wear including multiple heavy creases, severe edge tears, heavy staining, or minor missing corner fragment.',
    centering: 'No minimum centering requirement',
    corners: 'Severely damaged, rounded, or torn',
    edges: 'Heavy flaking, nicks, and fiber separation',
    surface: 'Severe creasing, writing, major paper abrasions, stains',
    characteristics: [
      'Heavy structural breakdown of card fibers',
      'Card remains predominantly intact',
      'Recognizable as the authentic collectible'
    ],
    idealCondition: 'Guarantees authenticity and seals damaged historic pieces safely.'
  },
  {
    number: 1,
    displayNumber: '1',
    name: 'Poor',
    tier: 'vintage',
    description: 'The lowest numerical grade. The card exhibits catastrophic wear, extensive creasing, writing, missing pieces, or heavy staining.',
    centering: 'No minimum requirement',
    corners: 'Completely destroyed or partially missing',
    edges: 'Severely frayed, torn, or ragged',
    surface: 'Extensive deep creases, tears, surface scuffs, severe staining',
    characteristics: [
      'Card has survived extreme handling or environmental exposure',
      'Slabbed primarily for official authentication and preservation',
      'Subject and identification remain verifiable'
    ],
    idealCondition: 'Permanent encapsulation and verification for the rarest cards in history.'
  }
]
