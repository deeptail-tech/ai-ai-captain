// AI AI captain! — demo catalog.
// Brands, models and price levels are modelled on a real Italian chandlery's public listings (Nov 2026).
// All descriptions are written for this demo. This is a fictional store: no real orders are taken.

export const CATEGORIES = [
  { id: 'safety', name: 'Safety & Survival', name_el: 'Ασφάλεια', icon: '🛟' },
  { id: 'navigation', name: 'Navigation & Radio', name_el: 'Πλοήγηση & VHF', icon: '🧭' },
  { id: 'power', name: 'Engines & Electrics', name_el: 'Μηχανές & Ηλεκτρικά', icon: '⚡' },
  { id: 'maintenance', name: 'Maintenance', name_el: 'Συντήρηση', icon: '🧽' },
  { id: 'fun', name: 'Tenders & Toys', name_el: 'Φουσκωτά & Παιχνίδια', icon: '🏄' },
];

export const PRODUCTS = [
  // ---------- SAFETY ----------
  {
    id: 'hurricane-evo-290', sku: 'BMS-1001', category: 'safety', brand: 'Veleria San Giorgio',
    name: 'Hurricane EVO 290N Auto Lifejacket', name_el: 'Αυτόματο σωσίβιο Hurricane EVO 290N',
    price: 179.5, compare_at: 326.4, stock: 14, emoji: '🦺',
    short: 'Offshore-grade auto/manual inflatable with harness, spray hood and light already fitted.',
    specs: { Buoyancy: '290 N (275 N effective)', Activation: 'Automatic + manual (Halkey Roberts UML)', Standard: 'ISO 12402-2, harness ISO 12401', Wearer: 'Over 40 kg', Extras: 'Spray hood, crotch strap, emergency light, floating knife' },
    tags: ['lifejacket', 'inflatable', 'offshore', 'harness', 'sailing', 'adult'],
  },
  {
    id: 'airbag-smart-150', sku: 'BMS-1002', category: 'safety', brand: 'Kalamari Basics',
    name: 'Airbag Smart 150N Auto Lifejacket + Light', name_el: 'Αυτόματο σωσίβιο Airbag Smart 150N με φως',
    price: 66.5, compare_at: 140.13, stock: 42, emoji: '🦺',
    short: 'Slim auto-inflating lifejacket with automatic light. Comfortable enough that people actually wear it.',
    specs: { Buoyancy: '150 N', Activation: 'Automatic + manual', Light: 'Water-activated', Wearer: 'Adult' },
    tags: ['lifejacket', 'inflatable', 'adult', 'coastal'],
  },
  {
    id: 'airbag-smart-150-x4', sku: 'BMS-1003', category: 'safety', brand: 'Kalamari Basics',
    name: 'Airbag Smart 150N — Crew Pack of 4', name_el: 'Airbag Smart 150N — Πακέτο 4 τεμ.',
    price: 265.96, compare_at: 560.51, stock: 9, emoji: '🦺',
    short: 'Four auto lifejackets with lights. One for each crew member, plus nobody argues.',
    specs: { Contents: '4 × Airbag Smart 150N with auto light', 'Per unit': '€66.49' },
    tags: ['lifejacket', 'inflatable', 'crew', 'pack', 'adult', 'coastal'],
  },
  {
    id: 'samoa-150', sku: 'BMS-1004', category: 'safety', brand: 'Kalamari Basics',
    name: 'Samoa 150N Foam Lifejacket (Adult)', name_el: 'Σωσίβιο αφρού Samoa 150N (ενηλίκων)',
    price: 15.9, compare_at: 37.44, stock: 120, emoji: '🟠',
    short: 'Classic orange foam lifejacket. Zero maintenance, zero style points, 100% floaty.',
    specs: { Buoyancy: '150 N', Type: 'Foam (no inflation)', Wearer: 'Adult' },
    tags: ['lifejacket', 'foam', 'adult', 'budget'],
  },
  {
    id: 'baby-safe-150', sku: 'BMS-1005', category: 'safety', brand: 'Kalamari Basics',
    name: 'Baby Safe 150N Infant Lifejacket', name_el: 'Βρεφικό σωσίβιο Baby Safe 150N',
    price: 59.66, compare_at: 99.43, stock: 11, emoji: '👶',
    short: 'Infant lifejacket with head support and crotch strap. Smallest crew, biggest priority.',
    specs: { Buoyancy: '150 N', Wearer: 'Infant', Colour: 'Orange' },
    tags: ['lifejacket', 'child', 'infant', 'baby', 'kids'],
  },
  {
    id: 'ring-buoy-compact', sku: 'BMS-1006', category: 'safety', brand: 'Kalamari Basics',
    name: 'Approved Ring Buoy — Compact', name_el: 'Κυκλικό σωσίβιο εγκεκριμένο — Compact',
    price: 38.79, compare_at: 64.1, stock: 27, emoji: '🛟',
    short: 'Approved recreational ring buoy, compact size for small boats and RIBs.',
    specs: { Type: 'Ring buoy', Use: 'Recreational craft' },
    tags: ['ring buoy', 'lifebuoy', 'mob', 'rib'],
  },
  {
    id: 'ocean-signal-plb1', sku: 'BMS-1007', category: 'safety', brand: 'Ocean Signal',
    name: 'Ocean Signal rescueME PLB1', name_el: 'Ocean Signal PLB1 προσωπικός πομπός εντοπισμού',
    price: 364.89, compare_at: 544.61, stock: 3, emoji: '📡',
    short: 'Tiny personal locator beacon that clips to your lifejacket and calls the satellites for you.',
    specs: { Frequencies: '406.040 / 121.5 MHz', 'Battery life': '7 years (replaceable)', 'Operating time': '24+ hours', Waterproof: '15 m', GPS: '66-channel', Extras: 'Strobe, retractable antenna, no subscription', Note: 'Must be registered with the national Cospas-Sarsat authority' },
    tags: ['plb', 'beacon', 'epirb', 'mob', 'offshore', 'satellite'],
  },
  {
    id: 'flares-coastal-3nm', sku: 'BMS-1008', category: 'safety', brand: 'Kalamari Basics',
    name: 'Distress Flare Kit — Coastal (≤3 nm)', name_el: 'Σετ φωτοβολίδων — παράκτιο (≤3 ν.μ.)',
    price: 40.65, compare_at: 58.07, stock: 33, emoji: '🎆',
    short: 'Hand flares and smoke for close-to-shore boating. Ships by ground/ferry only (pyrotechnics).',
    specs: { Band: 'Up to 3 nautical miles', Shipping: 'Ground & ferry only — no air freight' },
    tags: ['flares', 'pyrotechnics', 'distress', 'coastal'],
  },
  {
    id: 'flares-50nm', sku: 'BMS-1009', category: 'safety', brand: 'Kalamari Basics',
    name: 'Distress Flare Kit — Offshore (≤50 nm)', name_el: 'Σετ φωτοβολίδων — ανοιχτή θάλασσα (≤50 ν.μ.)',
    price: 102.9, compare_at: 177.38, stock: 12, emoji: '🎆',
    short: 'Parachute rockets, hand flares and smoke for longer island hops.',
    specs: { Band: 'Up to 50 nautical miles', Shipping: 'Ground & ferry only — no air freight' },
    tags: ['flares', 'pyrotechnics', 'distress', 'offshore', 'parachute'],
  },
  {
    id: 'extinguisher-1kg', sku: 'BMS-1010', category: 'safety', brand: 'Kalamari Basics',
    name: 'Approved Powder Extinguisher 1 kg with Gauge', name_el: 'Πυροσβεστήρας ξηράς σκόνης 1 kg με μανόμετρο',
    price: 20.82, compare_at: 32.03, stock: 58, emoji: '🧯',
    short: 'Approved 1 kg powder extinguisher with pressure gauge and bracket.',
    specs: { Agent: 'Dry powder', Capacity: '1 kg', Gauge: 'Yes' },
    tags: ['fire extinguisher', 'fire', 'engine'],
  },
  {
    id: 'first-aid-small', sku: 'BMS-1011', category: 'safety', brand: 'Kalamari Basics',
    name: 'First Aid Kit — Small Boats', name_el: 'Φαρμακείο σκάφους — μικρά σκάφη',
    price: 28.46, compare_at: 41.24, stock: 40, emoji: '🩹',
    short: 'Waterproof first-aid box for day boats and RIBs. Plasters for every rope burn.',
    specs: { Case: 'Waterproof', Use: 'Day boats / RIBs' },
    tags: ['first aid', 'medical', 'rib'],
  },
  {
    id: 'safety-kit-3nm-4p', sku: 'BMS-1012', category: 'safety', brand: 'Kalamari Basics',
    name: 'Onboard Safety Kit ≤3 nm — 4 People', name_el: 'Κιτ ασφαλείας ≤3 ν.μ. — 4 άτομα',
    price: 162.53, compare_at: 270.89, stock: 16, emoji: '🧰',
    short: 'Lifejackets, flares, horn, bailer and bag for a crew of four, close to shore.',
    specs: { Contents: '4 × 150N foam lifejackets, coastal flares, gas horn, bailer, kit bag', Band: 'Up to 3 nm', People: '4' },
    tags: ['safety kit', 'bundle', 'coastal', 'rib', 'crew'],
  },
  {
    id: 'safety-kit-6nm-4p', sku: 'BMS-1013', category: 'safety', brand: 'Kalamari Basics',
    name: 'Onboard Safety Kit ≤6 nm — 4 People (no flares)', name_el: 'Κιτ ασφαλείας ≤6 ν.μ. — 4 άτομα (χωρίς φωτοβολίδες)',
    price: 161.73, compare_at: 260.86, stock: 10, emoji: '🧰',
    short: 'Core safety kit for slightly longer hops. Add flares separately for your distance band.',
    specs: { Contents: '4 × lifejackets, ring buoy, horn, bailer, kit bag', Band: 'Up to 6 nm', People: '4', Flares: 'Not included' },
    tags: ['safety kit', 'bundle', 'rib', 'crew'],
  },
  {
    id: 'survival-kit-12nm', sku: 'BMS-1014', category: 'safety', brand: 'Eurovinil',
    name: 'Eurovinil Survival Kit ≤12 nm', name_el: 'Κιτ επιβίωσης Eurovinil ≤12 ν.μ.',
    price: 139.92, compare_at: 323.3, stock: 6, emoji: '🧰',
    short: 'Grab-bag survival essentials for coastal-to-island passages.',
    specs: { Band: 'Up to 12 nm', Brand: 'Eurovinil' },
    tags: ['survival', 'grab bag', 'island', 'offshore'],
  },
  {
    id: 'liferaft-4p', sku: 'BMS-1015', category: 'safety', brand: 'Eurovinil',
    name: 'Eurovinil Compact-Dry Liferaft — 4 People (Valise)', name_el: 'Σωστική σχεδία Eurovinil Compact-Dry — 4 άτομα',
    price: 697.84, compare_at: 872.3, stock: 0, emoji: '⛺',
    short: 'Valise-packed 4-person liferaft. Currently out of stock — back in spring.',
    specs: { Capacity: '4 people', Packing: 'Soft valise', Availability: 'Out of stock — restock March' },
    tags: ['liferaft', 'raft', 'offshore', 'survival'],
  },
  {
    id: 'radar-reflector', sku: 'BMS-1016', category: 'safety', brand: 'Kalamari Basics',
    name: 'Supercompact Radar Reflector', name_el: 'Ανακλαστήρας ραντάρ Supercompact',
    price: 28.02, compare_at: 37.36, stock: 21, emoji: '🔷',
    short: 'Makes your small boat look bigger to ferries’ radar. Highly recommended in the Cyclades.',
    specs: { Type: 'Passive reflector', Mount: 'Mast / rail' },
    tags: ['radar reflector', 'visibility', 'ferry'],
  },
  {
    id: 'gas-horn', sku: 'BMS-1017', category: 'safety', brand: 'Kalamari Basics',
    name: 'Gas Horn', name_el: 'Κόρνα αερίου',
    price: 7.4, compare_at: 9.25, stock: 80, emoji: '📯',
    short: '100 dB handheld gas horn with a 300 ml canister. Annoys gulls, alerts boats, wakes your crew.',
    specs: { Type: 'Handheld gas canister horn', 'Sound level': '100 dB', Canister: '300 ml, non-flammable gas', Coupling: 'Snap-on horn/canister', Refills: '300 ml spare canister available', Standard: 'Italian DM 5/9/90, Annex II', 'Made for': 'Any boat: the usual horn on small boats and RIBs, a no-power backup on bigger ones' },
    tags: ['horn', 'gas horn', 'air horn', 'fog horn', 'sound signal'],
  },
  {
    id: 'bailer', sku: 'BMS-1018', category: 'safety', brand: 'Kalamari Basics',
    name: 'Flex Bailer “Extra Freeze”', name_el: 'Εύκαμπτη σέσουλα',
    price: 2.36, compare_at: 2.95, stock: 300, emoji: '🪣',
    short: 'A scoop. The cheapest thing that might save your day.',
    specs: { Material: 'Flexible plastic' },
    tags: ['bailer', 'scoop'],
  },

  // ---------- NAVIGATION ----------
  {
    id: 'sh-gx1400gps', sku: 'BMS-2001', category: 'navigation', brand: 'Standard Horizon',
    name: 'Standard Horizon GX1400GPS Fixed VHF', name_el: 'Σταθερός VHF Standard Horizon GX1400GPS',
    price: 218.99, compare_at: 260.7, stock: 8, emoji: '📻',
    short: 'Fixed-mount VHF with built-in GPS and DSC distress button.',
    specs: { Power: '25 W', GPS: 'Built-in', DSC: 'Yes', Mount: 'Fixed' },
    tags: ['vhf', 'radio', 'dsc', 'gps', 'fixed'],
  },
  {
    id: 'sh-hx210e', sku: 'BMS-2002', category: 'navigation', brand: 'Standard Horizon',
    name: 'Standard Horizon HX210E Handheld VHF (Floats)', name_el: 'Φορητός VHF Standard Horizon HX210E (επιπλέει)',
    price: 130.34, compare_at: 155.17, stock: 19, emoji: '📻',
    short: 'Compact floating handheld VHF — perfect for RIBs with no space for a fixed set.',
    specs: { Power: '6 W', Floats: 'Yes', Waterproof: 'IPX7', Mount: 'Handheld' },
    tags: ['vhf', 'radio', 'handheld', 'floating', 'rib'],
  },
  {
    id: 'icom-m94de', sku: 'BMS-2003', category: 'navigation', brand: 'Icom',
    name: 'Icom IC-M94DE Handheld VHF with DSC & AIS', name_el: 'Φορητός VHF Icom IC-M94DE με DSC & AIS',
    price: 339.55, compare_at: 478.24, stock: 5, emoji: '📻',
    short: 'Handheld VHF with DSC, GPS and an AIS receiver — see the ferries before they see you.',
    specs: { DSC: 'Yes', GPS: 'Built-in', AIS: 'Receiver', Floats: 'Yes', Mount: 'Handheld' },
    tags: ['vhf', 'radio', 'handheld', 'ais', 'dsc', 'gps', 'floating'],
  },
  {
    id: 'garmin-striker-4plus', sku: 'BMS-2004', category: 'navigation', brand: 'Garmin',
    name: 'Garmin Striker 4 Plus Fishfinder', name_el: 'Βυθόμετρο Garmin Striker 4 Plus',
    price: 153.0, compare_at: 170.0, stock: 13, emoji: '🐟',
    short: 'Small CHIRP fishfinder with GPS. Finds fish; does not catch them.',
    specs: { Display: '4.3"', Sonar: 'CHIRP', GPS: 'Built-in' },
    tags: ['fishfinder', 'sonar', 'echo sounder', 'fishing', 'gps'],
  },
  {
    id: 'lowrance-eagle7', sku: 'BMS-2005', category: 'navigation', brand: 'Lowrance',
    name: 'Lowrance Eagle 7 Chartplotter/Fishfinder (TripleShot HD)', name_el: 'Lowrance Eagle 7 χαρτογράφος/βυθόμετρο',
    price: 529.13, compare_at: 669.78, stock: 4, emoji: '🗺️',
    short: '7-inch chartplotter + fishfinder combo with TripleShot HD transducer.',
    specs: { Display: '7"', Transducer: 'TripleShot HD', Charts: 'Card slot' },
    tags: ['chartplotter', 'gps', 'fishfinder', 'sonar', 'navigation'],
  },
  {
    id: 'navionics-ionian', sku: 'BMS-2006', category: 'navigation', brand: 'Navionics',
    name: 'Navionics+ Chart — Adriatic & Ionian', name_el: 'Χάρτης Navionics+ — Αδριατική & Ιόνιο',
    price: 146.69, compare_at: 162.99, stock: 15, emoji: '🗺️',
    short: 'Chart card covering the Adriatic and Ionian seas.',
    specs: { Coverage: 'Adriatic, Ionian', Format: 'SD / microSD card' },
    tags: ['charts', 'navionics', 'ionian', 'map'],
  },
  {
    id: 'binoculars-10x50', sku: 'BMS-2007', category: 'navigation', brand: 'Kalamari Basics',
    name: 'Marine Binoculars 10x50', name_el: 'Κιάλια θαλάσσης 10x50',
    price: 37.06, compare_at: 67.39, stock: 35, emoji: '🔭',
    short: 'For spotting buoys, dolphins and that one taverna with free moorings.',
    specs: { Magnification: '10×', Objective: '50 mm' },
    tags: ['binoculars', 'optics'],
  },
  {
    id: 'glomex-ra112', sku: 'BMS-2008', category: 'navigation', brand: 'Glomex',
    name: 'Glomex RA112 VHF Antenna 1.5 m + 4.5 m Cable', name_el: 'Κεραία VHF Glomex RA112 1,5 m',
    price: 59.66, compare_at: 94.7, stock: 22, emoji: '📶',
    short: '1.5 m VHF antenna with 4.5 m cable, ideal partner for a fixed VHF.',
    specs: { Length: '1.5 m', Cable: '4.5 m' },
    tags: ['antenna', 'vhf'],
  },

  // ---------- POWER ----------
  {
    id: 'epropulsion-spirit-1-plus', sku: 'BMS-3001', category: 'power', brand: 'ePropulsion',
    name: 'ePropulsion Spirit 1.0 Plus Electric Outboard (S shaft)', name_el: 'Ηλεκτρική εξωλέμβια ePropulsion Spirit 1.0 Plus',
    price: 2198.89, compare_at: 2269.0, stock: 2, emoji: '🔋',
    short: 'Quiet 1 kW electric outboard with floating battery. Your tender, minus the petrol smell.',
    specs: { Power: '1 kW (≈3 hp petrol equivalent)', Battery: '1,276 Wh lithium, integrated', Weight: '10.6 kg motor + 8.7 kg battery', Shaft: '62.5 cm (S)', 'Range @ full power': '12.5 km, ~1h15, 10 km/h' },
    tags: ['outboard', 'electric', 'engine', 'tender', 'motor'],
  },
  {
    id: 'boss-mr632uab', sku: 'BMS-3002', category: 'power', brand: 'Boss Marine',
    name: 'Boss Marine MR632UAB Marine Stereo (Bluetooth)', name_el: 'Ραδιόφωνο σκάφους Boss Marine MR632UAB',
    price: 91.35, compare_at: 117.12, stock: 17, emoji: '🎶',
    short: 'Weatherproof marine stereo with Bluetooth. For sunset playlists, not for distress calls.',
    specs: { Bluetooth: 'Yes', USB: 'Yes', Use: 'Marine, weather-resistant' },
    tags: ['stereo', 'audio', 'bluetooth', 'music'],
  },
  {
    id: 'boss-mr50w', sku: 'BMS-3003', category: 'power', brand: 'Boss Marine',
    name: 'Boss Marine MR50W Speakers (Pair, White)', name_el: 'Ηχεία Boss Marine MR50W (ζεύγος)',
    price: 59.54, compare_at: 74.42, stock: 26, emoji: '🔊',
    short: 'Pair of white marine speakers. Pairs nicely with the MR632UAB.',
    specs: { Quantity: 'Pair', Colour: 'White' },
    tags: ['speakers', 'audio', 'music'],
  },
  {
    id: 'oceansouth-cover-suzuki', sku: 'BMS-3004', category: 'power', brand: 'Oceansouth',
    name: 'Oceansouth Ventilated Outboard Cover — Suzuki 40–60 hp', name_el: 'Κάλυμμα εξωλέμβιας Oceansouth — Suzuki 40–60 hp',
    price: 45.88, compare_at: 70.58, stock: 9, emoji: '🧥',
    short: 'Breathable cover for Suzuki 40–60 hp outboards. Sunscreen for your engine.',
    specs: { Fits: 'Suzuki 40–60 hp', Type: 'Ventilated' },
    tags: ['outboard cover', 'cover', 'suzuki', 'engine'],
  },

  // ---------- MAINTENANCE ----------
  {
    id: 'boero-admiral-933', sku: 'BMS-4001', category: 'maintenance', brand: 'Boero',
    name: 'Boero Admiral 933 Plus Antifouling — Black 0.75 L', name_el: 'Υφαλόχρωμα Boero Admiral 933 Plus — Μαύρο 0,75 L',
    price: 42.45, compare_at: 77.18, stock: 31, emoji: '🎨',
    short: 'Hard-wearing antifouling for keeping the Aegean’s finest barnacles off your hull.',
    specs: { Colour: 'Black', Volume: '0.75 L' },
    tags: ['antifouling', 'paint', 'hull', 'maintenance'],
  },
  {
    id: 'bardahl-top-diesel', sku: 'BMS-4002', category: 'maintenance', brand: 'Bardahl',
    name: 'Bardahl Top Diesel Additive 250 ml', name_el: 'Πρόσθετο πετρελαίου Bardahl Top Diesel 250 ml',
    price: 11.04, compare_at: 13.8, stock: 64, emoji: '🛢️',
    short: 'Diesel additive to keep injectors happy over a long season.',
    specs: { Volume: '250 ml', Fuel: 'Diesel' },
    tags: ['additive', 'diesel', 'engine', 'maintenance'],
  },

  // ---------- FUN ----------
  {
    id: 'eurovinil-tender-180', sku: 'BMS-5001', category: 'fun', brand: 'Eurovinil',
    name: 'Eurovinil Roll-Up Tender 180 Plus', name_el: 'Φουσκωτή βάρκα Eurovinil 180 Plus',
    price: 396.38, compare_at: 695.4, stock: 7, emoji: '🚣',
    short: 'Roll-up 1.8 m tender for getting from the boat to the beach bar.',
    specs: { Length: '1.8 m', Floor: 'Roll-up' },
    tags: ['tender', 'dinghy', 'inflatable boat'],
  },
  {
    id: 'jobe-swath-2', sku: 'BMS-5002', category: 'fun', brand: 'Jobe',
    name: 'Jobe Swath Towable — 2 Riders', name_el: 'Φουσκωτό ρυμούλκησης Jobe Swath — 2 άτομα',
    price: 284.99, compare_at: 379.99, stock: 12, emoji: '🏄',
    short: 'Two-seater towable. Screaming not included, but guaranteed.',
    specs: { Riders: '2', Type: 'Towable' },
    tags: ['towable', 'water toys', 'kids', 'fun'],
  },
  {
    id: 'sticker-wind-rose', sku: 'BMS-5003', category: 'fun', brand: 'Kalamari Basics',
    name: '“Wind Rose” Sticker Ø15 cm', name_el: 'Αυτοκόλλητο «Ανεμολόγιο» Ø15 cm',
    price: 2.3, compare_at: 2.95, stock: 500, emoji: '🧭',
    short: 'Adds +2 knots of style. Scientifically unproven.',
    specs: { Diameter: '15 cm' },
    tags: ['sticker', 'decor', 'gift'],
  },

  // ── Horns: one family, very different boats. Specs from the makers' listings;
  // the Search demo asks for "a horn for my 5 m RIB" and only one or two fit.
  {
    id: 'marco-sm1', sku: 'BMS-1101', category: 'safety', brand: 'Marco',
    name: 'Marco SM1 Flush-Mount Horn 12V', name_el: 'Χωνευτή κόρνα Marco SM1 12V',
    price: 21.18, compare_at: 26.47, stock: 40, emoji: '📯',
    short: 'Compact electric horn that sits flush in a console. Small, light on the battery, made for small boats.',
    specs: { Type: 'Electromagnetic membrane horn', Voltage: '12 V', 'Current draw': '5 A', 'Sound level': '108 dB', Size: '117 × 89 × 110 mm', Mount: 'Flush, snap-fit bezel', Body: 'UV-resistant ABS, white grille', 'Made for': 'Small boats, RIBs and inflatables, small sailboats' },
    tags: ['horn', 'electric horn', 'flush mount', 'sound signal', '12v', 'rib', 'small boat'],
  },
  {
    id: 'fiamm-flush-inox', sku: 'BMS-1102', category: 'safety', brand: 'Fiamm',
    name: 'Fiamm Flush-Mount Horn, Stainless', name_el: 'Χωνευτή κόρνα Fiamm, ανοξείδωτη',
    price: 54.07, compare_at: 69.32, stock: 18, emoji: '📯',
    short: 'Stainless grille, gasket pre-fitted, disappears into the dashboard. Needs a proper cut-out and some depth behind it.',
    specs: { Type: 'Electric horn, flush-mount', Voltage: '12 V', Grille: 'Stainless steel', 'Cut-out': '90 × 60 mm', 'Depth behind panel': '95 mm', Seal: 'Gasket pre-fitted', 'Made for': 'Day boats and cruisers with a dashboard or bulkhead' },
    tags: ['horn', 'electric horn', 'flush mount', 'stainless', 'sound signal', '12v'],
  },
  {
    id: 'marco-mt2', sku: 'BMS-1103', category: 'safety', brand: 'Marco',
    name: 'Marco MT2 Twin Chrome Horns 12V', name_el: 'Διπλές κόρνες Marco MT2 12V',
    price: 93.3, compare_at: 116.63, stock: 9, emoji: '📯',
    short: 'Two chrome trumpets on a bracket, properly loud. Wants a big battery and a deck with room for them.',
    specs: { Type: 'Twin trumpet electric horns', Voltage: '12 V (24 V version available)', 'Current draw': '10 A', 'Sound level': '114 dB', Mount: 'Deck bracket included', Finish: 'Salt-spray-resistant chrome', 'Made for': 'Motor cruisers and sailboats, about 8–12 m' },
    tags: ['horn', 'twin horn', 'trumpet horn', 'sound signal', '12v', 'cruiser'],
  },
  {
    id: 'marco-rim-n', sku: 'BMS-1104', category: 'safety', brand: 'Marco',
    name: 'Marco RIM-N Twin Air Horns with Compressor', name_el: 'Διπλές αερόκορνες Marco RIM-N με συμπιεστή',
    price: 284.99, compare_at: 356.24, stock: 4, emoji: '📯',
    short: 'Two-tone chrome brass air horns, 61 cm long, with their own compressor and relay. The yacht sound.',
    specs: { Type: 'Electro-pneumatic twin horns, two-tone', Voltage: '12 V (24 V version available)', 'Current draw': '26 A at 12 V', 'Sound level': '111 dB', Length: '610 mm', Material: 'Chrome-plated brass', Included: 'Compressor, relay, mounting kit', 'Made for': 'Motor yachts, about 12 m and up' },
    tags: ['horn', 'air horn', 'twin horn', 'compressor', 'sound signal', 'yacht'],
  },
  {
    id: 'marco-horn-20m', sku: 'BMS-1105', category: 'safety', brand: 'Marco',
    name: 'Marco RINA Electric Horn, Boats up to 20 m', name_el: 'Ηλεκτρική κόρνα Marco RINA, σκάφη έως 20 m',
    price: 1121.72, compare_at: 1402.15, stock: 2, emoji: '📯',
    short: 'Type-approved horn with automatic fog signals, a voice amplifier and VHF input. For boats that must carry a whistle.',
    specs: { Type: 'Electric horn with control unit', Voltage: '12 V (24 V version available)', Approval: 'RINA type-approved', Length: '249 mm', Features: 'Automatic fog signal, voice amplifier, VHF input, microphone', Bracket: 'Polished stainless', 'Made for': 'Pleasure and commercial vessels 12–20 m' },
    tags: ['horn', 'electric horn', 'fog signal', 'rina', 'colreg', 'sound signal', 'yacht'],
  },
  {
    id: 'marco-horn-75m', sku: 'BMS-1106', category: 'safety', brand: 'Marco',
    name: 'Marco RINA Electric Horn, Vessels up to 75 m', name_el: 'Ηλεκτρική κόρνα Marco RINA, σκάφη έως 75 m',
    price: 3219.42, compare_at: 4024.27, stock: 1, emoji: '📯',
    short: 'Ship-grade horn system with fog-signal automation, voice amplifier and VHF input. Superyachts and workboats.',
    specs: { Type: 'Electric horn system with control unit', Approval: 'RINA type-approved', Features: 'Automatic fog signal, voice amplifier, VHF input, microphone', 'Made for': 'Pleasure and commercial vessels up to 75 m' },
    tags: ['horn', 'electric horn', 'fog signal', 'rina', 'colreg', 'sound signal', 'superyacht', 'commercial'],
  },
];

export const GUIDES = {
  'safety-requirements': {
    title: 'Which safety kit do I need?',
    body: `AI AI captain! safety guide (not legal advice).
- Mandatory equipment for recreational boats depends on the flag/registration of the boat, its length and category, and how far from shore you will go.
- For Greek-registered pleasure craft, the binding rules come from the Hellenic Coast Guard (Λιμενικό Σώμα) and your local port authority. Always confirm the current list for your boat with them before you sail.
- Our kits are labelled by distance band (≤3 nm, ≤6 nm, ≤12 nm, ≤50 nm) so you can match them to the band your rules require.
- Rule of thumb we give customers: one lifejacket per person on board (plus child sizes if needed), a ring buoy, a fire extinguisher if you have an engine, a sound signal, a bailer, first aid, and distress flares appropriate to your distance.
- Island hopping in the Cyclades usually means open-sea crossings of more than 6 nm and strong meltemi winds in July–August, so we suggest planning for the longer distance band, adding a handheld VHF (ideally with DSC), and a radar reflector because of fast ferries.
- A PLB clipped to the skipper's lifejacket is a strongly recommended extra for crossings.`,
  },
  'shipping': {
    title: 'Shipping & delivery',
    body: `- Athens & Attica: 1–2 working days. Mainland Greece: 2–3 days. Islands: 2–5 days (ferry dependent).
- Free shipping over €150 (mainland). Islands: +€6 surcharge.
- Flares and other pyrotechnics ship by ground and ferry only (never by air) and need a signature on delivery.
- Click & collect from our (imaginary) shop in Piraeus: same day.`,
  },
  'returns': {
    title: 'Returns',
    body: `- 30-day returns on unused items in original packaging.
- Inflatable lifejackets: returnable only if the activation seal is intact.
- Pyrotechnics cannot be returned.`,
  },
  'about': {
    title: 'About AI AI captain!',
    body: `AI AI captain! is a fictional Greek chandlery built by Deep Tail Tech as a demo of a 2027 AI-native store. No real orders are taken. Its assistant, Captain Kalamari, is an AI — a squid with opinions.`,
  },
};

// ---------- helpers ----------
const norm = (s) => (s || '').toString().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export function allProducts(extra = []) {
  return [...PRODUCTS, ...(Array.isArray(extra) ? extra : [])];
}

export function findProduct(id, extra = []) {
  return allProducts(extra).find((p) => p.id === id) || null;
}

const SYNONYMS = {
  'σωσιβιο': 'lifejacket', 'σωσίβιο': 'lifejacket', 'vhf': 'vhf', 'ασυρματο': 'vhf', 'φωτοβολιδ': 'flares',
  'πυροσβεστηρ': 'fire extinguisher', 'φαρμακει': 'first aid', 'βυθομετρ': 'fishfinder', 'μηχαν': 'outboard',
  'εξωλεμβ': 'outboard', 'χρωμα': 'antifouling', 'παιδ': 'child', 'μωρ': 'baby', 'giubbotto': 'lifejacket',
  'salvagente': 'lifejacket', 'razzi': 'flares', 'life jacket': 'lifejacket', 'lifevest': 'lifejacket', 'life vest': 'lifejacket',
  'radio': 'vhf', 'kids': 'child', 'raft': 'liferaft', 'beacon': 'plb', 'engine': 'outboard', 'motor': 'outboard', 'paint': 'antifouling',
};

export function searchProducts({ query = '', category, max_price, in_stock_only, limit = 6 } = {}, extra = []) {
  let q = norm(query);
  for (const [k, v] of Object.entries(SYNONYMS)) if (q.includes(norm(k))) q += ' ' + v;
  const terms = q.split(/[^a-z0-9α-ω]+/i).filter((t) => t.length > 1);
  const scored = allProducts(extra)
    .filter((p) => !category || p.category === category)
    .filter((p) => !max_price || p.price <= Number(max_price))
    .filter((p) => !in_stock_only || p.stock > 0)
    .map((p) => {
      const hay = norm([p.name, p.name_el, p.brand, p.short, (p.tags || []).join(' '), p.category].join(' '));
      let score = 0;
      for (const t of terms) if (hay.includes(t)) score += (norm((p.tags || []).join(' ')).includes(t) ? 3 : 1);
      if (!terms.length) score = 1;
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.p.price - b.p.price)
    .slice(0, limit);
  return scored.map(({ p }) => summary(p));
}

export function summary(p) {
  return { id: p.id, name: p.name, brand: p.brand, price: p.price, compare_at: p.compare_at, stock: p.stock, in_stock: p.stock > 0, short: p.short, category: p.category };
}

// Prices and totals always come from data, never from the model.
export function priceCart(items = [], extra = []) {
  const lines = [];
  const problems = [];
  for (const it of items) {
    const p = findProduct(it.id, extra);
    const qty = Math.max(1, Math.min(99, parseInt(it.qty || 1, 10) || 1));
    if (!p) { problems.push(`Unknown product id "${it.id}"`); continue; }
    if (p.stock <= 0) { problems.push(`${p.name} is out of stock`); continue; }
    lines.push({ id: p.id, name: p.name, qty, unit_price: p.price, line_total: round(p.price * qty), emoji: p.emoji });
  }
  const subtotal = round(lines.reduce((s, l) => s + l.line_total, 0));
  return { lines, subtotal, currency: 'EUR', free_shipping_mainland: subtotal >= 150, problems };
}

const round = (n) => Math.round(n * 100) / 100;

// Studio renders shipped with the site (public/img), so the catalog keeps its pictures
// even without Shopify. Shopify's own images take over when a store is connected.
const HORN_IDS = new Set(['gas-horn', 'marco-sm1', 'fiamm-flush-inox', 'marco-mt2', 'marco-rim-n', 'marco-horn-20m', 'marco-horn-75m']);
for (const p of PRODUCTS) {
  if (!p.image) { p.image = `/img/${HORN_IDS.has(p.id) ? 'horns/' : ''}${p.id}.jpg`; p.imageAI = true; }
}
