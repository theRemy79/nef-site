import { additionalArticles } from './additional-articles'

export const locations = {
  bostonHarbor: ['Boston Harbor', 'Massachusetts', 'boston-harbor', 42.3278767, -70.8903241],
  buzzardsBay: ['Buzzards Bay', 'Massachusetts', 'buzzards-bay', 41.59, -70.77],
  capeCod: ['Cape Cod', 'Massachusetts', 'cape-cod', 41.7001111, -70.0327945],
  newHaven: ['New Haven Harbor', 'Connecticut', 'new-haven-harbor', 41.264, -72.912],
  housatonic: ['Lower Housatonic River', 'Connecticut', 'lower-housatonic-river', 41.21, -73.10],
  penobscot: ['Penobscot River near Lincoln', 'Maine', 'penobscot-river', 45.36, -68.51],
  millinocketLake: ['Millinocket Lake near Libby Camps', 'Maine', 'millinocket-lake-libby-camps', 46.40, -68.98],
  blockIsland: ['Block Island', 'Rhode Island', 'block-island', 41.17, -71.58],
  narragansettBay: ['Narragansett Bay', 'Rhode Island', 'narragansett-bay', 41.497, -71.36],
  moosehead: ['Moosehead Lake', 'Maine', 'moosehead-lake', 45.617, -69.634],
  wellfleet: ['Wellfleet', 'Massachusetts', 'wellfleet', 41.929, -70.033],
  northHero: ['North Hero', 'Vermont', 'north-hero', 44.82, -73.29],
  menemsha: ['Menemsha', 'Massachusetts', 'menemsha', 41.353, -70.768],
  plymouth: ['Plymouth', 'Massachusetts', 'plymouth', 41.96, -70.663],
  sunapee: ['Lake Sunapee', 'New Hampshire', 'lake-sunapee', 43.387, -72.055],
  pointJudith: ['Point Judith', 'Rhode Island', 'point-judith', 41.374, -71.483],
  gloucester: ['Gloucester', 'Massachusetts', 'gloucester', 42.606, -70.659],
  edgartown: ['Edgartown', 'Massachusetts', 'edgartown', 41.387, -70.507],
  saybrook: ['Old Saybrook', 'Connecticut', 'old-saybrook', 41.283, -72.35],
  mountHope: ['Mount Hope Bay', 'Rhode Island', 'mount-hope-bay', 41.695, -71.22],
  jamestown: ['Jamestown', 'Rhode Island', 'jamestown', 41.497, -71.36],
  woodsHole: ['Woods Hole', 'Massachusetts', 'woods-hole', 41.5264977, -70.6730857],
  marblehead: ['Marblehead', 'Massachusetts', 'marblehead', 42.504371, -70.840125],
  rockland: ['Rockland', 'Maine', 'rockland', 44.105, -69.103],
  winnipesaukee: ['Lake Winnipesaukee', 'New Hampshire', 'lake-winnipesaukee', 43.601, -71.329],
} as const

export type Place = typeof locations[keyof typeof locations]
export const destinationPath = ([, state, slug]: Place) => `/destinations/${state.toLowerCase().replaceAll(' ', '-')}/${slug}/`
export const articlePath = (slug: string) => `/articles/${slug}/`

export const topics = { saltwater: 'Saltwater', freshwater: 'Freshwater', destinations: 'Destinations', archive: 'From the archive' } as const

export type Story = {
  slug: string
  title: string
  category: keyof typeof topics
  location?: keyof typeof locations
  publication?: string
  issue: string
  photoCredit?: string
  credit?: string
  image?: string
  summary: string
  body: string[]
  excerpt?: boolean
}

export const archive: Story[] = [
  {
    slug: 'three-days-on-moosehead', title: 'Three days on Moosehead Lake', category: 'freshwater', location: 'moosehead', issue: 'Spring 2016', credit: 'Tom Richardson', image: 'moosehead',
    summary: 'A Maine fishing trip from the East Outlet to the deep water off Mount Kineo.',
    body: [
      'The Moosehead trip began on the East Outlet of the Kennebec. Cold water released from Moosehead keeps this stretch of river fishable through the summer. In fall, landlocked salmon move into the river. The crew found one willing taker before heading back to Greenville Junction, where the steamboat Katahdin passed as they ate.',
      'Out on the lake, the scale of the place quickly became apparent. The boat crossed open water for Mount Kineo, whose sheer rhyolite cliffs rise straight from the water. At the foot of the cliffs the depth drops away quickly, leaving the crew to imagine the lake trout below.',
      'Farm Island offered a different way to spend the morning. The archive feature describes working spoons and flies near the surface when the water is cold, then using slow-trolled leadcore as salmon and trout move deeper. Smallmouth bass add a shallow-water option. In one trip you can fish moving water, troll the lake and cast around rocky shorelines.',
    ],
  },
  {
    slug: 'wellfleet-flats', title: 'Stripers on the Wellfleet flats', category: 'saltwater', location: 'wellfleet', issue: 'Spring 2015', image: 'wellfleet', excerpt: true,
    summary: 'Sand flats, deeper water and changing tides make this Cape Cod Bay harbor a versatile fishing base.',
    body: [
      'Striped bass show up inside Wellfleet Harbor, but the original report looks beyond the entrance. The expanses of sand outside the harbor draw bass and bluefish into thin water, where a fish can be as easy to see as it is difficult to tempt.',
      'The deeper parts of Cape Cod Bay call for a different approach. The story describes working flies or light spinning gear when fish feed near the surface and dropping metal jigs when the fish hold deeper. That makes it worth carrying two setups if the plan is to start inshore and move into the bay.',
      'Wellfleet’s shallow flats make the tide part of the fishing plan. Before setting out, check access and tidal depths for the route you intend to fish.',
    ],
  },
  {
    slug: 'north-hero-inland-sea', title: 'Fishing Lake Champlain’s Inland Sea', category: 'freshwater', location: 'northHero', issue: '2014 archive', credit: 'Andrew Nemethy', image: 'north-hero',
    summary: 'The protected waters near North Hero hold both largemouth and smallmouth bass.',
    body: [
      'On the east side of the Lake Champlain islands, a broad reach of water known as the Inland Sea feels removed from the main lake. Islands and causeways break up the shoreline and help shelter the bays. North Hero is a base for trips into this quieter part of Champlain.',
      'The original feature singles out fall, when the water sees less traffic and both smallmouth and largemouth can be taken. Salmon, trout and pike draw anglers to the same area. The islands give you room to move between different kinds of shoreline as weather and conditions change.',
      'In the village, the general store is part of the waterfront routine. The feature traces a through line from the steamboat era to the anglers and boaters who come back to the islands today.',
    ],
  },
  {
    slug: 'menemsha-fishing', title: 'Fishing out of Menemsha', category: 'saltwater', location: 'menemsha', issue: 'Fall 2015', credit: 'Tom Richardson', image: 'menemsha',
    summary: 'Jetty casting, Vineyard Sound rips and a working harbor on Martha’s Vineyard.',
    body: [
      'Menemsha is a small harbor with a long fishing memory. Tuna boats, seafood markets and commercial gear share the waterfront with visiting boats. Just beyond the harbor, anglers cast from the inlet jetties while the tide sweeps between Menemsha Pond and Vineyard Sound.',
      'The original feature follows spring striped bass along the rocks off Aquinnah and the shoals south of the island. Around the inlet and the deeper rips, current is part of the setup. The article describes working jigs or soft plastics in moving water and fishing low light near shore.',
      'Later in the season the feature turns to bluefish around Nomans and fluke near Lucas Shoal. The range of options is Menemsha’s draw, from a few casts on foot to a full day afloat when sea conditions allow.',
    ],
  },
  {
    slug: 'plymouth-bay-stripers', title: 'Following stripers through Plymouth Bay', category: 'saltwater', location: 'plymouth', issue: 'Fall 2016', credit: 'Rob Duca', image: 'plymouth',
    summary: 'Find the bait on the tidal flats of Duxbury and Kingston bays, then follow the season offshore.',
    body: [
      'The harbor’s marked channels thread through flats that change with the tide. In the original report, late May brings the first schools of striped bass, with gulls and terns giving away fish as they push bait onto the shallows.',
      'The early-season fishing described here is close to the surface. Flies, plugs and soft plastics all have a place when the fish are feeding on top. Later, larger bass bring some anglers outside the harbor, while others troll tube-and-worm rigs along deeper edges.',
      'The feature follows that change in scale from the protected inner bays to the open water and Stellwagen Bank. Each calls for a different trip plan. Give yourself enough water to cross the flats on the return.',
    ],
  },
  {
    slug: 'sunapee-trout-salmon-bass', title: 'Fishing Lake Sunapee at three depths', category: 'freshwater', location: 'sunapee', issue: 'Spring 2015', image: 'sunapee', excerpt: true,
    summary: 'Lake trout, landlocked salmon and smallmouth bass each give you a different reason to fish Sunapee.',
    body: [
      'The Lake Sunapee excerpt describes three fisheries on the same outing. Lake trout tend to hold deep. Salmon can suspend higher in the water column, and smallmouth bass draw you back toward the shallows.',
      'The original writer describes trolling for trout and salmon with depth control and casting for bass around shoreline structure. The takeaway is to fish the part of the lake that suits the species and the conditions, even when the starting point is the same.',
      'The issue also describes different kinds of public launch access, from small-craft landings to ramps. Check present access before bringing a trailer.',
    ],
  },
  {
    slug: 'point-judith-working-waterfront', title: 'Inside Point Judith’s working waterfront', category: 'destinations', location: 'pointJudith', issue: 'Fall 2017', credit: 'Tom Richardson', image: 'point-judith',
    summary: 'A commercial fishing harbor gives way to a quieter stretch of salt ponds, marsh and tidal creeks.',
    body: [
      'Boats waiting for weather in the Harbor of Refuge can easily pass by the rest of Point Judith. The feature follows the channel past the working docks and into the pond, where the pace changes and the shoreline opens up.',
      'The commercial vessels are part of everyday life in Galilee. Farther inside, marsh edges and shallow coves make good exploring water for smaller craft. The article describes the pond as habitat for winter flounder, quahogs and many species of waterfowl.',
      'The breakwaters were intended as a refuge for coastal traffic. Their presence explains the outer harbor’s shape and the contrast between open ocean, fishing port and sheltered salt pond in such a short distance.',
    ],
  },
  {
    slug: 'gloucester-fishing-port', title: 'Gloucester, a fishing port in transition', category: 'destinations', location: 'gloucester', issue: 'Spring 2017', credit: 'Rob Duca', image: 'gloucester',
    summary: 'An archival look at how Gloucester made room for new waterfront uses amid a working fishing fleet.',
    body: [
      'Gloucester’s connection to fishing is visible from the harbor: unloading docks, vessels switching berths and businesses that depend on the fleet. The feature captures a city looking to welcome more visitors while keeping that working waterfront.',
      'The story’s interviews show how tightly intertwined waterfront access, marine commerce and local identity were in 2017. Fishing regulations and a changing workforce were already reshaping the port.',
      'The best way to follow that story on foot is to take in the waterfront, the fishing memorials and the city’s maritime collections together. The historic artifacts help put the boats still coming and going into context.',
    ],
  },
  {
    slug: 'edgartown-by-water', title: 'Edgartown by water', category: 'destinations', location: 'edgartown', issue: '2014 archive', credit: 'Joe Myerson', image: 'edgartown',
    summary: 'A harbor between Chappaquiddick and Martha’s Vineyard, shaped by current and the island’s maritime past.',
    body: [
      'Edgartown’s inner harbor looks sheltered from the village wharves, but its layout is the result of moving water and shifting sand. The channel between Chappaquiddick and the rest of the Vineyard opens toward Katama Bay.',
      'The archive follows the waterfront into town, where streets and houses still reflect the island’s maritime commerce. Across the harbor, Chappaquiddick offers another perspective on the same water.',
      'The feature records how the harbor and nearby barrier beach have changed. Anyone exploring the area by water should use current charts and local notices.',
    ],
  },
  {
    slug: 'old-saybrook-river-mouth', title: 'Where the Connecticut River meets the Sound', category: 'destinations', location: 'saybrook', issue: 'Fall 2016', image: 'old-saybrook',
    summary: 'Old Saybrook offers a front-row view of the shift from tidal river to Long Island Sound.',
    body: [
      'Old Saybrook sits at the transition from the Connecticut River to the Sound. The original feature travels from the lighthouses near the mouth to the towns and marinas farther upriver.',
      'A trip on the river takes in a run of changing scenery, from wide, low marsh to the bridges and wooded banks upstream. The feature favors early morning or late afternoon for a look at the lower river.',
      'For anglers using the area as a base, that geography puts river and Sound trips close together. Make the tide and weather part of the choice of which way to head.',
    ],
  },
  {
    slug: 'mount-hope-bay-coves', title: 'The quiet coves of Mount Hope Bay', category: 'saltwater', location: 'mountHope', issue: 'Fall 2017', credit: 'Captain Dave Bill', image: 'mount-hope',
    summary: 'An overlooked corner of Narragansett Bay with shallow coves and room to cast for striped bass.',
    body: [
      'Mount Hope Bay is shared by Rhode Island and Massachusetts. Captain Dave Bill explored it aboard Friendship, stopping in coves that can go unnoticed by boats making a straight run through the bay.',
      'The shallow edges feature in both the anchoring and fishing descriptions. The article mentions casting for stripers in protected water where a larger boat must pay close attention to depth.',
      'Church Cove was one of the stops recorded in the feature. The route illustrates how the bay can reward short excursions close to shore as much as a crossing under sail.',
    ],
  },
  {
    slug: 'jamestown-narragansett-bay', title: 'Jamestown from Narragansett Bay', category: 'destinations', location: 'jamestown', issue: 'Spring 2015', credit: 'Nancy Gabriel Cifune', image: 'jamestown', excerpt: true,
    summary: 'A slower waterfront across from Newport, with two sides of the island to explore.',
    body: [
      'Jamestown’s main island, Conanicut, divides the waters of Narragansett Bay. The waterfront looks across the east passage to Newport, with regattas and passing boats in view from the village.',
      'The archive also takes readers north along the island, past the old windmill and Watson Farm. That change from busy passage to open farmland is part of the appeal for visitors using Jamestown as a base.',
    ],
  },
  {
    slug: 'woods-hole-passage', title: 'A waterfront stop in Woods Hole', category: 'destinations', location: 'woodsHole', issue: 'Spring 2015', image: 'woods-hole', excerpt: true,
    summary: 'The passage between Buzzards Bay and Vineyard Sound is also the front door to a maritime village.',
    body: [
      'Nobska Light marks the approach to Woods Hole from the east. The passage brings different waters together, while the village waterfront is shaped by ferries, working boats and marine research.',
      'The surviving page looks at the modern village on land and on the water. Woods Hole works as a shore stop even for someone who spends the rest of the day chasing the tide elsewhere on the Cape.',
    ],
  },
  {
    slug: 'marblehead-sheltered-harbor', title: 'A look inside Marblehead Harbor', category: 'destinations', location: 'marblehead', issue: 'Spring 2015', image: 'marblehead', excerpt: true,
    summary: 'A sheltered harbor ringed by historic homes, with its own way of accommodating visiting boats.',
    body: [
      'From the harbor, Marblehead’s houses rise above one of the North Shore’s most protected waterfronts. The archive page works from that view to the practicalities of visiting by boat.',
      'The article describes a harbor where moorings and shoreside access matter more than a full-service marina. Its point is still worth taking from the old guide: arrange your stop before setting out if you need to land or leave a boat.',
    ],
  },
  {
    slug: 'rockland-fishing-town', title: 'Rockland beyond the fishing docks', category: 'destinations', location: 'rockland', issue: 'Spring 2015', image: 'rockland', excerpt: true,
    summary: 'A Penobscot Bay port whose working waterfront sits close to museums and summer festivals.',
    body: [
      'The surviving Rockland page begins on the shore at Sandy Beach and walks into a fishing town that had become a draw for visitors by road, air and water.',
      'Lobster and blues festivals bring two sides of the port together. The appeal of the archive account is the proximity of the working harbor and the town beyond the docks. You can see both in a short walk.',
    ],
  },
  {
    slug: 'bill-irwin-lake-winnipesaukee', title: 'Bill Irwin’s life on Lake Winnipesaukee', category: 'archive', location: 'winnipesaukee', issue: 'Fall 2018', credit: 'Kiley Jacques', image: 'winnipesaukee',
    summary: 'A conversation about growing up on New Hampshire’s big lake and carrying on a family legacy.',
    body: [
      'Kiley Jacques’s profile follows Bill Irwin’s memories of Lake Winnipesaukee through the family’s work on the water. What begins as a story of one family expands into an account of how people came to spend summers on the big lake.',
      'The original story pairs Irwin’s recollections with archival images and Karen Bobotas’s portraits. For readers who know the lake from fishing it, this is a view of the shoreside businesses and people who helped put generations of visitors afloat.',
    ],
  },
  {
    slug: 'seeing-the-coast-from-the-water', title: 'Seeing the coast from the water', category: 'archive', issue: 'Spring 2018',
    summary: 'An editor’s note about the local knowledge gained one trip at a time.',
    body: [
      'The New England Boating editor’s note starts with a change of viewpoint. From the water, the coast reads differently. Buildings, landmarks, channels and working harbors come into view in a different order than they do on land.',
      'Its observation applies to fishing trips, too. Local knowledge accumulates while you are looking for something else. Return to the same stretch of water and what you learned about its tides, shoreline and people begins to shape how you plan the next outing.',
    ],
  },
  {
    slug: 'block-island-striped-bass', title: 'Block Island bass', category: 'saltwater', location: 'blockIsland',
    publication: 'New England Fishing', issue: '2016 archive', credit: 'Captain Mitch Chagnon', photoCredit: 'Mike Laptew', image: 'block-island-bass',
    summary: 'A charter captain reads the ledges, boulder fields and rips that make Block Island striped-bass water.',
    body: [
      'Block Island owes much of its appeal to what lies below the surface. The glaciers left behind boulder fields, ledges and sudden changes in depth. Captain Mitch Chagnon’s 2016 feature describes how striped bass use that terrain to intercept bait moving through the current.',
      'Off Southeast Light, boulders put fish-holding water a short run from Old Harbor. Along the south shore, Chagnon works a contour until he finds a bite, then marks the spot and makes another pass. A trolled bucktail, tube or spoon can cover deeper ground. When conditions permit, casting a plug or soft plastic into the shallower rocks is another way to reach fish.',
      'Southwest Ledge is the deep-water counterpart, a string of rock piles swept by strong current. Chagnon describes using eels, jigs and trolling rigs there, with the choice depending on depth and drift. A southwest wind against an outgoing tide can roughen that water quickly. Check the forecast, current charts and the state and federal striped-bass rules for the waters you intend to fish.',
    ],
  },
  {
    slug: 'rhode-island-fluke', title: 'Rhode Island fluke', category: 'saltwater', location: 'narragansettBay',
    publication: 'New England Fishing', issue: '2016 archive', credit: 'Captain Dave Monti', photoCredit: 'Tom Richardson', image: 'rhode-island-fluke',
    summary: 'Find summer flounder where bait, current and bottom structure come together in Narragansett Bay.',
    body: [
      'Captain Dave Monti’s fluke season follows the bait into Narragansett Bay. As the bay warms, squid and silversides draw summer flounder in from offshore. The fish settle into places where moving water brings food within reach: a channel bank, an eelgrass edge or the slope off a sandy shoal.',
      'Monti starts near Warwick Neck and Patience Island, making passes over the flats and along their deeper edges. He favors a drift slow enough to keep the bait near bottom with the lightest practical weight. When wind or current speeds up the boat, a heavier jig or a drift sock can bring the presentation back under control.',
      'At slack water, Monti switches to a fixed-hook bucktail and supplies the movement himself with short lifts off the bottom. A smaller bucktail above the main jig, tipped with squid, gives fluke another target. Carrying several weights lets you change the presentation as depth and current change through the day.',
    ],
  },
  {
    slug: 'twelve-proven-saltwater-lures', title: 'Twelve proven saltwater lures', category: 'saltwater',
    publication: 'New England Fishing', issue: '2016 archive', credit: 'Tom Richardson', photoCredit: 'Sharon Bartholomew', image: 'proven-saltwater-lures',
    summary: 'Stock an inshore tackle bag for everything from surface-feeding stripers to fluke holding tight to bottom.',
    body: [
      'Tom Richardson’s 2016 roundup builds a tackle bag around depth and the size of the bait. For surface fish, the pencil popper and Creek Chub Striper Strike throw water, while the Rebel Jumpin’ Minnow walks side to side. The last option is useful when fish will follow a topwater plug but shy away from a louder presentation.',
      'Just below the surface, a Bomber Long A or Yo-Zuri Crystal Minnow can cover shallow structure. The Slug-Go is the versatile soft plastic in the lineup, and a weighted Storm Wildeye Swim Shad gets deeper quickly when a school sounds.',
      'Diamond jigs and the Acme Kastmaster cover the middle and lower parts of the water column. Both flash like small baitfish. A bucktail gives fluke and sea bass a slower target closer to the bottom. For trolling, Richardson’s picks are the parachute jig for deep ledges and the Santini tube for working through current over structure.',
    ],
  },
  {
    slug: 'from-the-helm-fishing-through-the-seasons', title: 'From the helm: Fishing through the seasons', category: 'archive',
    publication: 'New England Fishing', issue: '2018 archive', credit: 'Tom Richardson', excerpt: true,
    summary: 'The editor’s note from the 2018 issue follows a fishing year from landlocked salmon to fall tautog.',
    body: [
      'Editor Tom Richardson measures his year by the fishing calendar. In the 2018 issue’s opening note, trips to northern Maine for landlocked salmon give way to fall outings for tautog. That sequence shaped a magazine meant to stay useful as the seasons and fisheries change.',
      'The note also connects the magazine with its television reporting. Richardson recalls working the flats of Cape Cod, the waters off Block Island and the middle Penobscot. Those places give a sense of how far the magazine’s coverage ranged across saltwater and inland fisheries.',
    ],
  },
  ...additionalArticles,
]
