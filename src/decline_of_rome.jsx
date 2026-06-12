import { useState, useMemo } from "react";

// ════════════════════════════════════════════════════════════════════
//  THE DECLINE OF ROME — THE CITY EMPTIES, 117–630 AD
//  A street-fabric map: the whole Aurelian circuit is packed with city
//  blocks (insulae) at the apex, then empties from the edges inward
//  toward the Tiber bend as population, water, and wealth drain away.
//  Toggle layers for districts, landmarks, and the FLIGHT OF WEALTH.
//  Track the municipal government going dark one institution at a time,
//  and the 1,100-year-old Senate dying by inches.
//  Population figures follow standard scholarship; GDP index & world
//  rank are illustrative (peak = 100). Wealth-flow intensities are a
//  reasoned reconstruction, not hard data.
// ════════════════════════════════════════════════════════════════════

const GOLD = "#c89b3c";
const GOLD_DIM = "#8a6d2a";
const PARCH = "#ece0c8";
const PARCH_D = "#ddcba6";
const BLOOD = "#7c2d2d";
const WATER = "#5a7d8c";
const TERRA = "#c07a4a";
const TERRA_HI = "#d89a63";
const FIELD = "#5d6b3a";
const RUIN = "#6f655a";

const DEST = {
  milan:   { label: "MILAN",          color: "#b07d3a", ang: -135 },
  ravenna: { label: "RAVENNA",        color: "#7c9a3a", ang: -55 },
  cpole:   { label: "CONSTANTINOPLE", color: "#5a8aa8", ang: 35 },
  country: { label: "THE COUNTRYSIDE",color: "#a86a4a", ang: 110 },
  church:  { label: "THE CHURCH",     color: "#7a5fa0", ang: 0 },
};

// inbound wealth (plunder · grain · tribute · slaves) flowing INTO Rome on the way up
const INCOME = [
  { key: "africa",   label: "AFRICA",   ang: 130, v: 0.6,  from: -146 },
  { key: "east",     label: "THE EAST", ang: 35,  v: 0.5,  from: -146 },
  { key: "hispania", label: "HISPANIA", ang: 185, v: 0.45, from: -146, until: -44 },
  { key: "gaul",     label: "GAUL",     ang: 250, v: 0.45, from: -44 },
  { key: "egypt",    label: "EGYPT",    ang: 80,  v: 0.7,  from: 14 },
];

const SNAPS = [
  {
    year: -753, ad: "753 BC", era: "THE FOUNDING",
    ruler: "Romulus — a village of huts on the Palatine",
    pop: 1000, popLabel: "~1,000 (a hilltop village)", rank: "One village among many in Latium",
    gdp: 1, R: 45,
    classes: { Elite: 8, Free: 80, Enslaved: 10, Garrison: 2, Clergy: 0 },
    inst: { court: "active", senate: "active", prefect: "nascent", consuls: "nascent", annona: "nascent" },
    flows: { milan: 0, ravenna: 0, cpole: 0, country: 0, church: 0 },
    wealth: "Nothing flows yet. This is a subsistence settlement of herders and farmers — wealth means cattle, land, and clients, not coin.",
    crime: "Order is the business of clans and the war-band. Tradition remembers cattle-raids, the asylum for runaways, and the abduction of the Sabine women.",
    govt: "A king rules with a council of clan-elders — the embryonic Senate. The institutions that will define Rome do not yet exist.",
    senate: "A council of family heads (patres) advises the king — the seed from which the Senate will grow.",
    events: ["Traditional founding of Rome (753 BC)", "Iron Age huts cluster on the Palatine", "The Forum valley is still a marshy burial ground"],
    builds: ["Thatched timber huts (the 'Casa Romuli')", "A timber palisade", "No stone, no streets to speak of"],
    changed: "The beginning. A few hundred souls in wattle-and-daub huts on one hill above a swamp — nothing yet to suggest a future capital of the world.",
  },
  {
    year: -509, ad: "509 BC", era: "BIRTH OF THE REPUBLIC",
    ruler: "The kings expelled — the Republic is founded",
    pop: 30000, popLabel: "~30,000", rank: "A regional power in central Italy",
    gdp: 5, R: 90,
    classes: { Elite: 6, Free: 74, Enslaved: 18, Garrison: 2, Clergy: 0 },
    inst: { court: "nascent", senate: "active", prefect: "nascent", consuls: "active", annona: "nascent" },
    flows: { milan: 0, ravenna: 0, cpole: 0, country: 0, church: 0 },
    wealth: "A real city now, enriched by Etruscan trade and craft. The Forum has been drained by the Cloaca Maxima and paved as a true civic centre.",
    crime: "Aristocratic clans police their own; feuds and clientage keep a rough order. The new Republic guards above all against the return of kings.",
    govt: "The monarchy is overthrown and two annually-elected consuls replace the king — power deliberately split to prevent tyranny.",
    senate: "The Senate becomes the steady heart of the Republic, guiding the consuls and controlling the treasury.",
    events: ["Monarchy overthrown; Republic founded (509 BC)", "First consuls elected", "Temple of Jupiter dedicated on the Capitol"],
    builds: ["Temple of Jupiter Optimus Maximus", "The Forum drained & paved (Cloaca Maxima)", "Mudbrick and timber houses, terracotta roofs"],
    changed: "Rome reinvents itself as a republic of citizens. The Capitoline temple crowns the skyline and the Forum becomes the stage of public life.",
  },
  {
    year: -390, ad: "390 BC", era: "THE GALLIC SACK",
    ruler: "Brennus — 'Vae victis!' — the Gauls burn Rome",
    pop: 30000, popLabel: "~30,000 (just sacked)", rank: "A rising Italian city-state, badly shaken",
    gdp: 6, R: 120,
    classes: { Elite: 6, Free: 72, Enslaved: 20, Garrison: 2, Clergy: 0 },
    inst: { court: "nascent", senate: "active", prefect: "nascent", consuls: "active", annona: "nascent" },
    flows: { milan: 0, ravenna: 0, cpole: 0, country: 0, church: 0 },
    wealth: "Whatever Rome had, the Gauls have just carried off — including a famous ransom in gold. The city must be rebuilt almost from scratch.",
    crime: "The ultimate breakdown of safety: a foreign army has stormed and burned the city. Only the Capitol held out.",
    govt: "Consuls and Senate endure the catastrophe and rebuild. The shock drives Rome to wall itself and to never again be so unready.",
    senate: "The Senate steadies the traumatised city and oversees a hasty, unplanned reconstruction.",
    events: ["Gauls under Brennus sack Rome (~390 BC)", "Only the Capitol holds out", "The Servian Wall of tufa is raised in response"],
    builds: ["The great Servian Wall (tufa blocks)", "Hasty, unplanned rebuilding — crooked lanes", "Temple of Concord vowed"],
    changed: "Rome is stormed and burned by the Gauls — a trauma it never forgets. The city throws up its first great stone wall and rebuilds in a chaotic warren.",
  },
  {
    year: -146, ad: "146 BC", era: "MISTRESS OF THE SEA",
    ruler: "Carthage destroyed — Rome rules the Mediterranean",
    pop: 375000, popLabel: "~350,000–400,000", rank: "Master of the Mediterranean",
    gdp: 45, R: 200,
    classes: { Elite: 4, Free: 56, Enslaved: 38, Garrison: 2, Clergy: 0 },
    inst: { court: "nascent", senate: "active", prefect: "nascent", consuls: "active", annona: "nascent" },
    flows: { milan: 0, ravenna: 0, cpole: 0, country: 0, church: 0 },
    wealth: "Plunder pours IN. The sack of Carthage and Corinth (both 146 BC), the wealth of conquered Greece and Spain, and tides of enslaved war-captives flood the city and remake its economy.",
    crime: "Wealth and slavery strain the old order: a tiny elite grows fabulously rich while dispossessed farmers crowd into the city. The tensions that will tear the Republic apart are forming.",
    govt: "The Senate, dominated by a conquering aristocracy, governs a Mediterranean empire — though it is increasingly run for the few.",
    senate: "At the height of its authority: the Senate directs the armies and provinces that have made Rome supreme.",
    events: ["Carthage & Corinth destroyed (146 BC)", "Greece and Spain absorbed; war-captives flood the slave markets", "Greek art, luxury, and culture pour into Rome"],
    builds: ["First marble temples appear", "Aqueducts extended (Aqua Marcia, 144 BC)", "Crowded insulae begin to rise"],
    changed: "With Carthage in ashes, Rome has no rival left on the sea. Conquest pours in wealth, art, and enslaved people — and the city explodes in size beyond its old walls.",
  },
  {
    year: -44, ad: "44 BC", era: "CAESAR'S ROME",
    ruler: "Julius Caesar — dictator, assassinated on the Ides",
    pop: 800000, popLabel: "~750,000–900,000", rank: "Capital of the Mediterranean world",
    gdp: 80, R: 270,
    classes: { Elite: 3, Free: 52, Enslaved: 40, Garrison: 5, Clergy: 0 },
    inst: { court: "nascent", senate: "weakening", prefect: "nascent", consuls: "active", annona: "active" },
    flows: { milan: 0, ravenna: 0, cpole: 0, country: 0, church: 0 },
    wealth: "The wealth of a world flows to Rome, but unequally: a free grain dole now feeds the poor while warlords spend conquered fortunes on private armies and public games.",
    crime: "Lethal and political: armed street gangs (Clodius vs. Milo) have turned elections into riots, and the dictator himself is cut down in the Senate.",
    govt: "The Republic is breaking. Caesar, dictator for life, overshadows the consuls and Senate — and is assassinated for it on the Ides of March, 44 BC.",
    senate: "Still meeting, but cowed and sidelined by Caesar's dominance — its members will murder him to try to save it.",
    events: ["Caesar dictator for life — then assassinated (44 BC)", "Free grain dole feeds ~320,000", "Caesar's new Forum and basilica reshape the centre"],
    builds: ["Forum of Caesar & Basilica Julia", "Plans to drain the Pontine marshes", "Chronic fires & tenement collapses in the crowded core"],
    changed: "A teeming metropolis near a million, choked with crowds, fires, and political bloodshed. The Republic dies with Caesar — and one-man rule is coming.",
  },
  {
    year: 14, ad: "14 AD", era: "BRICK INTO MARBLE",
    ruler: "Augustus — first emperor; 'found it brick, left it marble'",
    pop: 1000000, popLabel: "~1.0 million", rank: "#1 — the greatest city on Earth",
    gdp: 95, R: 330,
    classes: { Elite: 3, Free: 49, Enslaved: 38, Garrison: 10, Clergy: 0 },
    inst: { court: "active", senate: "weakening", prefect: "active", consuls: "nominal", annona: "active" },
    flows: { milan: 0, ravenna: 0, cpole: 0, country: 0.1, church: 0 },
    wealth: "The settled peace (Pax Romana) turns conquest into steady revenue. The whole empire's grain and taxes converge on a city of a million that produces little but consumes everything.",
    crime: "Augustus founds the first real public-safety forces: the Vigiles (night watch & fire brigade), the Urban Cohorts (police), and the Praetorian Guard.",
    govt: "Augustus keeps the Republic's forms — consuls, Senate — but holds the real power himself, and creates the Urban Prefecture to run the city.",
    senate: "Outwardly honoured, quietly tamed: Augustus rules through it while leaving the trappings of senatorial dignity intact.",
    events: ["Augustus dies (14 AD) after 40 years of rule", "Vigiles & Urban Cohorts created — first fire & police service", "The city divided into 14 administrative regions"],
    builds: ["Forum of Augustus & Ara Pacis", "Agrippa's Pantheon, Baths & aqueducts", "Mausoleum of Augustus; Theatre of Marcellus"],
    changed: "Augustus turns a city of brick into one of marble and gives it, at last, fire brigades, police, and order. The metropolis of a million has arrived — and so has one-man rule.",
  },
  {
    year: 80, ad: "80 AD", era: "THE COLOSSEUM RISES",
    ruler: "Titus — the Flavian Amphitheatre is dedicated",
    pop: 1000000, popLabel: "~1.0 million+", rank: "#1 — the imperial metropolis",
    gdp: 98, R: 405,
    classes: { Elite: 3, Free: 48, Enslaved: 38, Garrison: 11, Clergy: 0 },
    inst: { court: "active", senate: "weakening", prefect: "active", consuls: "nominal", annona: "active" },
    flows: { milan: 0, ravenna: 0, cpole: 0, country: 0.12, church: 0 },
    wealth: "Tribute, taxes, and Egyptian grain stream in to feed and amuse a million people. The spoils of the Jewish War pay for the greatest amphitheatre ever built.",
    crime: "Vigiles and Urban Cohorts keep a firm imperial order. After the great fire of 64, much of the centre has been rebuilt in brick-faced concrete with wider streets.",
    govt: "The mature imperial machine: emperor, Urban Prefect, Vigiles, and a vast grain dole running a city the Republic could never have managed.",
    senate: "Prestigious but politically secondary — a pool of administrators and a stage for imperial ceremony.",
    events: ["Colosseum dedicated (80 AD) with 100 days of games", "Rebuilding after the Great Fire of 64", "Aqueducts and baths multiply across the city"],
    builds: ["The Colosseum (Flavian Amphitheatre)", "Baths of Titus", "Brick-faced concrete rebuilding, wider avenues"],
    changed: "The Colosseum opens and the imperial capital is at full, swaggering height — a marble-and-concrete metropolis of a million, the wonder of the world.",
  },
  {
    year: 117, ad: "117 AD", era: "THE APEX",
    ruler: "Death of Trajan — the Empire at its greatest extent",
    pop: 1100000, popLabel: "~1.0–1.2 million", rank: "#1 — the largest city on Earth",
    gdp: 100, R: 999,
    classes: { Elite: 3, Free: 47, Enslaved: 38, Garrison: 12, Clergy: 0 },
    inst: { court: "active", senate: "active", prefect: "active", consuls: "active", annona: "active" },
    flows: { milan: 0, ravenna: 0, cpole: 0, country: 0.12, church: 0 },
    wealth: "Wealth flows INTO Rome. The whole Mediterranean's grain, taxes, and tribute converge here; the city consumes far more than it produces, sustained by an empire built to feed it.",
    crime: "No police as we know it. Seven cohorts of Vigiles fight fires and watch the night; the Urban Cohorts crush riots. After dark the streets belong to muggers and falling roof-tiles.",
    govt: "Full Roman municipal machine: resident emperor, Senate, Urban Prefect, consuls, and a grain dole feeding ~200,000 citizens free.",
    senate: "The Senate is wealthy and prestigious — a governing aristocracy, even if real power now sits with the emperor.",
    events: ["Empire at maximum extent under Trajan", "Free grain dole (annona) at full strength", "Hadrian succeeds; will rebuild the Pantheon"],
    builds: ["Trajan's Forum, Markets & Column (112)", "Baths of Trajan (109)", "Colosseum (80) in daily use"],
    changed: "The baseline: an unwalled metropolis of roughly a million, packed wall-to-wall across all seven hills and the Campus Martius.",
  },
  {
    year: 165, ad: "165 AD", era: "THE FIRST PLAGUE",
    ruler: "Marcus Aurelius — the Antonine Plague arrives",
    pop: 1000000, popLabel: "~1.0 million (plague striking)", rank: "#1 — still the largest city on Earth",
    gdp: 96, R: 999,
    classes: { Elite: 3, Free: 47, Enslaved: 37, Garrison: 13, Clergy: 0 },
    inst: { court: "weakening", senate: "active", prefect: "active", consuls: "active", annona: "active" },
    flows: { milan: 0.1, ravenna: 0, cpole: 0, country: 0.15, church: 0 },
    wealth: "Wealth still pours in, but the first cracks show: the emperor spends his reign on the Danube rather than in Rome, and a plague carried home by the armies from the East begins killing thousands a week.",
    crime: "The Antonine Plague (from 165) overwhelms the city — at its height it may kill some 2,000 Romans a day. Disease, not crime, is suddenly the great leveller.",
    govt: "The machinery runs on, but Marcus Aurelius governs from frontier camps for years at a time; the resident emperor is increasingly an absent one.",
    senate: "Wealthy and active, the senatorial elite still supplies the empire's governors and generals.",
    events: ["Antonine Plague arrives with returning armies (165) — millions die empire-wide", "Marcus Aurelius spends his reign at war on the Danube", "The first sign that even Rome is not immune to catastrophe"],
    builds: ["Temple of the Deified Hadrian", "Column of Marcus Aurelius (begun later, 193)", "Routine upkeep — but no grand new fora"],
    changed: "The first real shock. A returning army carries home a plague that may kill a tenth of the empire — and the emperor is permanently away at the front. The peak has passed, though almost no one yet knows it.",
  },
  {
    year: 212, ad: "212 AD", era: "THE SEVERAN HEIGHT",
    ruler: "Caracalla grants citizenship to all — and builds his baths",
    pop: 1000000, popLabel: "~1.0 million", rank: "#1 — the unrivalled metropolis",
    gdp: 92, R: 999,
    classes: { Elite: 3, Free: 50, Enslaved: 34, Garrison: 13, Clergy: 0 },
    inst: { court: "active", senate: "weakening", prefect: "active", consuls: "active", annona: "active" },
    flows: { milan: 0.15, ravenna: 0, cpole: 0, country: 0.2, church: 0 },
    wealth: "Money still flows to Rome, and Caracalla spends it on the greatest baths the city has ever seen. But to meet the soaring price of the army he debases the silver coinage and extends citizenship to nearly all free men — partly to widen the tax net.",
    crime: "Lavish and orderly on the surface, but the Severans rule by buying the army's loyalty. The Edict of Caracalla (212) makes almost every free inhabitant a citizen — diluting a status that once set Romans apart.",
    govt: "The emperor and army now eclipse the Senate. 'Enrich the soldiers and scorn everyone else,' Septimius Severus is said to have told his sons.",
    senate: "Still immensely rich, but politically sidelined: the Severans rule through the legions and their own appointees, not the senatorial order.",
    events: ["Edict of Caracalla (212): citizenship for nearly all free men", "Baths of Caracalla completed (216) — colossal imperial splendour", "Silver coinage debased to pay the army — slow inflation sets in"],
    builds: ["Baths of Caracalla", "Arch of Septimius Severus (203)", "The Septizodium"],
    changed: "The last age of confident monumental grandeur — the vast Baths of Caracalla rise. Yet citizenship is cheapened, the coinage debased, and the army's price keeps climbing. The rot is financial, and invisible behind the marble.",
  },
  {
    year: 250, ad: "250 AD", era: "THE CRISIS",
    ruler: "Military anarchy and the Plague of Cyprian",
    pop: 850000, popLabel: "~800,000–900,000", rank: "#1 — but the empire is fracturing",
    gdp: 84, R: 560,
    classes: { Elite: 3, Free: 48, Enslaved: 33, Garrison: 16, Clergy: 1 },
    inst: { court: "weakening", senate: "weakening", prefect: "active", consuls: "active", annona: "active" },
    flows: { milan: 0.25, ravenna: 0, cpole: 0, country: 0.25, church: 0.05 },
    wealth: "The flow falters. Emperors rise and fall within months, the coinage is now mostly base metal, and a new plague stalks the streets. Wealthy families quietly begin shifting their assets to fortified country estates.",
    crime: "The Crisis of the Third Century: some 26 emperors in 50 years, breakaway states, barbarian raids, and the Plague of Cyprian (from 249) killing thousands. Order inside Rome holds — but the wider world is coming apart.",
    govt: "Chronic instability: emperors are made and murdered by the army. Rome's civic institutions keep grinding, but imperial authority is in chaos.",
    senate: "Increasingly bypassed by soldier-emperors who owe their throne to the legions, not the curia.",
    events: ["Crisis of the Third Century — ~26 emperors in 50 years", "Plague of Cyprian (from 249) ravages the city", "Currency collapse: the silver denarius is now mostly bronze"],
    builds: ["Almost no new monumental work — money and stability are gone", "Patchier upkeep of existing buildings"],
    changed: "Now the writing is unmistakable. Emperors are murdered in droves, the money is worthless, and a second great plague hits. The city is still vast — but for the first time, holding it together feels uncertain.",
  },
  {
    year: 271, ad: "271 AD", era: "CRISIS & WALLS",
    ruler: "Aurelian begins the great wall circuit",
    pop: 750000, popLabel: "~700,000–800,000", rank: "#1 — but no longer unchallenged",
    gdp: 78, R: 360,
    classes: { Elite: 3, Free: 49, Enslaved: 33, Garrison: 15, Clergy: 0 },
    inst: { court: "weakening", senate: "active", prefect: "active", consuls: "active", annona: "active" },
    flows: { milan: 0.3, ravenna: 0, cpole: 0, country: 0.2, church: 0.05 },
    wealth: "The Crisis of the Third Century pulls emperors to the frontiers — Milan, Trier, Sirmium. Where the emperor camps, the army payroll and bureaucracy follow. Rome is still rich, but the spending is starting to roam.",
    crime: "Debased coinage, runaway inflation, and the Plague of Cyprian. Insecurity is now structural — for the first time in ~500 years, Rome needs walls.",
    govt: "Institutions intact, but emperors increasingly absent, leading armies rather than residing in the capital.",
    senate: "Still active and rich; senators dominate civic and religious offices.",
    events: ["Aurelian Walls begun (271, done ~275) — 19 km of brick-faced concrete", "Plague of Cyprian still scarring the population", "The silver coinage all but collapses"],
    builds: ["Aurelian Walls & gates", "Temple of Sol Invictus"],
    changed: "A defensive ring is thrown around the city — the clearest possible admission that the unthinkable had become thinkable.",
  },
  {
    year: 330, ad: "330 AD", era: "A RIVAL CAPITAL",
    ruler: "Constantine dedicates Constantinople; Christianity ascendant",
    pop: 700000, popLabel: "~650,000–750,000", rank: "#1 — now shared with “New Rome”",
    gdp: 66, R: 335,
    classes: { Elite: 3, Free: 53, Enslaved: 26, Garrison: 13, Clergy: 5 },
    inst: { court: "gone", senate: "active", prefect: "active", consuls: "active", annona: "active" },
    flows: { milan: 0.5, ravenna: 0, cpole: 0.55, country: 0.3, church: 0.25 },
    wealth: "Two drains open at once. The Western court sits at Milan, and in 332 Constantine diverts the Egyptian grain fleet — for centuries Rome's lifeline — to feed his new eastern capital instead. Rome now leans entirely on African grain.",
    crime: "Materially secure but politically hollowed. The emperor visits rarely; Rome keeps its Senate, games, and dole, but the levers of empire are pulled elsewhere.",
    govt: "Civic government functions, but the imperial residence is permanently gone. Rome is honoured, not governed.",
    senate: "Constantine creates a SECOND senate at Constantinople, splitting the aristocracy's prestige. Rome's Senate stays grand but provincial.",
    events: ["Constantinople dedicated as “New Rome” (330)", "Egyptian grain fleet redirected to the East (332)", "Old St. Peter's & St. John Lateran rising — Christian monumentalism begins"],
    builds: ["Old St. Peter's (Vatican)", "St. John Lateran", "Basilica of Maxentius finished by Constantine"],
    changed: "A rival capital is consecrated and the grain ships turn east. The blocks still fill the walls, but the city's reason for being a million-strong is quietly removed.",
  },
  {
    year: 410, ad: "410 AD", era: "THE FIRST SACK",
    ruler: "Alaric and the Visigoths breach the walls",
    pop: 550000, popLabel: "~500,000–600,000", rank: "#2 — behind Constantinople",
    gdp: 48, R: 290,
    classes: { Elite: 4, Free: 55, Enslaved: 22, Garrison: 11, Clergy: 8 },
    inst: { court: "gone", senate: "weakening", prefect: "active", consuls: "active", annona: "weakening" },
    flows: { milan: 0.1, ravenna: 0.6, cpole: 0.5, country: 0.5, church: 0.4 },
    wealth: "The court has fled to RAVENNA (402) — ringed by marshes, with a sea-escape to Constantinople, it is everything indefensible Rome is not. Frightened senators pour money into fortified country estates; the aristocracy begins to live on its land, not in the city.",
    crime: "Three days of looting (24–27 Aug 410). The first capture of Rome in 800 years stuns the world — Jerome weeps; Augustine answers with the City of God.",
    govt: "The Urban Prefect still administers the city, but the grain supply is faltering and many senatorial fortunes are wrecked in the sack.",
    senate: "Alaric's siege impoverishes or scatters many senators; some flee to estates in Africa and Sicily. The order survives but is shaken.",
    events: ["Sack of Rome by Alaric (410) — churches largely spared", "Court at Ravenna since 402, chosen for its safety", "African grain shipments increasingly unreliable"],
    builds: ["Hasty repairs to the Aurelian Walls", "No major new secular construction"],
    changed: "The first fires in the Forum. The fringe districts begin to thin as refugees flee and the dole wavers.",
  },
  {
    year: 455, ad: "455 AD", era: "THE VANDAL SACK",
    ruler: "Genseric strips the city for fourteen days",
    pop: 350000, popLabel: "~300,000–400,000", rank: "#3–4 in the Mediterranean",
    gdp: 33, R: 235,
    classes: { Elite: 4, Free: 56, Enslaved: 18, Garrison: 12, Clergy: 10 },
    inst: { court: "gone", senate: "weakening", prefect: "active", consuls: "nominal", annona: "gone" },
    flows: { milan: 0, ravenna: 0.6, cpole: 0.6, country: 0.7, church: 0.55 },
    wealth: "The decisive economic blow: the Vandals took Carthage in 439, severing Rome's last grain lifeline. The dole is finished, and the artificially-swollen population starts to drain away for good. Productive wealth is now in the countryside and the Church.",
    crime: "A far more thorough plunder than Alaric's. Gilded bronze roof-tiles are torn from the temples; treasures and hostages — including the empress — shipped to Carthage. Pope Leo I bargains to limit the killing.",
    govt: "The Urban Prefect endures, but with no grain to distribute his office loses its central purpose. The city must now feed itself.",
    senate: "Senators retreat to self-sufficient latifundia. Civic office becomes a burden to be avoided rather than an honour to be won.",
    events: ["Vandal sack under Genseric (455) — 14 days of looting", "Carthage & African grain lost since 439 — the dole collapses", "Temples stripped of their gilt bronze"],
    builds: ["Patchwork church repairs under Pope Leo I", "Civic maintenance failing"],
    changed: "The gilding is literally carried off and the grain is gone. Whole neighbourhoods on the hills begin reverting to gardens and waste.",
  },
  {
    year: 476, ad: "476 AD", era: "FALL OF THE WEST",
    ruler: "Odoacer deposes Romulus Augustulus",
    pop: 250000, popLabel: "~150,000–300,000", rank: "Outside the Mediterranean top five",
    gdp: 24, R: 195,
    classes: { Elite: 4, Free: 57, Enslaved: 15, Garrison: 12, Clergy: 12 },
    inst: { court: "gone", senate: "nominal", prefect: "active", consuls: "nominal", annona: "gone" },
    flows: { milan: 0, ravenna: 0.7, cpole: 0.6, country: 0.8, church: 0.6 },
    wealth: "The Western fisc no longer exists. Odoacer rules Italy from Ravenna; what tax survives flows there. Real wealth is land — and land means the villa, not the townhouse. Constantinople is now indisputably the richest city in the Roman world.",
    crime: "Surprisingly orderly. The Senate still meets, games still run, but maintenance budgets are gone — the monuments stand only through their own colossal inertia.",
    govt: "The municipal shell persists under a barbarian king: Urban Prefect, Senate, and a notional consulship, but no emperor and no empire to serve.",
    senate: "The Senate endures and even sends an embassy to Constantinople, negotiating Italy's new status — its last era of real diplomatic weight.",
    events: ["Last Western emperor deposed (476)", "Odoacer rules as King of Italy under nominal Eastern authority", "The Senate negotiates directly with Constantinople"],
    builds: ["No new monuments", "Theoderic will soon fund selective repairs"],
    changed: "The Western Empire is over, yet the city outlives the state — emptier and dimmer, but still recognisably Rome.",
  },
  {
    year: 526, ad: "526 AD", era: "OSTROGOTHIC TWILIGHT",
    ruler: "Theoderic's Italy — and the killing of Boethius",
    pop: 120000, popLabel: "~100,000–150,000", rank: "A Gothic king's honoured showpiece",
    gdp: 18, R: 165,
    classes: { Elite: 4, Free: 56, Enslaved: 14, Garrison: 10, Clergy: 16 },
    inst: { court: "gone", senate: "nominal", prefect: "active", consuls: "nominal", annona: "gone" },
    flows: { milan: 0, ravenna: 0.9, cpole: 0.5, country: 0.8, church: 0.7 },
    wealth: "An Indian summer — Theoderic spends real money repairing Rome's walls and monuments. But his capital and treasury are at RAVENNA, which he adorns with the mosaics Rome can no longer afford. The glamour, and the gold, are in the marshes.",
    crime: "Stable and policed under Gothic rule, the safest the city has felt in a century — but it is a museum-piece being maintained, not a living capital.",
    govt: "Theoderic preserves Roman administration wholesale; the Senate and Prefecture function under Gothic oversight from Ravenna.",
    senate: "Then the rupture: Theoderic executes the senator-philosopher Boethius (524) and his father-in-law Symmachus (525) for suspected treason. The senatorial intellectual elite is gutted; trust between Goth and Senate shatters.",
    events: ["Theoderic repairs walls, aqueducts & monuments", "Boethius executed (524); Symmachus executed (525)", "Death of Theoderic (526) — the settlement begins to unravel"],
    builds: ["Wall and aqueduct repairs", "Public buildings restored under Cassiodorus's administration"],
    changed: "Briefly tended and repaired — but the killing of Boethius marks the Senate's elite breaking, and the inhabited zone keeps shrinking toward the river.",
  },
  {
    year: 537, ad: "537 AD", era: "THE AQUEDUCTS CUT",
    ruler: "Witigis besieges Belisarius — the water is severed",
    pop: 50000, popLabel: "~50,000 and crashing", rank: "A minor city, fought over by armies",
    gdp: 8, R: 120,
    classes: { Elite: 3, Free: 55, Enslaved: 8, Garrison: 18, Clergy: 16 },
    inst: { court: "gone", senate: "nominal", prefect: "weakening", consuls: "gone", annona: "gone" },
    flows: { milan: 0, ravenna: 0.6, cpole: 0.8, country: 0.55, church: 0.8 },
    wealth: "Justinian's reconquest makes Italy a war zone administered from CONSTANTINOPLE. Wealth doesn't relocate so much as evaporate — burned, looted, or sent east as plunder and tax. The high quarters, with no water, are simply abandoned.",
    crime: "Total war. The Gothic War (535–554) turns Rome into a prize that changes hands again and again. In 537 the Ostrogoth king Witigis cuts all eleven aqueducts — the single most catastrophic blow the city ever suffered.",
    govt: "Civic government barely operates under siege. The last Western consul, Basilius, held office in 541; after him the 1,000-year-old consulship simply ends.",
    senate: "The war scatters and ruins the senatorial order; in 546 Totila will briefly empty Rome of its entire population, dispersing the surviving senators forever.",
    events: ["Witigis severs every aqueduct (537) — baths & fountains run dry", "Belisarius holds the walls through a year-long siege", "Consulship lapses after Basilius (541); Totila empties the city (546)"],
    builds: ["Frantic wall and gate repairs", "Tiber water-mills improvised when the aqueducts fail"],
    changed: "The arteries are cut. The baths fall silent, the hills empty, and survivors crowd down into the Campus Martius bend — the only place left with water from the river.",
  },
  {
    year: 590, ad: "590 AD", era: "GREGORY'S PAPAL CITY",
    ruler: "Gregory the Great becomes pope",
    pop: 30000, popLabel: "~30,000 or fewer", rank: "Minor in fact · spiritual capital of the Latin West",
    gdp: 3, R: 95,
    classes: { Elite: 2, Free: 56, Enslaved: 5, Garrison: 7, Clergy: 30 },
    inst: { court: "gone", senate: "vestigial", prefect: "nominal", consuls: "gone", annona: "gone" },
    flows: { milan: 0, ravenna: 0.7, cpole: 0.6, country: 0.5, church: 1.0 },
    wealth: "The wealth that remains belongs to the CHURCH. The Patrimony of St Peter — vast estates across Italy and Sicily — funds the city's survival, and the Pope now feeds the poor where the emperors once did. Civil Italy is run from the Exarchate of Ravenna for Constantinople.",
    crime: "A flood-and-plague-stricken town governed in practice by the Church. The Forum is grazed by cattle; ancient marbles are burned for lime or hauled off for new churches.",
    govt: "The state has effectively withdrawn. Pope Gregory negotiates with the Lombards, organises the grain, and administers justice — the bishop has become the city's true magistrate.",
    senate: "The Senate is now vestigial — barely attested, with no real function. Its last recorded act, dedicating statues to the emperor Phocas, comes in 603.",
    events: ["Gregory I elected amid Tiber flood and plague (590)", "The Church assumes the civic functions the state abandoned", "Lombard pressure on all sides; Exarchate of Ravenna (est. 584) governs for the East"],
    builds: ["Churches maintained and founded", "Ancient structures mined for spolia"],
    changed: "A million has become thirty thousand. The capital of the world is now a holy ruin clinging to the Tiber, its empty hills returned to vineyard and pasture.",
  },
  {
    year: 630, ad: "630 AD", era: "THE SENATE'S END",
    ruler: "Honorius I turns the Curia into a church",
    pop: 25000, popLabel: "~25,000", rank: "A Byzantine frontier town under the Exarchate",
    gdp: 3, R: 90,
    classes: { Elite: 1, Free: 55, Enslaved: 4, Garrison: 10, Clergy: 30 },
    inst: { court: "gone", senate: "gone", prefect: "gone", consuls: "gone", annona: "gone" },
    flows: { milan: 0, ravenna: 0.8, cpole: 0.6, country: 0.4, church: 1.0 },
    wealth: "Whatever Italy still generates is taxed by the Exarchate of RAVENNA for Constantinople, or held by the CHURCH. Rome produces almost nothing; it survives as a pilgrimage shrine and a papal seat, not an economy.",
    crime: "A quiet, half-empty town. The danger now is decay, malaria from the silting Tiber, and the slow quarrying of antiquity for stone.",
    govt: "The ancient municipal offices are gone. Rome is administered by the Pope and a Byzantine duke answering to the Exarch of Ravenna.",
    senate: "The end. The Senate's last act was in 603; around 630 Pope Honorius I converts its house, the Curia Julia, into the church of Sant'Adriano. The 1,100-year-old Roman Senate ceases to exist — its hall becomes a place of Christian worship.",
    events: ["Curia Julia converted to the church of Sant'Adriano (630) — the Senate is gone", "Column of Phocas (608) was the last monument ever raised in the Forum", "Rome ruled by Pope and Byzantine duke under the Exarchate"],
    builds: ["Curia → church of Sant'Adriano", "Pagan temples gradually re-consecrated or quarried"],
    changed: "The Senate's own house becomes a church. The institution that named the Republic and the Empire is extinguished — and ancient Rome, as a polity, is finished.",
  },
];

// ── DAY TO DAY: what you'd actually see on the streets ───────────────
const STREET = {
  "-753": { state: "A HILLTOP VILLAGE", txt: "Round wattle-and-daub huts with thatched roofs cluster on the Palatine, smoke curling from their roof-holes. Below lies a malarial marsh — the future Forum — used for burials and grazing. Pigs and cattle root between the dwellings; the 'streets' are muddy tracks. This is a herders' settlement, not yet a town." },
  "-509": { state: "AN ETRUSCAN-BUILT CITY", txt: "The marsh has been drained by a great stone sewer, the Cloaca Maxima, and the Forum is now a paved public square. Mudbrick houses with terracotta roof-tiles line real streets, and the new Temple of Jupiter crowns the Capitol in painted stone and clay. It looks, for the first time, like a city." },
  "-390": { state: "REBUILT IN HASTE", txt: "The smell of old burning still hangs about: the Gauls torched the city and the rebuild was frantic and unplanned, leaving a tangle of crooked lanes that will frustrate Rome for centuries. A massive new wall of tufa blocks now rings the hills. Everything is cheap, quick, and defensive." },
  "-146": { state: "BOOMING & GREEK-STRUCK", txt: "The city bursts at the seams. Wealth and enslaved captives from the eastern wars pour in; the first marble temples gleam among the brick, Greek statues fill the porticoes, and crowded apartment blocks climb skyward. Slave markets do brisk trade, and the old city spills out beyond its walls." },
  "-44": { state: "TEEMING & FLAMMABLE", txt: "Approaching a million people, Rome is a deafening, dangerous warren: jerry-built insulae six storeys high, forever catching fire or collapsing; carts banned by day so nights roar with traffic; political graffiti and armed gangs in the streets. Caesar's gleaming new Forum rises beside the chaos of the old one." },
  "14": { state: "BRICK BECOMING MARBLE", txt: "Augustus's marble city dazzles: the Campus Martius fills with temples, porticoes, baths and his round Mausoleum, all dressed in white stone. For the first time fountains run on aqueduct water across the regions, a night watch patrols against fire, and the streets — though still cramped — feel governed." },
  "80": { state: "MONUMENTAL & REBUILT", txt: "The new Colosseum towers over the centre, drawing crowds in their tens of thousands. After Nero's great fire, much of the city has been rebuilt in fire-resistant brick-faced concrete with wider, regulated streets. Aqueduct-fed baths steam on every side — the imperial capital at its swaggering, marble-clad height." },
  117: { state: "GLEAMING & MAINTAINED", txt: "A wall of noise, smoke and humanity. Five- and six-storey apartment blocks (insulae) crowd narrow streets, their ground floors a continuous run of shops and cookshops — most tenants have no kitchen of their own. Marble façades and gilded bronze roofs blaze in the sun; fountains gush on every corner from the aqueducts, and the great baths are packed daily. Wheeled carts are banned by day, so the nights rattle with delivery traffic and the dawn reeks of woodsmoke and the Tiber." },
  165: { state: "GLEAMING, BUT GRIEVING", txt: "On the surface the city is as magnificent and crowded as ever — but the plague has hollowed the bustle. Funeral carts work the streets, some workshops stand shuttered for want of hands, and the price of skilled labour climbs as the dead are mourned. The fountains still run and the baths still fill, yet there is a new fragility behind the marble." },
  212: { state: "MONUMENTAL & CONFIDENT", txt: "The city looks invincible: the enormous new Baths of Caracalla open, grand enough for sixteen hundred bathers at once, all heated marble and mosaic. The streets teem, the games are spectacular, the dole flows. But the silver in your purse buys a little less each year, and the soldiers who guard the emperor are paid better than ever — the bill for all this splendour is quietly mounting." },
  250: { state: "FRAYING AT THE EDGES", txt: "The grandeur still stands, but upkeep is slipping and the mood is jittery. Inflation means shopkeepers haggle in goods as much as coin, and the base-metal currency is distrusted. Plague empties tenement floors; the rich quietly send their silver and their families out to country villas. The crowds are thinner, the talk darker." },
  271: { state: "STILL KEPT, MORE ANXIOUS", txt: "The streets are as dense as ever, but the city's energy has turned defensive: gangs of labourers and soldiers raise the colossal brick circuit of the Aurelian Walls, and bricks and money are pulled toward the gates. Inflation means shop-prices are chalked up higher week by week. The monuments still gleam, the baths still steam — but there is a new, watchful mood near the ramparts." },
  330: { state: "A NEW KIND OF BUILDING BOOM", txt: "The old centre is maintained and busy, but the cranes have moved to the edges — vast Christian basilicas (St Peter's, the Lateran) rise in plain brick, then dressed with columns and marble quietly lifted from older monuments. This is the first age of spolia: reused antiquity. Pagan temples still smoke with sacrifice, but imperial money now flows to the churches, and the grandest new spaces are Christian." },
  410: { state: "FIRST SCARS", txt: "Walk the city and you pass burnt patches — gutted aristocratic mansions, the Gardens of Sallust scorched by Alaric's Goths. Repairs are patchy and slow. Grand houses stand shuttered as their owners flee to country estates, and scavengers have already begun prising marble and lead from the empty shells. The fountains still run, but the swagger is gone." },
  455: { state: "STRIPPED & THINNING", txt: "The skyline has literally dulled: the Vandals tore the gilded bronze tiles off the temples, leaving bare rafters open to the rain and rot. With the grain dole gone, the markets are thinner and whole apartment blocks stand empty. New work is all patch-and-mend — walls stitched together from broken columns and second-hand brick — and the first squatters move into the abandoned halls of the rich." },
  476: { state: "STANDING BY INERTIA", txt: "The monuments still stand, but only because no one has knocked them down: weeds sprout in the cracks, toppled statues lie where they fell, the open squares go unswept. There is almost no new building — what there is, is cheap: timber lean-tos against ancient walls, and rubble partition-walls chopping a once-grand domus into a warren of tenement rooms. The baths run fewer fires; the Forum is quieter every year." },
  526: { state: "BRIEFLY TENDED", txt: "A short reprieve. Theoderic's officials patch the drains, repair the walls, and even clean and prop up famous monuments — Romans live amid a grandeur they can admire but could never now build. Yet the inhabited zone is visibly contracting: the Esquiline and Caelian heights are thinning into walled gardens and vineyards, and herders graze stock where dense streets once ran." },
  537: { state: "WATERLESS & EMPTYING", txt: "The day the aqueducts are cut, the city changes forever: fountains die, the great baths are abandoned overnight, the public latrines go foul. People haul water from the Tiber or sink crude wells, and floating mills are lashed to the riverbanks to grind grain once the aqueduct-mills stop. Under siege, gates are bricked up and the tombs and porticoes outside the walls are torn down for stone and clear lines of fire." },
  590: { state: "A TOWN INSIDE A RUIN", txt: "Cattle and goats graze the Forum among toppled columns — the square is becoming pasture. Ancient marble is fed to lime-kilns for mortar, bronze cramps are gouged from the stonework, and whole temples are mined to build churches. The living crowd into reused brick-and-timber houses in the Tiber bend; the great hills are empty fields and rubble. Only the churches are kept in repair, and pilgrims pick their way through the wreckage of a metropolis." },
  630: { state: "ANTIQUITY REPURPOSED", txt: "The city is a village wearing the bones of an empire. Temples are being re-consecrated as churches (the Pantheon already among them), grand porticoes are walled up into dwellings, and the Senate house itself becomes a church. Most of the walled area is now disabitato — vineyards, marsh and ruin — while the inhabited huddle clusters by the river and around the great shrines, with a pilgrims' settlement growing by St Peter's. Stone-robbing is the city's steadiest trade." },
};

const MON = [
  { id: "stpeter", name: "Old St. Peter's", x: 120, y: 150, built: 319, church: true },
  { id: "hadrian", name: "Castel S. Angelo", x: 238, y: 196, built: 139 },
  { id: "pantheon", name: "Pantheon", x: 352, y: 250, built: 126 },
  { id: "capitol", name: "Capitol", x: 432, y: 300, built: -509, temple: true },
  { id: "curia", name: "Curia (Senate)", x: 470, y: 318, built: -600, curia: true },
  { id: "forum", name: "Forum", x: 482, y: 334, built: -600, temple: true },
  { id: "colosseum", name: "Colosseum", x: 548, y: 352, built: 80 },
  { id: "circus", name: "Circus Maximus", x: 452, y: 404, built: -600 },
  { id: "caracalla", name: "Baths of Caracalla", x: 476, y: 470, built: 216, water: true },
  { id: "diocbaths", name: "Baths of Diocletian", x: 568, y: 228, built: 306, water: true },
  { id: "lateran", name: "St. John Lateran", x: 624, y: 414, built: 324, church: true },
];

const DISTRICTS = [
  { n: "Campus Martius", x: 350, y: 232 },
  { n: "Vaticanus", x: 118, y: 116 },
  { n: "Transtiberim", x: 226, y: 360 },
  { n: "Capitolium", x: 432, y: 283 },
  { n: "Subura", x: 542, y: 285 },
  { n: "Palatium", x: 480, y: 374 },
  { n: "Aventinus", x: 404, y: 442 },
  { n: "Caelius", x: 582, y: 405 },
];

const GATES = [
  { n: "Flaminia", x: 405, y: 92, road: [455, 330] },
  { n: "Salaria", x: 605, y: 150, road: [455, 330] },
  { n: "Tiburtina", x: 668, y: 300, road: [470, 320] },
  { n: "Praenestina", x: 672, y: 372, road: [490, 340] },
  { n: "Appia", x: 470, y: 565, road: [460, 350] },
  { n: "Ostiensis", x: 300, y: 540, road: [400, 380] },
  { n: "Aurelia", x: 200, y: 320, road: [300, 330] },
];

const WALL_PATH = "M 405 80 C 520 70, 612 120, 652 210 C 700 290, 700 410, 632 478 C 560 548, 430 552, 360 525 C 295 552, 205 478, 205 405 C 200 320, 250 250, 285 200 C 312 145, 345 95, 405 80 Z";
const TIBER_PATH = "M 320 0 C 318 90, 372 150, 340 232 C 312 305, 250 332, 300 412 C 338 478, 322 552, 352 620";

const ECX = 452, ECY = 330, ERX = 232, ERY = 248;
const CORE_X = 352, CORE_Y = 300;   // medieval river-bend core (the FALL contracts toward this)
const FCORE_X = 470, FCORE_Y = 350; // founding core: Palatine / Forum (the RISE grows out from this)

// the early Servian circuit (rough), shown while the Republic was walled
const SERVIAN_PATH = "M 432 276 L 520 262 L 590 300 L 612 360 L 598 432 L 520 460 L 432 454 L 406 398 L 416 330 Z";

// social geography of Rome — assign each block a quarter by location
function quarterOf(x, y) {
  const near = (px, py, r) => (x - px) * (x - px) + (y - py) * (y - py) < r * r;
  if (near(618, 205, 42)) return "garrison";              // Castra Praetoria (NE)
  if (near(475, 360, 44) || near(585, 400, 46) || near(560, 150, 58) || near(405, 440, 40)) return "elite"; // Palatine, Caelian, Pincian/Quirinal gardens, Aventine
  if (near(475, 330, 42) || near(360, 235, 66)) return "merchant"; // Forum/Imperial fora, Campus Martius
  if (near(382, 488, 58) || (y > 440 && x > 300 && x < 430)) return "docks"; // Emporium / Aventine riverfront
  if (x < 300 && y > 250) return "foreign";               // Transtiberim (west of the river)
  if (x < 200 && y < 210) return "foreign";               // ager Vaticanus
  return "plebs";                                          // Subura & the dense majority
}
function ecclNear(x, y) {
  const near = (px, py, r) => (x - px) * (x - px) + (y - py) * (y - py) < r * r;
  return near(120, 150, 60) || near(624, 414, 46); // St Peter's (Vatican), Lateran
}

function makeBlocks() {
  let seed = 7;
  const rng = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const out = [];
  for (let gx = 220; gx <= 690; gx += 19) {
    for (let gy = 80; gy <= 580; gy += 17) {
      const nx = (gx - ECX) / ERX, ny = (gy - ECY) / ERY;
      if (nx * nx + ny * ny > 1) continue;
      const jx = gx + (rng() - 0.5) * 12;
      const jy = gy + (rng() - 0.5) * 10;
      const d = Math.hypot(jx - CORE_X, jy - CORE_Y);
      const d2 = Math.hypot(jx - FCORE_X, jy - FCORE_Y);
      out.push({ x: jx, y: jy, d, d2, w: 9 + rng() * 6, h: 7 + rng() * 4, r: rng(), rot: (rng() - 0.5) * 16, q: quarterOf(jx, jy), eccl: ecclNear(jx, jy) });
    }
  }
  return out;
}

// inhabited-radius by year — RISE grows out from the founding core; FALL contracts toward the river.
const RBYYEAR = { "-753": 45, "-509": 90, "-390": 120, "-146": 200, "-44": 270, 14: 330, 80: 405, 117: 999, 165: 999, 212: 999, 250: 560, 271: 470, 330: 400, 410: 330, 455: 280, 476: 235, 526: 200, 537: 148, 590: 112, 630: 102 };

// social quarters of the city
const Q_COLORS = { elite: "#9c4b56", plebs: "#c79a4e", merchant: "#4f9a8a", docks: "#4a6f93", foreign: "#c07a3a", garrison: "#7d8a93", eccl: "#9b7fc0" };
const Q_HI = { elite: "#bb626d", plebs: "#dcb265", merchant: "#64b8a6", docks: "#5e88ae", foreign: "#d8924e", garrison: "#98a4ac", eccl: "#b497d6" };
const Q_LABEL = { elite: "Senators & elite", plebs: "Plebs (insulae)", merchant: "Merchants & equestrians", docks: "Dockers & warehouses", foreign: "Foreigners (Transtiberim)", garrison: "Garrison (Praetorians)", eccl: "Church & clergy" };

// the DISPLAYED quarter of a block evolves over time: elite & merchant
// blocks are progressively subdivided and filled by the poor (ghettofication),
// commerce collapses, the Praetorians are disbanded (312), and the Church spreads.
function socialClass(b, year) {
  const r = b.r; // stable per-block 0..1
  // Church absorbs grand/abandoned properties — first near the basilicas, then widely
  if (b.eccl && year >= 330) return "eccl";
  if (year >= 590 && r > 0.76) return "eccl";
  if (year >= 537 && r > 0.88) return "eccl";
  switch (b.q) {
    case "elite":
      if (year <= 400) return "elite";                     // aristocracy still resident
      if (year <= 476) return r < 0.60 ? "elite" : "plebs"; // sacked domus subdivided
      if (year <= 526) return r < 0.32 ? "elite" : "plebs";
      return r < 0.10 ? "elite" : "plebs";                  // by 537+, squatters in old mansions
    case "merchant":
      if (year <= 410) return "merchant";
      if (year <= 455) return r < 0.55 ? "merchant" : "plebs"; // annona & trade collapse (439)
      if (year <= 526) return r < 0.25 ? "merchant" : "plebs";
      return "plebs";                                        // commercial function gone
    case "docks":
      if (year <= 410) return "docks";
      if (year <= 476) return r < 0.5 ? "docks" : "plebs";
      return "plebs";                                        // long-distance trade collapsed
    case "garrison":
      if (year < 312) return "garrison";                    // Praetorians disbanded by Constantine
      if (year <= 537) return r < 0.25 ? "garrison" : "plebs";
      return r < 0.5 ? "garrison" : "plebs";                 // small Gothic/Byzantine garrison
    case "foreign":
      return "foreign";                                      // riverside working population persists
    default:
      return "plebs";
  }
}
function socialNote(year) {
  if (year <= -500) return "A cluster of huts on the Palatine above a marshy valley — the city is barely born.";
  if (year <= -300) return "A compact city-state: dwellings on the hills, the drained Forum below, ringed by the Servian Wall.";
  if (year < 0) return "A booming Republican metropolis spilling far beyond its old walls as conquest pours in wealth and slaves.";
  if (year < 117) return "The imperial capital takes its mature shape — elite hills, dense plebeian quarters, the Forum's markets, riverside docks.";
  if (year <= 250) return "A stable social map: elite on the hills, plebs in the valleys, merchants at the Forum, dockers by the river.";
  if (year <= 400) return "Still broadly stable — though the aristocracy increasingly summers on fortified country estates.";
  if (year <= 476) return "Ghettofication begins: sacked and abandoned mansions are subdivided and filled by the poor.";
  if (year <= 537) return "Commerce has collapsed — merchants and dockers are gone, and the Church inherits grand properties.";
  return "A poor, clerical population clings to the river bend; the once-elite hills are now empty fields.";
}

function statusOf(m, year) {
  const b = m.built || 0;
  if (year < b - 10) return "none";
  if (year < b) return "building";
  if (m.curia) return year >= 630 ? "church" : "active";
  if (m.church) return "active";
  if (m.water && year >= 537) return "ruined";
  if (year >= 537) return "ruined";
  if (year >= 455) return "weathered";
  if (year >= 410) return "weathered";
  return "active";
}
const SC = { active: "#e7cf8f", building: "#9a8a5a", weathered: "#b7ab93", ruined: RUIN, church: "#9b7fc0", none: "transparent" };
const SR = { active: GOLD, building: GOLD_DIM, weathered: "#8c8068", ruined: "#4d453c", church: "#6f54a0", none: "transparent" };

function fmt(n) { if (n >= 1000000) return (n / 1000000).toFixed(1) + "M"; if (n >= 1000) return Math.round(n / 1000) + "k"; return "" + n; }

const CLASS_KEYS = ["Elite", "Free", "Enslaved", "Garrison", "Clergy"];
const CLASS_COLORS = { Elite: "#7c2d2d", Free: "#c89b3c", Enslaved: "#6f655a", Garrison: "#3f5d63", Clergy: "#4a3b6b" };
const CLASS_LABEL = { Elite: "Senatorial / equestrian elite", Free: "Free commoners (plebs)", Enslaved: "Enslaved persons", Garrison: "Soldiers / officials", Clergy: "Clergy & Church" };

const INST_KEYS = ["court", "senate", "prefect", "consuls", "annona"];
const INST_LABEL = { court: "Resident Emperor", senate: "Senate", prefect: "Urban Prefect", consuls: "Consulship", annona: "Grain Dole" };
const INST_COLOR = { nascent: "#4a6a8a", active: "#6fae5a", weakening: "#c8a23c", nominal: "#b06a2a", vestigial: "#8a4a2a", gone: "#5a3030" };
const INST_TEXT = { nascent: "not yet", active: "functioning", weakening: "weakening", nominal: "nominal only", vestigial: "vestigial", gone: "GONE" };

export default function DeclineOfRome() {
  const [i, setI] = useState(0);
  const [showSocial, setShowSocial] = useState(true);
  const [showDist, setShowDist] = useState(true);
  const [showMon, setShowMon] = useState(true);
  const [showWealth, setShowWealth] = useState(true);
  const s = SNAPS[i];
  const year = s.year;
  const blocks = useMemo(makeBlocks, []);
  const aqueductCut = year >= 537;
  const wallsUp = year >= 271;
  const rising = year < 117;                              // the city is still growing toward its apex
  const servianUp = year >= -520 && year <= -80;          // Republican-era walls

  const stacked = useMemo(() => {
    let acc = 0;
    return CLASS_KEYS.map((k) => { const v = s.classes[k] || 0; const seg = { k, v, start: acc }; acc += v; return seg; });
  }, [s]);

  const arrows = useMemo(() => ["milan", "ravenna", "cpole", "country"].map((k) => ({ k, v: s.flows[k] })).filter((f) => f.v >= 0.3), [s]);
  const income = useMemo(() => (year >= -146 && year <= 250) ? INCOME.filter((src) => year >= src.from && (src.until == null || year <= src.until)) : [], [year]);

  return (
    <div style={{ minHeight: "100%", background: "radial-gradient(120% 120% at 50% -10%, #1c1611 0%, #0d0a07 70%)", padding: 0, fontFamily: "'EB Garamond', Georgia, serif", color: PARCH }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=EB+Garamond:ital@0;1&display=swap');
        .rome-slider{-webkit-appearance:none;appearance:none;width:100%;height:6px;background:linear-gradient(90deg,${GOLD} 0%,${BLOOD} 100%);outline:none;cursor:pointer;}
        .rome-slider::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f4e4b8,${GOLD} 60%,${GOLD_DIM});border:2px solid #1c1611;box-shadow:0 0 0 2px ${GOLD},0 3px 8px rgba(0,0,0,.6);cursor:pointer;}
        .rome-slider::-moz-range-thumb{width:24px;height:24px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f4e4b8,${GOLD} 60%,${GOLD_DIM});border:2px solid #1c1611;cursor:pointer;}
        .erachip{transition:all .16s ease;}.erachip:hover{transform:translateY(-1px);}
        .fadein{animation:rfade .5s ease;}@keyframes rfade{from{opacity:0;transform:translateY(6px);}to{opacity:1;transform:none;}}
        @keyframes flow{to{stroke-dashoffset:-24;}}
        .wflow{stroke-dasharray:8 6;animation:flow 1s linear infinite;}
        @keyframes flowin{to{stroke-dashoffset:24;}}
        .wflowin{stroke-dasharray:8 6;animation:flowin 1s linear infinite;}
      `}</style>

      <div style={{ maxWidth: 1240, margin: "0 auto", padding: "26px 20px 46px" }}>
        <div style={{ textAlign: "center", marginBottom: 14 }}>
          <div style={{ fontFamily: "'Cinzel',serif", letterSpacing: 6, fontSize: 12, color: GOLD, opacity: 0.85 }}>S · P · Q · R</div>
          <h1 style={{ fontFamily: "'Cinzel',serif", fontWeight: 700, fontSize: 36, margin: "4px 0 2px", color: "#f1e3c2", letterSpacing: 2, textShadow: "0 2px 14px rgba(0,0,0,.6)" }}>THE EMPTYING OF ROME</h1>
          <div style={{ fontStyle: "italic", fontSize: 15, opacity: 0.8 }}>A million souls to a holy ruin — the city, its government, and its fleeing wealth · 117–630 AD</div>
        </div>

        <div key={i} className="fadein" style={{ textAlign: "center", border: `1px solid ${GOLD_DIM}`, borderLeft: `4px solid ${GOLD}`, borderRight: `4px solid ${GOLD}`, background: "linear-gradient(180deg,rgba(40,30,20,.7),rgba(20,15,10,.7))", padding: "10px 14px", marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 16, flexWrap: "wrap" }}>
            <span style={{ fontFamily: "'Cinzel',serif", fontSize: 40, fontWeight: 700, color: GOLD }}>{s.ad}</span>
            <span style={{ fontFamily: "'Cinzel',serif", fontSize: 19, letterSpacing: 3, color: "#e7cf8f" }}>{s.era}</span>
          </div>
          <div style={{ fontStyle: "italic", fontSize: 15, opacity: 0.9, marginTop: 2 }}>{s.ruler}</div>
        </div>

        <input className="rome-slider" type="range" min={0} max={SNAPS.length - 1} value={i} onChange={(e) => setI(Number(e.target.value))} />
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, gap: 5, flexWrap: "wrap" }}>
          {SNAPS.map((sn, idx) => (
            <button key={idx} className="erachip" onClick={() => setI(idx)} style={{ flex: "1 1 0", minWidth: 44, cursor: "pointer", padding: "6px 2px", background: idx === i ? GOLD : "rgba(60,46,32,.55)", color: idx === i ? "#241a10" : PARCH_D, border: `1px solid ${idx === i ? GOLD : GOLD_DIM}`, fontFamily: "'Cinzel',serif", fontSize: 10.5, fontWeight: idx === i ? 700 : 400 }}>{sn.year < 0 ? Math.abs(sn.year) + "bc" : sn.year}</button>
          ))}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", margin: "12px 0 16px" }}>
          <button onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0} style={{ cursor: i === 0 ? "default" : "pointer", opacity: i === 0 ? 0.4 : 1, background: "transparent", color: GOLD, border: `1px solid ${GOLD_DIM}`, padding: "6px 14px", fontFamily: "'Cinzel',serif", fontSize: 13 }}>◀ Earlier</button>
          <button onClick={() => setI(Math.min(SNAPS.length - 1, i + 1))} disabled={i === SNAPS.length - 1} style={{ cursor: i === SNAPS.length - 1 ? "default" : "pointer", opacity: i === SNAPS.length - 1 ? 0.4 : 1, background: "transparent", color: GOLD, border: `1px solid ${GOLD_DIM}`, padding: "6px 14px", fontFamily: "'Cinzel',serif", fontSize: 13 }}>Later ▶</button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.4fr) minmax(0,1fr)", gap: 16, alignItems: "start" }}>
          {/* MAP */}
          <div style={{ border: `2px solid ${GOLD_DIM}`, background: "#0c0906", padding: 8, boxShadow: "0 6px 30px rgba(0,0,0,.6)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "2px 4px 7px", flexWrap: "wrap", gap: 6 }}>
              <span style={{ fontFamily: "'Cinzel',serif", fontSize: 11, letterSpacing: 2, color: GOLD }}>VRBS ROMA · {s.ad}</span>
              <span style={{ display: "flex", gap: 5 }}>
                <LayerBtn on={showSocial} set={setShowSocial}>Quarters</LayerBtn>
                <LayerBtn on={showDist} set={setShowDist}>Districts</LayerBtn>
                <LayerBtn on={showMon} set={setShowMon}>Landmarks</LayerBtn>
                <LayerBtn on={showWealth} set={setShowWealth}>Wealth flows</LayerBtn>
              </span>
            </div>

            <svg viewBox="0 0 760 620" style={{ width: "100%", display: "block", background: "linear-gradient(160deg,#171008,#0f0a06)" }}>
              <defs>
                <radialGradient id="haze" cx="46%" cy="48%" r="60%"><stop offset="0%" stopColor="#3a2a14" stopOpacity="0.5" /><stop offset="100%" stopColor="#3a2a14" stopOpacity="0" /></radialGradient>
                <radialGradient id="vig" cx="50%" cy="48%" r="72%"><stop offset="62%" stopColor="#000" stopOpacity="0" /><stop offset="100%" stopColor="#000" stopOpacity="0.5" /></radialGradient>
                <marker id="ah" markerWidth="8" markerHeight="8" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#e7cf8f" /></marker>
                <marker id="ahin" markerWidth="9" markerHeight="9" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#f6d066" /></marker>
              </defs>

              <ellipse cx={ECX} cy={ECY} rx={ERX} ry={ERY} fill="url(#haze)" />

              <g>
                {blocks.map((b, k) => {
                  const R = RBYYEAR[s.year] ?? s.R;
                  const dist = rising ? b.d2 : b.d;
                  const inhab = dist <= R;
                  if (inhab) {
                    const q = showSocial ? socialClass(b, year) : null;
                    const fill = !showSocial ? (b.r > 0.78 ? TERRA_HI : TERRA) : (b.r > 0.7 ? Q_HI[q] : Q_COLORS[q]);
                    return <rect key={k} x={b.x - b.w / 2} y={b.y - b.h / 2} width={b.w} height={b.h} transform={`rotate(${b.rot} ${b.x} ${b.y})`} fill={fill} opacity={0.93} rx="1" />;
                  }
                  if (rising) {
                    // not yet urbanised — open countryside / pasture within the future walls
                    if (b.r > 0.45) return <path key={k} d={`M ${b.x - 4} ${b.y + 2} l 4 -6 l 4 6`} stroke={FIELD} strokeWidth="1.1" fill="none" opacity={0.32} />;
                    return null;
                  }
                  const thin = dist <= R + 46;
                  if (thin) {
                    return <rect key={k} x={b.x - b.w / 2} y={b.y - b.h / 2} width={b.w} height={b.h} transform={`rotate(${b.rot} ${b.x} ${b.y})`} fill={RUIN} opacity={0.5} rx="1" />;
                  }
                  if (b.r > 0.55) return <path key={k} d={`M ${b.x - 4} ${b.y + 2} l 4 -6 l 4 6`} stroke={FIELD} strokeWidth="1.3" fill="none" opacity={0.6} />;
                  return <circle key={k} cx={b.x} cy={b.y} r="1.4" fill="#4a4038" opacity={0.6} />;
                })}
              </g>

              <g opacity={0.5}>
                {GATES.map((g) => <line key={g.n} x1={g.road[0]} y1={g.road[1]} x2={g.x} y2={g.y} stroke="#7a6a4a" strokeWidth="2.2" />)}
              </g>

              <path d={TIBER_PATH} fill="none" stroke={WATER} strokeWidth="15" strokeOpacity="0.9" strokeLinecap="round" />
              <path d={TIBER_PATH} fill="none" stroke="#84a6b2" strokeWidth="3.5" strokeOpacity="0.5" />
              <ellipse cx="312" cy="372" rx="13" ry="7" fill="#2a2018" stroke={WATER} strokeWidth="2" />
              <text x="258" y="500" fill={WATER} fontSize="13" fontStyle="italic" transform="rotate(-12 258 500)">Tiberis</text>

              <g>
                {["M 760 320 L 600 322 L 568 230", "M 760 360 L 596 360 L 560 352", "M 760 400 L 624 414"].map((d, k) => (
                  <path key={k} d={d} fill="none" stroke={aqueductCut ? BLOOD : WATER} strokeWidth={aqueductCut ? 2 : 4} strokeDasharray={aqueductCut ? "5 7" : "none"} strokeOpacity={aqueductCut ? 0.75 : 0.8} />
                ))}
                <text x="700" y="345" fill={aqueductCut ? BLOOD : WATER} fontSize="10" fontStyle="italic" textAnchor="middle">{aqueductCut ? "aqueducts cut (537)" : "aqueducts"}</text>
              </g>

              {servianUp && <path d={SERVIAN_PATH} fill="none" stroke="#9c8a5e" strokeWidth="2.4" strokeOpacity="0.7" strokeDasharray="none" />}
              {servianUp && <text x="510" y="258" fill="#b8a06a" fontSize="9" fontStyle="italic" textAnchor="middle">Servian Wall</text>}
              {wallsUp && <path d={WALL_PATH} fill="none" stroke={year >= 537 ? "#8a7a55" : GOLD} strokeWidth="3.2" strokeOpacity={year >= 537 ? 0.55 : 0.75} strokeDasharray={year >= 410 ? "11 6" : "none"} />}
              {wallsUp && GATES.map((g) => (
                <g key={g.n}><circle cx={g.x} cy={g.y} r="3" fill="#1c1611" stroke={GOLD} strokeWidth="1.6" />
                  <text x={g.x} y={g.y - 6} fill="#b69a5e" fontSize="8" textAnchor="middle" fontStyle="italic">P. {g.n}</text></g>
              ))}

              {showDist && DISTRICTS.map((d) => (
                <text key={d.n} x={d.x} y={d.y} fill="#d9c48c" fontSize="11" textAnchor="middle" fontStyle="italic" style={{ textShadow: "0 1px 3px #000", letterSpacing: 0.5 }}>{d.n}</text>
              ))}

              {showMon && MON.map((m) => {
                const st = statusOf(m, year); if (st === "none") return null;
                const diamond = m.church || st === "church";
                return (
                  <g key={m.id} className="fadein">
                    {diamond
                      ? <rect x={m.x - 6} y={m.y - 6} width="12" height="12" transform={`rotate(45 ${m.x} ${m.y})`} fill={SC[st]} stroke={SR[st]} strokeWidth="2" />
                      : <circle cx={m.x} cy={m.y} r="6" fill={SC[st]} stroke={SR[st]} strokeWidth="2" strokeDasharray={st === "building" ? "3 3" : "none"} />}
                    {st === "ruined" && <line x1={m.x - 8} y1={m.y - 8} x2={m.x + 8} y2={m.y + 8} stroke={BLOOD} strokeWidth="1.3" opacity="0.85" />}
                    <text x={m.x + 9} y={m.y + 3} fill={st === "ruined" ? "#8a8070" : st === "church" ? "#c3a9e6" : st === "weathered" ? "#bbac8d" : "#ecd9a3"} fontSize="9" style={{ textShadow: "0 1px 2px #000" }}>{m.name}{m.curia && st === "church" ? " ✝" : ""}</text>
                  </g>
                );
              })}

              {showWealth && arrows.map((f) => {
                const a = DEST[f.k].ang * Math.PI / 180;
                const x1 = ECX + Math.cos(a) * 60, y1 = ECY + Math.sin(a) * 60;
                const x2 = ECX + Math.cos(a) * 330, y2 = ECY + Math.sin(a) * 250;
                const lx = ECX + Math.cos(a) * 252, ly = ECY + Math.sin(a) * 196;
                return (
                  <g key={f.k}>
                    <line className="wflow" x1={x1} y1={y1} x2={x2} y2={y2} stroke="#e7cf8f" strokeWidth={1.5 + f.v * 4} strokeOpacity={0.35 + f.v * 0.45} markerEnd="url(#ah)" />
                    <text x={lx} y={ly} fill="#f1d98f" fontSize="9.5" textAnchor="middle" style={{ textShadow: "0 1px 4px #000" }} fontFamily="'Cinzel',serif">→ {DEST[f.k].label}</text>
                  </g>
                );
              })}

              {showWealth && income.map((f) => {
                const a = f.ang * Math.PI / 180;
                const x1 = ECX + Math.cos(a) * 332, y1 = ECY + Math.sin(a) * 250;  // source edge
                const x2 = ECX + Math.cos(a) * 66, y2 = ECY + Math.sin(a) * 54;     // into the city
                const lx = ECX + Math.cos(a) * 250, ly = ECY + Math.sin(a) * 196;
                return (
                  <g key={f.key}>
                    <line className="wflowin" x1={x1} y1={y1} x2={x2} y2={y2} stroke="#f6d066" strokeWidth={1.6 + f.v * 4} strokeOpacity={0.4 + f.v * 0.42} markerEnd="url(#ahin)" />
                    <text x={lx} y={ly} fill="#f7d878" fontSize="9.5" textAnchor="middle" style={{ textShadow: "0 1px 4px #000" }} fontFamily="'Cinzel',serif">{f.label} →</text>
                  </g>
                );
              })}
              <rect x="0" y="0" width="760" height="620" fill="url(#vig)" pointerEvents="none" />
            </svg>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 12px", padding: "8px 6px 2px", fontSize: 11, color: PARCH_D }}>
              {showSocial ? (
                <>
                  <LG c={Q_COLORS.elite} sq>senators & elite</LG>
                  <LG c={Q_COLORS.plebs} sq>plebs (insulae)</LG>
                  <LG c={Q_COLORS.merchant} sq>merchants & equestrians</LG>
                  <LG c={Q_COLORS.docks} sq>dockers & warehouses</LG>
                  <LG c={Q_COLORS.foreign} sq>foreigners (Transtiberim)</LG>
                  <LG c={Q_COLORS.garrison} sq>garrison</LG>
                  {year >= 330 && <LG c={Q_COLORS.eccl} sq>church & clergy</LG>}
                  <LG c={FIELD} tick>vacant / fields</LG>
                </>
              ) : (
                <>
                  <LG c={TERRA} sq>inhabited blocks</LG>
                  <LG c={RUIN} sq fade>emptying</LG>
                  <LG c={FIELD} tick>fields / vineyard</LG>
                </>
              )}
              <LG c="#e7cf8f" dot>monument</LG>
              <LG c={RUIN} dot>ruined</LG>
              <LG c="#9b7fc0" dia>church</LG>
            </div>
            {showSocial && (
              <div style={{ padding: "4px 6px 2px", fontSize: 11.5, fontStyle: "italic", color: "#d8cbb0", opacity: 0.9, lineHeight: 1.35 }}>{socialNote(year)}</div>
            )}
          </div>

          {/* STATS */}
          <div key={"s" + i} className="fadein" style={{ display: "flex", flexDirection: "column", gap: 11 }}>
            <div style={{ border: `1px solid ${BLOOD}`, background: "rgba(70,28,28,.28)", padding: "9px 12px" }}>
              <div style={{ fontFamily: "'Cinzel',serif", fontSize: 11, letterSpacing: 2, color: "#d99", marginBottom: 3 }}>WHAT CHANGED</div>
              <div style={{ fontSize: 14.5, fontStyle: "italic", lineHeight: 1.4 }}>{s.changed}</div>
            </div>

            <div style={{ border: `1px solid ${GOLD}`, borderLeft: `4px solid ${GOLD}`, background: "rgba(50,38,22,.5)", padding: "9px 12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 6, marginBottom: 4 }}>
                <span style={{ fontFamily: "'Cinzel',serif", fontSize: 11, letterSpacing: 2, color: "#f1d98f" }}>ON THE STREETS</span>
                <span style={{ fontFamily: "'Cinzel',serif", fontSize: 10, letterSpacing: 1, color: "#241a10", background: GOLD, padding: "2px 8px" }}>{STREET[s.year].state}</span>
              </div>
              <div style={{ fontSize: 13.5, lineHeight: 1.46 }}>{STREET[s.year].txt}</div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 9 }}>
              <Stat label="POPULATION" big={fmt(s.pop)} sub={s.popLabel} />
              <div style={{ border: `1px solid ${GOLD_DIM}`, padding: "9px 12px", background: "rgba(40,30,20,.45)", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                <div style={{ fontFamily: "'Cinzel',serif", fontSize: 11, letterSpacing: 2, color: GOLD }}>WORLD IMPORTANCE</div>
                <div style={{ fontFamily: "'Cinzel',serif", fontSize: 15, color: "#f1e3c2", lineHeight: 1.25, marginTop: 4 }}>{s.rank}</div>
              </div>
            </div>

            <div style={{ border: `1px solid ${GOLD_DIM}`, padding: "9px 12px", background: "rgba(40,30,20,.45)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span style={{ fontFamily: "'Cinzel',serif", fontSize: 11, letterSpacing: 2, color: GOLD }}>EST. ECONOMIC OUTPUT</span>
                <span style={{ fontFamily: "'Cinzel',serif", fontSize: 17, color: "#e7cf8f" }}>{s.gdp}<span style={{ fontSize: 11, opacity: 0.7 }}> / 100</span></span>
              </div>
              <div style={{ height: 13, background: "#241a12", border: `1px solid ${GOLD_DIM}`, marginTop: 6 }}>
                <div style={{ width: `${s.gdp}%`, height: "100%", background: `linear-gradient(90deg,${BLOOD},${GOLD})`, transition: "width .4s ease" }} />
              </div>
            </div>

            <div style={{ border: `1px solid ${GOLD}`, padding: "9px 12px", background: "rgba(50,38,24,.5)" }}>
              <div style={{ fontFamily: "'Cinzel',serif", fontSize: 11, letterSpacing: 2, color: "#f1d98f", marginBottom: 6 }}>{rising ? "WHERE THE WEALTH CAME FROM" : "WHERE THE WEALTH WENT"}</div>
              <div style={{ fontSize: 13.5, lineHeight: 1.42, marginBottom: 8 }}>{s.wealth}</div>
              {["milan", "ravenna", "cpole", "country", "church"].map((k) => s.flows[k] > 0.02 && (
                <div key={k} style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 3 }}>
                  <span style={{ width: 116, fontSize: 11, color: PARCH_D, textAlign: "right", flexShrink: 0 }}>{DEST[k].label}</span>
                  <div style={{ flex: 1, height: 9, background: "#241a12", borderRadius: 1 }}>
                    <div style={{ width: `${s.flows[k] * 100}%`, height: "100%", background: DEST[k].color, transition: "width .4s ease", borderRadius: 1 }} />
                  </div>
                </div>
              ))}
              {!rising && <div style={{ fontSize: 10.5, opacity: 0.55, fontStyle: "italic", marginTop: 5 }}>Milan/Ravenna = court · Constantinople = grain & prestige · Countryside = villas · Church = land & alms</div>}
            </div>

            <div style={{ border: `1px solid ${GOLD_DIM}`, padding: "9px 12px", background: "rgba(40,30,20,.45)" }}>
              <div style={{ fontFamily: "'Cinzel',serif", fontSize: 11, letterSpacing: 2, color: GOLD, marginBottom: 7 }}>MUNICIPAL GOVERNMENT</div>
              <div style={{ display: "flex", gap: 4, marginBottom: 7 }}>
                {INST_KEYS.map((k) => {
                  const st = s.inst[k];
                  return (
                    <div key={k} title={`${INST_LABEL[k]}: ${INST_TEXT[st]}`} style={{ flex: 1, textAlign: "center" }}>
                      <div style={{ height: 7, background: INST_COLOR[st], borderRadius: 1, marginBottom: 3, opacity: st === "gone" ? 0.5 : 1 }} />
                      <div style={{ fontSize: 8.5, color: st === "gone" ? "#7a5a5a" : PARCH_D, lineHeight: 1.1 }}>{INST_LABEL[k]}</div>
                      <div style={{ fontSize: 8, color: INST_COLOR[st], fontWeight: 700 }}>{INST_TEXT[st]}</div>
                    </div>
                  );
                })}
              </div>
              <div style={{ fontSize: 13, lineHeight: 1.4 }}>{s.govt}</div>
            </div>

            <div style={{ border: `1px solid #6f54a0`, borderLeft: "4px solid #9b7fc0", padding: "9px 12px", background: "rgba(48,38,66,.4)" }}>
              <div style={{ fontFamily: "'Cinzel',serif", fontSize: 11, letterSpacing: 2, color: "#c3a9e6", marginBottom: 3 }}>THE SENATE</div>
              <div style={{ fontSize: 13.5, lineHeight: 1.42 }}>{s.senate}</div>
            </div>

            <div style={{ border: `1px solid ${GOLD_DIM}`, padding: "9px 12px", background: "rgba(40,30,20,.45)" }}>
              <div style={{ fontFamily: "'Cinzel',serif", fontSize: 11, letterSpacing: 2, color: GOLD, marginBottom: 7 }}>APPROX. SOCIAL MIX</div>
              <div style={{ display: "flex", height: 20, border: "1px solid #1c140d", overflow: "hidden" }}>
                {stacked.map((seg) => seg.v > 0 && <div key={seg.k} title={`${CLASS_LABEL[seg.k]} · ${seg.v}%`} style={{ width: `${seg.v}%`, background: CLASS_COLORS[seg.k], transition: "width .4s ease" }} />)}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "3px 11px", marginTop: 7, fontSize: 11 }}>
                {CLASS_KEYS.map((k) => s.classes[k] > 0 && (
                  <span key={k} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <span style={{ width: 9, height: 9, background: CLASS_COLORS[k], display: "inline-block" }} />{CLASS_LABEL[k]} <b style={{ color: "#e7cf8f" }}>{s.classes[k]}%</b>
                  </span>
                ))}
              </div>
            </div>

            <div style={{ border: `1px solid ${GOLD_DIM}`, padding: "9px 12px", background: "rgba(40,30,20,.45)" }}>
              <div style={{ fontFamily: "'Cinzel',serif", fontSize: 11, letterSpacing: 2, color: GOLD, marginBottom: 4 }}>CRIME & SAFETY</div>
              <div style={{ fontSize: 13.5, lineHeight: 1.42 }}>{s.crime}</div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 9 }}>
              <ListBox title="KEY EVENTS" items={s.events} accent={BLOOD} />
              <ListBox title="CONSTRUCTION" items={s.builds} accent={GOLD_DIM} />
            </div>
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: 24, fontSize: 11.5, opacity: 0.45, fontStyle: "italic" }}>
          Population follows standard scholarship (Hopkins, Lo Cascio, Krautheimer); the block map is a stylised abstraction of the city's contracting abitato. GDP index, world rank, and wealth-flow intensities are illustrative reconstructions.
        </div>
      </div>
    </div>
  );
}

function LayerBtn({ on, set, children }) {
  return <button onClick={() => set((v) => !v)} style={{ cursor: "pointer", background: on ? GOLD : "transparent", color: on ? "#241a10" : PARCH_D, border: `1px solid ${on ? GOLD : GOLD_DIM}`, padding: "3px 8px", fontSize: 10.5, fontFamily: "'Cinzel',serif", letterSpacing: 0.5 }}>{children}</button>;
}
function LG({ c, children, sq, fade, tick, dot, dia }) {
  let mark;
  if (sq) mark = <span style={{ width: 11, height: 9, background: c, opacity: fade ? 0.5 : 1, display: "inline-block" }} />;
  else if (tick) mark = <span style={{ color: c, fontSize: 13, lineHeight: 1 }}>⋀</span>;
  else if (dia) mark = <span style={{ width: 9, height: 9, background: c, transform: "rotate(45deg)", display: "inline-block" }} />;
  else mark = <span style={{ width: 10, height: 10, borderRadius: "50%", background: c, border: `2px solid ${dot ? GOLD_DIM : c}`, display: "inline-block" }} />;
  return <span style={{ display: "flex", alignItems: "center", gap: 5 }}>{mark}{children}</span>;
}
function Stat({ label, big, sub }) {
  return (
    <div style={{ border: `1px solid ${GOLD_DIM}`, padding: "9px 12px", background: "rgba(40,30,20,.45)" }}>
      <div style={{ fontFamily: "'Cinzel',serif", fontSize: 11, letterSpacing: 2, color: GOLD }}>{label}</div>
      <div style={{ fontFamily: "'Cinzel',serif", fontSize: 26, fontWeight: 700, color: "#f1e3c2", lineHeight: 1.1, marginTop: 2 }}>{big}</div>
      <div style={{ fontSize: 12, opacity: 0.75, fontStyle: "italic" }}>{sub}</div>
    </div>
  );
}
function ListBox({ title, items, accent }) {
  return (
    <div style={{ border: `1px solid ${GOLD_DIM}`, borderTop: `3px solid ${accent}`, padding: "8px 11px", background: "rgba(40,30,20,.45)" }}>
      <div style={{ fontFamily: "'Cinzel',serif", fontSize: 11, letterSpacing: 2, color: "#e7cf8f", marginBottom: 6 }}>{title}</div>
      <ul style={{ margin: 0, paddingLeft: 15, fontSize: 12.5, lineHeight: 1.38 }}>
        {items.map((it, k) => <li key={k} style={{ marginBottom: 4 }}>{it}</li>)}
      </ul>
    </div>
  );
}
