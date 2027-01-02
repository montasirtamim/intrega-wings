import { getLocalISODate } from '../utils/dateUtils';

export type TourCategory =
  | 'All Packages'
  | 'Hills & Peaks'
  | 'Sea & Islands'
  | 'Forest & Nature'
  | 'International';

export interface TourItineraryDay {
  day: string;
  title: string;
  detail: string;
}

export interface TourPackage {
  id: string;
  title: string;
  category: Exclude<TourCategory, 'All Packages'>;
  location: string;
  routeLabel: string;
  originCode: string;
  destinationCode: string;
  flightNumber: string;
  duration: string;
  nextDeparture: string;
  priceUsd: number;
  businessUpgradeUsd: number;
  image: string;
  summary: string;
  itinerary: TourItineraryDay[];
  included: string[];
  excluded: string[];
}

export const TOUR_PACKAGES: TourPackage[] = [
  {
    id: 'pkg-sajek-cloudline',
    title: 'Sajek Valley & Ruilui Ridge Cloudline',
    category: 'Hills & Peaks',
    location: 'Rangamati & Khagrachhari, Bangladesh',
    routeLabel: 'DAC → CGP',
    originCode: 'DAC',
    destinationCode: 'CGP',
    flightNumber: 'IW-021',
    duration: '4 Days · 3 Nights',
    nextDeparture: getLocalISODate(3),
    priceUsd: 295,
    businessUpgradeUsd: 110,
    image: `${import.meta.env.BASE_URL}images/spot-sajek-valley.jpg`,
    summary:
      'Morning Airbus A220 flight from Dhaka to Chattogram followed by private 4x4 hill transfers up to Ruilui and Konglak ridges above the winter cloud deck.',
    itinerary: [
      {
        day: 'Day 01',
        title: 'DAC → CGP Flight & Ascent to Ruilui Para',
        detail:
          'Depart Dhaka on IW-021 (09:00), meet private 4x4 convoy at Chattogram Airport, stop at Hazachara Waterfall, and check in to ridge-view eco cabins before sunset.',
      },
      {
        day: 'Day 02',
        title: 'Konglak Peak Sunrise & Lusai Village Trail',
        detail:
          'Early trek to Konglak Hilltop (1,800 ft) for morning cloud-sea panoramas, followed by guided Lusai heritage walk and bamboo-cooked hill dinner.',
      },
      {
        day: 'Day 03',
        title: 'Alutila Cave & Khagrachhari Suspension Bridge',
        detail:
          'Descend via Dighinala, explore Alutila natural limestone cave and Risang Waterfall, overnight at boutique hill resort.',
      },
      {
        day: 'Day 04',
        title: 'Return Transfer & CGP → DAC Express',
        detail:
          'Breakfast overlooking the valley, private transfer to Chattogram Airport for afternoon Intrega Wings return flight to Dhaka.',
      },
    ],
    included: [
      'Return Intrega Wings airfare (DAC ↔ CGP)',
      '3 nights boutique ridge eco-resort & hill hotel',
      'Private 4x4 convoy transfers & hill entry permits',
      'Daily breakfast, 2 traditional hill dinners, local guide',
    ],
    excluded: [
      'Personal travel insurance & trekking gear',
      'Lunches en route & optional drone photography permit',
    ],
  },
  {
    id: 'pkg-coxs-bazar-horizon',
    title: "Cox's Bazar Marine Drive & St. Martin's Horizon",
    category: 'Sea & Islands',
    location: "Cox's Bazar & St. Martin's Island, Bangladesh",
    routeLabel: 'DAC → CXB',
    originCode: 'DAC',
    destinationCode: 'CXB',
    flightNumber: 'IW-011',
    duration: '4 Days · 3 Nights',
    nextDeparture: getLocalISODate(5),
    priceUsd: 340,
    businessUpgradeUsd: 125,
    image: `${import.meta.env.BASE_URL}images/spot-coxs-bazar.jpg`,
    summary:
      'Direct morning hop to Cox’s Bazar paired with an oceanfront stay along Marine Drive, Inani coral boulders, and a catamaran crossing to St. Martin’s Island.',
    itinerary: [
      {
        day: 'Day 01',
        title: "DAC → CXB Flight & Marine Drive Sunset",
        detail:
          'Arrive on IW-011 (09:15), VIP airport transfer to oceanfront resort at Kolatoli, afternoon drive along Marine Drive to Himchari & Inani Beach.',
      },
      {
        day: 'Day 02',
        title: "Catamaran to St. Martin's & Chhera Dwip",
        detail:
          'Morning cruise across the Bay of Bengal, check in to beachfront cottage, sunset walk along West Beach coral reefs.',
      },
      {
        day: 'Day 03',
        title: 'Island Lagoon Kayaking & Return to Mainland',
        detail:
          'Morning tide-pool excursion at Chhera Dwip, afternoon ferry back to Teknaf, coastal seafood dinner in Cox’s Bazar.',
      },
      {
        day: 'Day 04',
        title: 'Free Morning & CXB → DAC Flight',
        detail:
          'Leisurely breakfast by the sea, airport drop-off for mid-day Intrega Wings return flight.',
      },
    ],
    included: [
      'Return Intrega Wings airfare (DAC ↔ CXB)',
      '3 nights 4-star oceanfront & island accommodation',
      'Round-trip St. Martin’s express vessel tickets',
      'Airport transfers, daily breakfast & guided coastal tour',
    ],
    excluded: [
      'Scuba/snorkeling equipment rental',
      'Personal expenses & non-scheduled meals',
    ],
  },
  {
    id: 'pkg-sundarbans-expedition',
    title: 'Sundarbans Mangrove Reserve Cruise',
    category: 'Forest & Nature',
    location: 'Khulna & Sundarbans, Bangladesh',
    routeLabel: 'DAC → JSR',
    originCode: 'DAC',
    destinationCode: 'JSR',
    flightNumber: 'IW-041',
    duration: '3 Days · 2 Nights',
    nextDeparture: getLocalISODate(7),
    priceUsd: 315,
    businessUpgradeUsd: 95,
    image: `${import.meta.env.BASE_URL}images/spot-sundarbans.jpg`,
    summary:
      'Fly Dhaka to Jashore and board a private air-conditioned expedition vessel into the UNESCO mangrove creeks of Katka, Kochikhali, and Jamtola.',
    itinerary: [
      {
        day: 'Day 01',
        title: 'DAC → JSR Flight & Khulna Embarkation',
        detail:
          'Morning ATR 72-600 flight IW-041 to Jashore, transfer to Khulna jetty, board river cruiser, and enter Karamjal wildlife sanctuary by dusk.',
      },
      {
        day: 'Day 02',
        title: 'Katka Watchtower, Silent Creeks & Jamtola Beach',
        detail:
          'Dawn wooden rowboat excursion through narrow mangrove canals, guided forest walk with armed Forest Department rangers, wildlife spotting.',
      },
      {
        day: 'Day 03',
        title: 'Harbaria Eco-Trail & JSR → DAC Return',
        detail:
          'Morning boardwalk through pneumatophore roots at Harbaria, return to Mongla/Khulna for transfer to Jashore Airport.',
      },
    ],
    included: [
      'Return Intrega Wings airfare (DAC ↔ JSR)',
      '2 nights private cabin aboard river expedition vessel',
      'Forest Department permits & armed ranger escort',
      'All onboard meals, purified water, and rowboat excursions',
    ],
    excluded: [
      'Foreign national Forest Dept. surcharge (if applicable)',
      'Camera/telephoto lens fees & crew gratuities',
    ],
  },
  {
    id: 'pkg-sylhet-tea-highlands',
    title: 'Sylhet Tea Estates & Ratargul Swamp Forest',
    category: 'Forest & Nature',
    location: 'Sylhet & Sreemangal, Bangladesh',
    routeLabel: 'DAC → ZYL',
    originCode: 'DAC',
    destinationCode: 'ZYL',
    flightNumber: 'IW-031',
    duration: '3 Days · 2 Nights',
    nextDeparture: getLocalISODate(10),
    priceUsd: 265,
    businessUpgradeUsd: 90,
    image: `${import.meta.env.BASE_URL}images/spot-sylhet-tea.jpg`,
    summary:
      'Short 50-minute flight to Sylhet combining emerald tea terraces in Sreemangal, Lawachara rainforest trails, and quiet boat rides through Ratargul.',
    itinerary: [
      {
        day: 'Day 01',
        title: 'DAC → ZYL Flight & Ratargul Freshwater Forest',
        detail:
          'Arrive on IW-031 (09:35), private sedan transfer to Ratargul Swamp Forest for a canopy boat glide, afternoon check-in at tea-estate resort.',
      },
      {
        day: 'Day 02',
        title: 'Lawachara National Park & Seven-Layer Tea Tasting',
        detail:
          'Early wildlife walk through Lawachara rainforest, visit Madhabpur Lake and Finlay tea gardens, sunset tasting at Nilkantha Tea Cabin.',
      },
      {
        day: 'Day 03',
        title: 'Jaflong Stone Shoals & ZYL → DAC Flight',
        detail:
          'Morning excursion to Jaflong & Dawki border river views, afternoon transfer to Osmani International Airport for flight back to Dhaka.',
      },
    ],
    included: [
      'Return Intrega Wings airfare (DAC ↔ ZYL)',
      '2 nights 4-star tea-resort accommodation',
      'Private AC vehicle, Ratargul boat hire, and naturalist guide',
      'Daily breakfast & welcome dinner',
    ],
    excluded: [
      'National park camera fees & personal lunches',
    ],
  },
  {
    id: 'pkg-dubai-skyline',
    title: 'Dubai Skyline, Burj Khalifa & Desert Reserve',
    category: 'International',
    location: 'Dubai, United Arab Emirates',
    routeLabel: 'DAC → DXB',
    originCode: 'DAC',
    destinationCode: 'DXB',
    flightNumber: 'IW-518',
    duration: '5 Days · 4 Nights',
    nextDeparture: getLocalISODate(12),
    priceUsd: 890,
    businessUpgradeUsd: 420,
    image: `${import.meta.env.BASE_URL}images/spot-burj-khalifa.jpg`,
    summary:
      'Non-stop Boeing 787-9 Dreamliner service from Dhaka to Dubai with Downtown hotel stay, Burj Khalifa Level 124/125 entry, and private desert safari.',
    itinerary: [
      {
        day: 'Day 01',
        title: 'DAC → DXB Dreamliner & Downtown Arrival',
        detail:
          'Depart Dhaka on IW-518 (10:15), arrive Dubai Terminal 3, chauffeur transfer to Downtown hotel, evening Dubai Fountain promenade.',
      },
      {
        day: 'Day 02',
        title: 'Old Dubai Heritage & Burj Khalifa At The Top',
        detail:
          'Morning Abra crossing at Dubai Creek and Al Fahidi district, afternoon priority entry to Burj Khalifa Levels 124 & 125.',
      },
      {
        day: 'Day 03',
        title: 'Palm Jumeirah & Evening Desert Conservation Safari',
        detail:
          'Morning monorail across Palm Jumeirah, late afternoon 4x4 dune drive in Dubai Desert Conservation Reserve with stargazing dinner.',
      },
      {
        day: 'Day 04',
        title: 'Museum of the Future & Marina Dhow Cruise',
        detail:
          'Timed entry to Museum of the Future, afternoon leisure at Dubai Mall, evening yacht/dhow dinner along Dubai Marina.',
      },
      {
        day: 'Day 05',
        title: 'DXB → DAC Return Flight',
        detail:
          'Breakfast and private airport transfer for afternoon IW-519 Dreamliner departure back to Dhaka.',
      },
    ],
    included: [
      'Return Intrega Wings Boeing 787-9 airfare (DAC ↔ DXB)',
      '4 nights 4-star Downtown Dubai hotel with breakfast',
      'Burj Khalifa At The Top & Desert Safari passes',
      'Private DXB airport transfers & UAE visa assistance',
    ],
    excluded: [
      'UAE tourist visa government fee',
      'Tourism Dirham hotel fee & personal shopping',
    ],
  },
  {
    id: 'pkg-tokyo-fuji-rail',
    title: 'Tokyo, Mount Fuji & Hakone Shinkansen Circuit',
    category: 'International',
    location: 'Tokyo & Hakone, Japan',
    routeLabel: 'DXB → HND',
    originCode: 'DXB',
    destinationCode: 'HND',
    flightNumber: 'IW-204',
    duration: '6 Days · 5 Nights',
    nextDeparture: getLocalISODate(16),
    priceUsd: 1480,
    businessUpgradeUsd: 680,
    image: `${import.meta.env.BASE_URL}images/spot-mount-fuji.jpg`,
    summary:
      'Flagship Airbus A350-1000 flight to Tokyo Haneda paired with Ginza stay, Lake Ashi cruise, Mount Fuji 5th Station, and Shinkansen bullet-train transfers.',
    itinerary: [
      {
        day: 'Day 01',
        title: 'HND Arrival & Ginza Check-In',
        detail:
          'Arrive Tokyo Haneda on IW-204, airport limousine transfer to Ginza boutique hotel, evening walk through Yurakucho and Tokyo Station.',
      },
      {
        day: 'Day 02',
        title: 'Asakusa Senso-ji & Shibuya Sky Observatory',
        detail:
          'Guided morning at Senso-ji Temple and Meiji Shrine, sunset panoramic deck access at Shibuya Sky.',
      },
      {
        day: 'Day 03',
        title: 'Mount Fuji 5th Station & Hakone Ropeway',
        detail:
          'Full-day scenic circuit to Mt. Fuji 5th Station, Owakudani volcanic valley ropeway, and Lake Ashi sightseeing cruise.',
      },
      {
        day: 'Day 04',
        title: 'Tsukiji Outer Market & Odaiba Bay',
        detail:
          'Culinary morning walk at Tsukiji Market, afternoon teamLab digital art exhibition and Tokyo Bay waterfront.',
      },
      {
        day: 'Day 05',
        title: 'Free Exploration or Kamakura Day Trip',
        detail:
          'Optional Shinkansen/JR coastal excursion to Kamakura Great Buddha or shopping in Omotesando.',
      },
      {
        day: 'Day 06',
        title: 'Haneda Departure',
        detail:
          'Hotel checkout and direct transfer to Tokyo Haneda Terminal 3 for your return flight.',
      },
    ],
    included: [
      'Return Intrega Wings Airbus A350-1000 airfare (DXB ↔ HND)',
      '5 nights 4-star Tokyo hotel with daily breakfast',
      'Mt. Fuji & Hakone full-day tour with ropeway & cruise',
      'Haneda airport transfers & Tokyo Metro 72-hour pass',
    ],
    excluded: [
      'Japan tourist visa fees & travel insurance',
      'Lunches, dinners, and optional day trips',
    ],
  },
];
