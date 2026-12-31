import { CLUBS } from "../data/db";
import { GLOBAL_CLUB_PROFILES_DATABASE } from "../data/globalClubContacts";
import {
  GLOBAL_2026_EXTENDED_ROSTER,
  inferPlayerLeagueTier,
  inferPlayerRegion,
} from "../data/global2026Database";
import { GLOBAL_2026_MEGA_EXPANSION } from "../data/global2026MegaExpansion";
import { SEPTEMBER_2026_ROSTER, type September2026PlayerEntry } from "../data/september2026Roster";
import { getBalancedWorldClubsForYear } from "../utils/historicalCompetitions";
import { calculateEraCalibratedMarketValue } from "../utils/ovrSystem";
import { getAllPyramidClubSeeds } from "./LeagueScheduleEngine";
import type {
  PlayerDiscoveryArchetype,
  ScoutPlayerPoolMode,
  ScoutRegionFocus,
  ScoutWorldPlayer,
  TruePlayerAttributes,
} from "../types/scoutCareer";

// ============================================================================
// DETERMINISTIC PRNG & HASH HELPERS
// ============================================================================

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

class SeededRng {
  private state: number;
  constructor(seed: number) {
    this.state = seed >>> 0 || 123456789;
  }
  next(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }
  pick<T>(arr: readonly T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }
}

// ============================================================================
// CULTURALLY AUTHENTIC NON-CELEBRITY NAME BANKS (28 NATIONS)
// ============================================================================

const FIRST_NAMES: Record<string, string[]> = {
  England: ["Callum", "Harrison", "Toby", "Finley", "Reuben", "Isaac", "Owen", "Alfie", "Ethan", "Kieran", "Sam", "Jacob", "George", "Elliot", "Harvey", "Liam", "Max", "Noah", "Dylan", "Connor"],
  Scotland: ["Fraser", "Callum", "Lewis", "Rory", "Ewan", "Kieran", "Blair", "Aidan", "Gregor", "Ross", "Gavin", "Stuart"],
  Spain: ["Adrián", "Javier", "Hugo", "Álvaro", "Diego", "Rubén", "Iván", "Óscar", "Marcos", "Unai", "Gonzalo", "Aitor", "Iker", "Brais", "Yeray", "Mikel", "Arnau", "Pau", "Gorka"],
  France: ["Bastien", "Clément", "Nolan", "Baptiste", "Théo", "Romain", "Corentin", "Julien", "Valentin", "Adrien", "Quentin", "Axel", "Yanis", "Mathis", "Enzo", "Sacha", "Kylianne", "Naël", "Rayan"],
  Germany: ["Niklas", "Tim", "Tobias", "Jannik", "Moritz", "Lukas", "Fabian", "Philipp", "Hannes", "Robin", "Lennart", "Simon", "Bastian", "Paul", "Jonas", "Felix", "Finn", "Noah"],
  Italy: ["Edoardo", "Tommaso", "Filippo", "Simone", "Gabriele", "Pietro", "Leonardo", "Emanuele", "Marco", "Luca", "Samuele", "Cristian", "Matteo", "Jacopo", "Lorenzo", "Andrea", "Davide"],
  Portugal: ["Duarte", "Afonso", "Tomás", "Simão", "Guilherme", "Martim", "Henrique", "Miguel", "Vasco", "Lourenço", "Filipe", "André", "Tiago", "Diogo", "Rodrigo", "Gonçalo"],
  Netherlands: ["Sem", "Daan", "Bram", "Luuk", "Thijs", "Stijn", "Jesse", "Milan", "Ruben", "Joris", "Wouter", "Niels", "Koen", "Timo", "Sven", "Mees"],
  Belgium: ["Arthur", "Noah", "Lucas", "Jules", "Louis", "Victor", "Liam", "Seppe", "Thibault", "Arne", "Kobe", "Wout", "Senne", "Dries"],
  Sweden: ["Emil", "Oskar", "Filip", "Viktor", "Gustav", "Axel", "Anton", "Erik", "Hugo", "Albin", "Linus", "Melker", "Nils"],
  Denmark: ["Mikkel", "Kasper", "Mads", "Frederik", "Oliver", "Rasmus", "Magnus", "Jonas", "Tobias", "Lasse", "Anders", "Victor"],
  Norway: ["Håkon", "Sindre", "Henrik", "Kasper", "Marius", "Eirik", "Tobias", "Jonas", "Vetle", "Sander", "Kristoffer", "Oskar"],
  Croatia: ["Luka", "Ivan", "Marko", "Filip", "Mateo", "Josip", "Ante", "Marin", "Lovro", "Bruno", "Petar", "Niko", "Domagoj"],
  Serbia: ["Nikola", "Stefan", "Marko", "Aleksandar", "Luka", "Filip", "Miloš", "Nemanja", "Dušan", "Uroš", "Strahinja", "Vasilije"],
  Poland: ["Kacper", "Jakub", "Szymon", "Filip", "Mikołaj", "Mateusz", "Bartosz", "Dawid", "Michał", "Tomasz", "Oskar", "Maciej"],
  Ukraine: ["Artem", "Bohdan", "Danylo", "Illya", "Maksym", "Mykola", "Nazar", "Oleksandr", "Roman", "Taras", "Vladyslav", "Yaroslav"],
  "Czech Republic": ["Jakub", "Jan", "Tomáš", "Matěj", "Adam", "Ondřej", "Filip", "Vojtěch", "Lukáš", "David", "Daniel", "Petr"],
  Turkey: ["Kerem", "Emre", "Yusuf", "Mert", "Kaan", "Enes", "Barış", "Yunus", "Umut", "Oğuz", "Berkan", "Arda", "Semih"],
  Brazil: ["Cauã", "Henrique", "Murilo", "Gustavo", "Danilo", "Luan", "Pedro", "Rafael", "Thiago", "Guilherme", "Yago", "Ruan", "Erick", "Breno", "Caio", "Matheus", "Vitor", "João", "Kauan"],
  Argentina: ["Tomás", "Bautista", "Ignacio", "Agustín", "Luciano", "Ramiro", "Mateo", "Ezequiel", "Santiago", "Gonzalo", "Joaquín", "Lisandro", "Valentín", "Facundo", "Nahuel", "Thiago"],
  Colombia: ["Juan", "Camilo", "Andrés", "Sebastián", "Mateo", "Nicolás", "Kevin", "Jhon", "Brayan", "Yaser", "Daniel", "Cristian", "Luis"],
  Uruguay: ["Facundo", "Santiago", "Matías", "Agustín", "Rodrigo", "Ignacio", "Luciano", "Nicolás", "Joaquín", "Emiliano", "Bruno", "Franco"],
  USA: ["Caleb", "Landon", "Cole", "Mason", "Owen", "Wyatt", "Nolan", "Gavin", "Miles", "Aidan", "Chase", "Tanner", "Carter", "Jackson"],
  Mexico: ["Diego", "Santiago", "Mateo", "Sebastián", "Emiliano", "Alejandro", "Rodrigo", "Jesús", "Omar", "César", "Luis", "Kevin"],
  Nigeria: ["Chukwudi", "Ibrahim", "Emmanuel", "Oluwaseun", "Tunde", "Kelechi", "Uche", "Sadiq", "Chinedu", "Daniel", "Femi", "Victor", "Samuel", "Chidera"],
  Morocco: ["Youssef", "Amine", "Ayoub", "Hamza", "Mehdi", "Oussama", "Soufiane", "Walid", "Zakaria", "Ilias", "Bilal", "Anas", "Reda"],
  Senegal: ["Moussa", "Ibrahima", "Mamadou", "Cheikh", "Ousmane", "Pape", "Lamine", "Abdoulaye", "Saliou", "Ismaïla", "Modou", "Bamba"],
  Ghana: ["Kwame", "Kofi", "Samuel", "Emmanuel", "Abdul", "Mohammed", "Isaac", "Daniel", "Gideon", "Joseph", "Francis", "Bright"],
  Egypt: ["Omar", "Mostafa", "Ahmed", "Karim", "Tarek", "Youssef", "Mahmoud", "Ziad", "Marwan", "Hassan", "Khaled", "Sherif"],
  Japan: ["Haruto", "Ren", "Yuto", "Sota", "Kaito", "Riku", "Taiki", "Shun", "Kenta", "Yuki", "Sora", "Hayato", "Daiki", "Ryota", "Kota"],
  "South Korea": ["Min-jun", "Seo-jun", "Do-yun", "Ji-ho", "Hyun-woo", "Jae-min", "Tae-hyun", "Seung-ho", "Jun-seo", "Young-jae", "Dong-hyun", "Hoon"],
  "Saudi Arabia": ["Faisal", "Salman", "Khalid", "Abdullah", "Turki", "Nawaf", "Saud", "Abdulrahman", "Sultan", "Tariq", "Bader", "Fahad"],
  Australia: ["Lachlan", "Liam", "Noah", "Jack", "Oliver", "Ethan", "Cooper", "Callum", "Riley", "Aiden", "Mitchell", "Connor"],
};

const LAST_NAMES: Record<string, string[]> = {
  England: ["Whitaker", "Chambers", "Bennett", "Fletcher", "Thornton", "Hawkins", "Barker", "Pritchard", "Holloway", "Lowe", "Dawson", "Marsh", "Hargreaves", "Nolan", "Bramwell", "Caldwell", "Sutton", "Garrett", "Vaughan", "Aldridge"],
  Scotland: ["MacLeod", "Campbell", "Stewart", "Robertson", "Thomson", "Fraser", "Sinclair", "Murray", "Reid", "Boyd", "McAllister", "Kerr"],
  Spain: ["Navarro", "Serrano", "Molina", "Castillo", "Ortega", "Delgado", "Morales", "Cabrera", "Vargas", "Herrera", "Mendoza", "Cano", "Ibarra", "Peña", "Ramos", "Sánchez", "Domínguez", "Vázquez", "Cortés"],
  France: ["Delacroix", "Chevalier", "Laurent", "Mercier", "Marchand", "Lefèvre", "Gauthier", "Perrin", "Rousseau", "Morel", "Fournier", "Girard", "Dupont", "Vidal", "Rivière", "Lemoine", "Bouchard", "Caron"],
  Germany: ["Bauer", "Richter", "Hoffmann", "Schäfer", "Krüger", "Vogel", "Hartmann", "Lange", "Krause", "Keller", "Berger", "Seidel", "Baumann", "Lorenz", "Albrecht", "Schubert", "Franke", "Pfeiffer"],
  Italy: ["Conti", "Moretti", "Barbieri", "Fontana", "Santoro", "Mariani", "Rinaldi", "Lombardi", "Ferraro", "De Luca", "Galli", "Marchetti", "Riva", "Ferri", "Pellegrini", "Bellini", "Cattaneo", "Grassi"],
  Portugal: ["Ferreira", "Pereira", "Rodrigues", "Martins", "Carvalho", "Teixeira", "Mendes", "Nogueira", "Azevedo", "Coelho", "Pinheiro", "Antunes", "Ribeiro", "Sousa", "Lopes", "Correia", "Monteiro"],
  Netherlands: ["de Vries", "Bakker", "Visser", "Meijer", "Bos", "Mulder", "Brouwer", "Hendriks", "Kramer", "Vermeer", "Smit", "Dekker", "van Dijk", "Kuipers", "Scholten", "Willems"],
  Belgium: ["Peeters", "Janssens", "Maes", "Jacobs", "Mertens", "Willems", "Claes", "Goossens", "Wouters", "De Smet", "Vermeulen", "Pauwels", "Bogaert", "Lambrechts"],
  Sweden: ["Lindqvist", "Bergström", "Holm", "Nyström", "Sjöberg", "Engström", "Ekström", "Lundgren", "Sandberg", "Forsberg", "Wallin", "Björk", "Dahlberg"],
  Denmark: ["Nielsen", "Jensen", "Hansen", "Pedersen", "Andersen", "Christensen", "Larsen", "Sørensen", "Rasmussen", "Jørgensen", "Madsen", "Kristensen", "Vestergaard"],
  Norway: ["Solberg", "Nygård", "Halvorsen", "Bakke", "Lunde", "Knutsen", "Hagen", "Dahl", "Strøm", "Vik", "Eide", "Moen", "Aas", "Bjerke"],
  Croatia: ["Kovačević", "Babić", "Marić", "Jurić", "Novak", "Kovačić", "Knežević", "Vuković", "Marković", "Petrović", "Tomić", "Božić", "Šimić"],
  Serbia: ["Jovanović", "Petrović", "Nikolić", "Marković", "Đorđević", "Stojanović", "Ilić", "Stanković", "Pavlović", "Milošević", "Kostić", "Todorović"],
  Poland: ["Nowak", "Kowalski", "Wiśniewski", "Wójcik", "Kowalczyk", "Kamiński", "Zieliński", "Szymański", "Woźniak", "Dąbrowski", "Kozłowski", "Mazur"],
  Ukraine: ["Shevchenko", "Bondarenko", "Kovalenko", "Boyko", "Tkachenko", "Kravchenko", "Oliynyk", "Savchenko", "Rudenko", "Moroz", "Marchenko", "Melnyk"],
  "Czech Republic": ["Novák", "Svoboda", "Novotný", "Dvořák", "Černý", "Procházka", "Kučera", "Veselý", "Horák", "Němec", "Pokorný", "Král"],
  Turkey: ["Yılmaz", "Kaya", "Demir", "Şahin", "Çelik", "Yıldız", "Yıldırım", "Öztürk", "Aydın", "Özdemir", "Arslan", "Doğan", "Kılıç"],
  Brazil: ["Almeida", "Ferreira", "Carvalho", "Teixeira", "Mendes", "Cardoso", "Barbosa", "Nogueira", "Batista", "Correia", "Monteiro", "Farias", "Ribeiro", "Oliveira", "Pereira", "Nascimento", "Cavalcanti", "Duarte"],
  Argentina: ["Benítez", "Domínguez", "Herrera", "Giménez", "Peralta", "Sosa", "Quiroga", "Ledesma", "Vega", "Bustos", "Mansilla", "Ceballos", "Acosta", "Medina", "Ferreyra", "Paz", "Villalba"],
  Colombia: ["Rodríguez", "Gómez", "López", "Martínez", "González", "García", "Sánchez", "Ramírez", "Torres", "Rojas", "Vargas", "Moreno", "Castaño"],
  Uruguay: ["Rodríguez", "González", "Martínez", "Fernández", "Pérez", "García", "Silva", "López", "Pereira", "Sosa", "Cabrera", "Núñez", "Bentancur"],
  USA: ["Reynolds", "Cooper", "Sullivan", "Bennett", "Parker", "Brooks", "Harrison", "Foster", "Hayes", "Keller", "Walsh", "Bauer", "Coleman", "Bryant"],
  Mexico: ["Hernández", "García", "Martínez", "López", "González", "Pérez", "Rodríguez", "Sánchez", "Ramírez", "Cruz", "Flores", "Gómez", "Morales"],
  Nigeria: ["Okafor", "Adeyemi", "Adebayo", "Nwosu", "Eze", "Balogun", "Olawale", "Bello", "Okonkwo", "Akinola", "Musa", "Danladi", "Chukwu", "Onyeka"],
  Morocco: ["El Amrani", "Bennani", "Tazi", "Berrada", "Chraibi", "Idrissi", "Alaoui", "Fassi", "Mansouri", "Bouazza", "El Idrissi", "Ziani", "Khattabi"],
  Senegal: ["Diallo", "Ndiaye", "Diop", "Fall", "Sow", "Ba", "Gueye", "Cissé", "Sy", "Thiam", "Faye", "Sarr", "Ndoye"],
  Ghana: ["Mensah", "Osei", "Owusu", "Boateng", "Appiah", "Asamoah", "Agyemang", "Antwi", "Yeboah", "Baffour", "Opoku", "Tetteh"],
  Egypt: ["El-Sayed", "Hassan", "Ibrahim", "Mohamed", "Mansour", "Soliman", "Fathy", "Gamal", "Tawfik", "Abdelrahman", "Nabil", "Shaker"],
  Japan: ["Sato", "Takahashi", "Watanabe", "Nakamura", "Kobayashi", "Kato", "Yoshida", "Yamamoto", "Sasaki", "Shimizu", "Mori", "Fujita", "Aoki", "Ogawa"],
  "South Korea": ["Kim", "Lee", "Park", "Choi", "Jung", "Kang", "Cho", "Yoon", "Jang", "Lim", "Han", "Oh", "Seo"],
  "Saudi Arabia": ["Al-Dosari", "Al-Ghamdi", "Al-Harbi", "Al-Qahtani", "Al-Shahrani", "Al-Otaibi", "Al-Zahrani", "Al-Shehri", "Al-Mutairi", "Al-Malki"],
  Australia: ["Smith", "Jones", "Williams", "Brown", "Wilson", "Taylor", "Anderson", "Thomas", "White", "Martin", "Thompson", "Clarke"],
};

const REGION_NATIONS: Record<ScoutRegionFocus, string[]> = {
  EUROPE: ["England", "Spain", "France", "Germany", "Italy", "Portugal", "Netherlands", "Belgium", "Sweden", "Denmark", "Norway", "Scotland"],
  SOUTH_AMERICA: ["Brazil", "Argentina", "Colombia", "Uruguay"],
  EASTERN_EUROPE: ["Croatia", "Serbia", "Poland", "Ukraine", "Czech Republic", "Turkey"],
  NORTH_AMERICA: ["USA", "Mexico"],
  AFRICA: ["Nigeria", "Morocco", "Senegal", "Ghana", "Egypt"],
  ASIA: ["Japan", "South Korea", "Saudi Arabia", "Australia"],
};

const LEAGUE_PRIMARY_NATION: Array<[RegExp, string]> = [
  [/premier league|championship|league one|league two|national league|isthmian|northern \/ southern|england/i, "England"],
  [/scottish/i, "Scotland"],
  [/la liga|segunda|primera federaci|tercera federaci/i, "Spain"],
  [/ligue 1|ligue 2|championnat national|national 2|national 3/i, "France"],
  [/bundesliga|3\. liga|regionalliga|oberliga/i, "Germany"],
  [/serie a|serie b|serie c|serie d|eccellenza/i, "Italy"],
  [/primeira|liga portugal|liga 3/i, "Portugal"],
  [/eredivisie|eerste divisie|tweede divisie/i, "Netherlands"],
  [/belgian|challenger pro|pro league/i, "Belgium"],
  [/swedish|allsvenskan/i, "Sweden"],
  [/danish|superliga/i, "Denmark"],
  [/norwegian|eliteserien/i, "Norway"],
  [/croatian|hnl|prva nl/i, "Croatia"],
  [/serbian/i, "Serbia"],
  [/polish|ekstraklasa|i liga/i, "Poland"],
  [/ukrain/i, "Ukraine"],
  [/czech/i, "Czech Republic"],
  [/süper lig|super lig|turkish|tff 1\.|tff 2\./i, "Turkey"],
  [/brasileir|série b|série c|série d|brasil/i, "Brazil"],
  [/argentin|primera div|primera nacional|primera b/i, "Argentina"],
  [/colombia/i, "Colombia"],
  [/uruguay/i, "Uruguay"],
  [/mls|major league|usl/i, "USA"],
  [/liga mx|expansión mx|mexico/i, "Mexico"],
  [/egypt/i, "Egypt"],
  [/morocco|botola/i, "Morocco"],
  [/nigeria/i, "Nigeria"],
  [/senegal/i, "Senegal"],
  [/ghana/i, "Ghana"],
  [/j1|j2|j3|j-league|japan/i, "Japan"],
  [/k league|korea/i, "South Korea"],
  [/saudi/i, "Saudi Arabia"],
  [/a-league|australia/i, "Australia"],
];

// Additional realistic developmental / lower-division clubs so Beginner & Junior scouts have rich authentic scouting circuits
interface ClubSeedEntry {
  clubName: string;
  league: string;
  region: ScoutRegionFocus;
  tier: number;
  reputation: number;
  country: string;
}

const SUPPLEMENTAL_DEVELOPMENT_CLUBS: ClubSeedEntry[] = [
  // English Championship, League One, League Two & National League (Semi-Pro/4th-5th tier)
  { clubName: "Coventry City", league: "Championship", region: "EUROPE", tier: 3, reputation: 68, country: "England" },
  { clubName: "Middlesbrough", league: "Championship", region: "EUROPE", tier: 3, reputation: 69, country: "England" },
  { clubName: "Norwich City", league: "Championship", region: "EUROPE", tier: 3, reputation: 70, country: "England" },
  { clubName: "Bristol City", league: "Championship", region: "EUROPE", tier: 3, reputation: 66, country: "England" },
  { clubName: "Plymouth Argyle", league: "League One", region: "EUROPE", tier: 4, reputation: 60, country: "England" },
  { clubName: "Barnsley", league: "League One", region: "EUROPE", tier: 4, reputation: 59, country: "England" },
  { clubName: "Peterborough United", league: "League One", region: "EUROPE", tier: 4, reputation: 60, country: "England" },
  { clubName: "Exeter City", league: "League One", region: "EUROPE", tier: 4, reputation: 57, country: "England" },
  { clubName: "Notts County", league: "League Two", region: "EUROPE", tier: 4, reputation: 55, country: "England" },
  { clubName: "Wimbledon", league: "League Two", region: "EUROPE", tier: 4, reputation: 54, country: "England" },
  { clubName: "Chesterfield", league: "League Two", region: "EUROPE", tier: 4, reputation: 54, country: "England" },
  { clubName: "Bromley", league: "League Two", region: "EUROPE", tier: 4, reputation: 52, country: "England" },
  { clubName: "Oldham Athletic", league: "National League", region: "EUROPE", tier: 5, reputation: 50, country: "England" },
  { clubName: "Barnet", league: "National League", region: "EUROPE", tier: 5, reputation: 49, country: "England" },
  { clubName: "Forest Green Rovers", league: "National League", region: "EUROPE", tier: 5, reputation: 50, country: "England" },
  { clubName: "York City", league: "National League", region: "EUROPE", tier: 5, reputation: 48, country: "England" },
  // Spanish Segunda División & Primera Federación (3rd tier + Reserve/B teams)
  { clubName: "Real Zaragoza", league: "Segunda División", region: "EUROPE", tier: 3, reputation: 67, country: "Spain" },
  { clubName: "Sporting Gijón", league: "Segunda División", region: "EUROPE", tier: 3, reputation: 66, country: "Spain" },
  { clubName: "Racing Santander", league: "Segunda División", region: "EUROPE", tier: 3, reputation: 65, country: "Spain" },
  { clubName: "Eibar", league: "Segunda División", region: "EUROPE", tier: 3, reputation: 65, country: "Spain" },
  { clubName: "Barcelona Atlètic", league: "Primera Federación", region: "EUROPE", tier: 4, reputation: 61, country: "Spain" },
  { clubName: "Real Madrid Castilla", league: "Primera Federación", region: "EUROPE", tier: 4, reputation: 61, country: "Spain" },
  { clubName: "Real Murcia", league: "Primera Federación", region: "EUROPE", tier: 4, reputation: 57, country: "Spain" },
  { clubName: "Hércules CF", league: "Primera Federación", region: "EUROPE", tier: 4, reputation: 56, country: "Spain" },
  // German 2. Bundesliga & 3. Liga (including Reserve/II teams)
  { clubName: "Hamburger SV", league: "2. Bundesliga", region: "EUROPE", tier: 3, reputation: 71, country: "Germany" },
  { clubName: "Schalke 04", league: "2. Bundesliga", region: "EUROPE", tier: 3, reputation: 70, country: "Germany" },
  { clubName: "Hannover 96", league: "2. Bundesliga", region: "EUROPE", tier: 3, reputation: 66, country: "Germany" },
  { clubName: "Karlsruher SC", league: "2. Bundesliga", region: "EUROPE", tier: 4, reputation: 63, country: "Germany" },
  { clubName: "Dynamo Dresden", league: "3. Liga", region: "EUROPE", tier: 4, reputation: 60, country: "Germany" },
  { clubName: "1860 Munich", league: "3. Liga", region: "EUROPE", tier: 4, reputation: 59, country: "Germany" },
  { clubName: "Borussia Dortmund II", league: "3. Liga", region: "EUROPE", tier: 4, reputation: 58, country: "Germany" },
  { clubName: "VfB Stuttgart II", league: "3. Liga", region: "EUROPE", tier: 4, reputation: 57, country: "Germany" },
  // Italian Serie B & Serie C (including Next Gen B-team)
  { clubName: "Palermo", league: "Serie B", region: "EUROPE", tier: 3, reputation: 67, country: "Italy" },
  { clubName: "Sampdoria", league: "Serie B", region: "EUROPE", tier: 3, reputation: 68, country: "Italy" },
  { clubName: "Brescia", league: "Serie B", region: "EUROPE", tier: 4, reputation: 63, country: "Italy" },
  { clubName: "Modena", league: "Serie B", region: "EUROPE", tier: 4, reputation: 61, country: "Italy" },
  { clubName: "Juventus Next Gen", league: "Serie C", region: "EUROPE", tier: 4, reputation: 59, country: "Italy" },
  { clubName: "Catania", league: "Serie C", region: "EUROPE", tier: 4, reputation: 58, country: "Italy" },
  { clubName: "Vicenza", league: "Serie C", region: "EUROPE", tier: 4, reputation: 58, country: "Italy" },
  { clubName: "Padova", league: "Serie C", region: "EUROPE", tier: 4, reputation: 57, country: "Italy" },
  // French Ligue 2 & Championnat National (3rd tier)
  { clubName: "SM Caen", league: "Ligue 2", region: "EUROPE", tier: 4, reputation: 62, country: "France" },
  { clubName: "Paris FC", league: "Ligue 2", region: "EUROPE", tier: 3, reputation: 66, country: "France" },
  { clubName: "FC Metz", league: "Ligue 2", region: "EUROPE", tier: 3, reputation: 67, country: "France" },
  { clubName: "Guingamp", league: "Ligue 2", region: "EUROPE", tier: 4, reputation: 61, country: "France" },
  { clubName: "FC Sochaux", league: "Championnat National", region: "EUROPE", tier: 4, reputation: 57, country: "France" },
  { clubName: "US Orléans", league: "Championnat National", region: "EUROPE", tier: 4, reputation: 55, country: "France" },
  { clubName: "AS Nancy", league: "Championnat National", region: "EUROPE", tier: 4, reputation: 57, country: "France" },
  { clubName: "Le Mans FC", league: "Championnat National", region: "EUROPE", tier: 4, reputation: 56, country: "France" },
  // Dutch Eerste Divisie & Portuguese Liga Portugal 2 (Reserve/Jong & B teams!)
  { clubName: "Jong Ajax", league: "Eerste Divisie", region: "EUROPE", tier: 4, reputation: 62, country: "Netherlands" },
  { clubName: "Jong PSV", league: "Eerste Divisie", region: "EUROPE", tier: 4, reputation: 60, country: "Netherlands" },
  { clubName: "De Graafschap", league: "Eerste Divisie", region: "EUROPE", tier: 4, reputation: 59, country: "Netherlands" },
  { clubName: "FC Volendam", league: "Eerste Divisie", region: "EUROPE", tier: 4, reputation: 60, country: "Netherlands" },
  { clubName: "Benfica B", league: "Liga Portugal 2", region: "EUROPE", tier: 4, reputation: 62, country: "Portugal" },
  { clubName: "Porto B", league: "Liga Portugal 2", region: "EUROPE", tier: 4, reputation: 61, country: "Portugal" },
  { clubName: "Paços de Ferreira", league: "Liga Portugal 2", region: "EUROPE", tier: 4, reputation: 60, country: "Portugal" },
  { clubName: "Académico de Viseu", league: "Liga Portugal 2", region: "EUROPE", tier: 4, reputation: 58, country: "Portugal" },
  // Scandinavian & Belgian talent factories
  { clubName: "FC Nordsjælland", league: "Danish Superliga", region: "EUROPE", tier: 3, reputation: 68, country: "Denmark" },
  { clubName: "FC Midtjylland", league: "Danish Superliga", region: "EUROPE", tier: 3, reputation: 70, country: "Denmark" },
  { clubName: "Bodø/Glimt", league: "Norwegian Eliteserien", region: "EUROPE", tier: 3, reputation: 70, country: "Norway" },
  { clubName: "Malmö FF", league: "Swedish Allsvenskan", region: "EUROPE", tier: 3, reputation: 69, country: "Sweden" },
  { clubName: "KRC Genk", league: "Belgian Pro League", region: "EUROPE", tier: 2, reputation: 73, country: "Belgium" },
  { clubName: "Club Brugge", league: "Belgian Pro League", region: "EUROPE", tier: 2, reputation: 76, country: "Belgium" },
  // Eastern Europe & Balkans
  { clubName: "Dinamo Zagreb", league: "Croatian HNL", region: "EASTERN_EUROPE", tier: 2, reputation: 75, country: "Croatia" },
  { clubName: "Hajduk Split", league: "Croatian HNL", region: "EASTERN_EUROPE", tier: 3, reputation: 69, country: "Croatia" },
  { clubName: "Red Star Belgrade", league: "Serbian SuperLiga", region: "EASTERN_EUROPE", tier: 2, reputation: 74, country: "Serbia" },
  { clubName: "Partizan Belgrade", league: "Serbian SuperLiga", region: "EASTERN_EUROPE", tier: 3, reputation: 69, country: "Serbia" },
  { clubName: "Lech Poznań", league: "Polish Ekstraklasa", region: "EASTERN_EUROPE", tier: 3, reputation: 68, country: "Poland" },
  { clubName: "Legia Warsaw", league: "Polish Ekstraklasa", region: "EASTERN_EUROPE", tier: 3, reputation: 70, country: "Poland" },
  { clubName: "Slavia Prague", league: "Czech First League", region: "EASTERN_EUROPE", tier: 2, reputation: 74, country: "Czech Republic" },
  { clubName: "Sparta Prague", league: "Czech First League", region: "EASTERN_EUROPE", tier: 2, reputation: 73, country: "Czech Republic" },
  // South America (Top & Lower Divisions)
  { clubName: "Santos FC", league: "Brasileirão", region: "SOUTH_AMERICA", tier: 2, reputation: 74, country: "Brazil" },
  { clubName: "Athletico Paranaense", league: "Brasileirão", region: "SOUTH_AMERICA", tier: 2, reputation: 73, country: "Brazil" },
  { clubName: "Coritiba", league: "Série B", region: "SOUTH_AMERICA", tier: 4, reputation: 62, country: "Brazil" },
  { clubName: "Goiás", league: "Série B", region: "SOUTH_AMERICA", tier: 4, reputation: 61, country: "Brazil" },
  { clubName: "Vélez Sarsfield", league: "Argentine Primera División", region: "SOUTH_AMERICA", tier: 3, reputation: 70, country: "Argentina" },
  { clubName: "Racing Club", league: "Argentine Primera División", region: "SOUTH_AMERICA", tier: 2, reputation: 74, country: "Argentina" },
  { clubName: "Atlético Nacional", league: "Colombian Categoría Primera A", region: "SOUTH_AMERICA", tier: 3, reputation: 70, country: "Colombia" },
  { clubName: "Peñarol", league: "Uruguayan Primera División", region: "SOUTH_AMERICA", tier: 3, reputation: 69, country: "Uruguay" },
  // Africa
  { clubName: "Al Ahly", league: "Egyptian Premier League", region: "AFRICA", tier: 2, reputation: 74, country: "Egypt" },
  { clubName: "Zamalek", league: "Egyptian Premier League", region: "AFRICA", tier: 3, reputation: 69, country: "Egypt" },
  { clubName: "Wydad Casablanca", league: "Moroccan Botola Pro", region: "AFRICA", tier: 3, reputation: 70, country: "Morocco" },
  { clubName: "Raja Casablanca", league: "Moroccan Botola Pro", region: "AFRICA", tier: 3, reputation: 69, country: "Morocco" },
  { clubName: "Génération Foot", league: "Senegal Premier Academy", region: "AFRICA", tier: 4, reputation: 62, country: "Senegal" },
  { clubName: "Right to Dream FC", league: "Ghana Premier League", region: "AFRICA", tier: 4, reputation: 61, country: "Ghana" },
  // Asia
  { clubName: "Kawasaki Frontale", league: "J1 League", region: "ASIA", tier: 3, reputation: 70, country: "Japan" },
  { clubName: "Yokohama F. Marinos", league: "J1 League", region: "ASIA", tier: 3, reputation: 70, country: "Japan" },
  { clubName: "Ulsan HD", league: "K League 1", region: "ASIA", tier: 3, reputation: 70, country: "South Korea" },
  { clubName: "Jeonbuk Hyundai", league: "K League 1", region: "ASIA", tier: 3, reputation: 69, country: "South Korea" },
  // North America
  { clubName: "Philadelphia Union", league: "MLS", region: "NORTH_AMERICA", tier: 3, reputation: 68, country: "USA" },
  { clubName: "FC Dallas", league: "MLS", region: "NORTH_AMERICA", tier: 3, reputation: 67, country: "USA" },
  { clubName: "Pachuca", league: "Liga MX", region: "NORTH_AMERICA", tier: 3, reputation: 71, country: "Mexico" },
  { clubName: "Chivas Guadalajara", league: "Liga MX", region: "NORTH_AMERICA", tier: 3, reputation: 70, country: "Mexico" },
];

export function isReserveOrBClub(clubName: string): boolean {
  return /\b(B|II|U19|U21|U23|Next Gen|Castilla|Atlètic|Atletic)\b|^Jong\s/i.test(clubName.trim());
}

export function inferDivisionLevel(league: string, clubName = ""): number {
  const l = (league || "").toLowerCase();
  if (/isthmian|northern \/ southern|step 3 non-league/.test(l)) {
    return 7;
  }
  if (/national league north\/south|national league north|national league south|regional semi-pro/.test(l)) {
    return 6;
  }
  if (/national league|non-league|tercera federaci|oberliga|eccellenza|national 3/.test(l)) {
    return 5;
  }
  if (
    /league two|regionalliga|segunda federaci|serie d|série d|national 2|premier academy|regional/.test(l)
  ) {
    return 4;
  }
  if (
    /league one|primera federaci|3\. liga|serie c|championnat national|liga 3|tweede divisie|scottish league one|série c|primera b|belgian first national|tff 2\. lig|usl league one|j3 league/.test(
      l,
    )
  ) {
    return 3;
  }
  if (
    /championship|segunda divisi|2\. bundesliga|serie b|série b|ligue 2|eerste divisie|liga portugal 2|primera nacional|usl championship|challenger pro|tff 1\. lig|tff first|expansión mx|j2 league|danish 1st division|polish i liga|prva nl|botola 2|second division a|first division/.test(
      l,
    )
  ) {
    return 2;
  }
  if (isReserveOrBClub(clubName)) return 4;
  return 1;
}

export function deriveDiscoveryArchetype(
  age: number,
  trueOvr: number,
  truePotential: number,
  divisionLevel: number,
  contractYearsLeft: number,
  clubName: string,
  league: string,
  role: "STARTER" | "YOUTH_STARTER" | "ACADEMY_GEM" | "ROTATION" = "STARTER",
): PlayerDiscoveryArchetype | undefined {
  if (isReserveOrBClub(clubName)) return "OVERLOOKED_RESERVE";
  if (divisionLevel >= 4 && age <= 24 && truePotential >= 76) return "AMATEUR_TO_PRO";
  if (divisionLevel >= 2 && truePotential >= 82 && age <= 22) return "UNDERRATED_GEM";
  if (divisionLevel >= 2 && age >= 23 && age <= 26 && trueOvr >= 68 && truePotential >= 75) {
    return "LATE_DEVELOPER";
  }
  if (divisionLevel >= 2 && age >= 27 && trueOvr >= (divisionLevel >= 3 ? 67 : 72)) {
    return "OUTPERFORMING_VETERAN";
  }
  if (contractYearsLeft <= 1 && trueOvr >= 67) return "EXPIRING_BARGAIN";
  if (role === "ACADEMY_GEM" || (age <= 19 && divisionLevel >= 2)) return "UNKNOWN_PROSPECT";
  if (divisionLevel >= 3 && /national|league one|league two|serie c|3\. liga|federaci/i.test(league)) {
    return "UNKNOWN_PROSPECT";
  }
  return undefined;
}

const PLAYING_STYLES_BY_POS: Record<string, string[]> = {
  GK: ["Sweeper-Keeper", "Reflex Shot-Stopper", "Ball-Playing Keeper", "Commanding Area Keeper"],
  CB: ["Ball-Playing Defender", "Aggressive Stopper", "Sweeper Centre-Back", "Aerial Colossus"],
  LB: ["Overlapping Wing-Back", "Inverted Full-Back", "Defensive Full-Back", "Two-Way Full-Back"],
  RB: ["Overlapping Wing-Back", "Inverted Full-Back", "Defensive Full-Back", "Two-Way Full-Back"],
  CDM: ["Deep-Lying Playmaker", "Ball-Winning Anchor", "Press-Resistant Pivot", "Destroyer Midfielder"],
  CM: ["Box-to-Box Engine", "Progressive Mezzala", "Tempo Controller", "Pressing Midfielder"],
  CAM: ["Shadow Striker", "Creative Playmaker", "Half-Space Maestro", "Free-Roam #10"],
  LW: ["Direct Inside Forward", "Touchline Speedster", "Inverted Playmaker", "Counter-Attack Winger"],
  RW: ["Direct Inside Forward", "Touchline Speedster", "Inverted Playmaker", "Counter-Attack Winger"],
  ST: ["Complete Forward", "Clinical Poacher", "Pressing Forward", "Mobile Target Man", "False Nine"],
};

const PERSONALITIES: ScoutWorldPlayer["personality"][] = [
  "Professional",
  "Ambitious",
  "Leader",
  "Maverick",
  "Loyalist",
  "Showboat",
  "Temperamental",
  "Enigma",
];

// 14-player core squad template per club (balanced XI + 3 youth/rotation subs)
const CLUB_SQUAD_TEMPLATE: Array<{ pos: string; role: "STARTER" | "YOUTH_STARTER" | "ACADEMY_GEM" | "ROTATION" }> = [
  { pos: "GK", role: "STARTER" },
  { pos: "CB", role: "STARTER" },
  { pos: "CB", role: "STARTER" },
  { pos: "LB", role: "STARTER" },
  { pos: "RB", role: "YOUTH_STARTER" },
  { pos: "CDM", role: "STARTER" },
  { pos: "CM", role: "STARTER" },
  { pos: "CM", role: "YOUTH_STARTER" },
  { pos: "CAM", role: "STARTER" },
  { pos: "LW", role: "YOUTH_STARTER" },
  { pos: "RW", role: "STARTER" },
  { pos: "ST", role: "STARTER" },
  { pos: "CB", role: "ACADEMY_GEM" },
  { pos: "ST", role: "ACADEMY_GEM" },
];

function inferLeagueRegion(league: string, nationality: string): ScoutRegionFocus {
  const l = (league || "").toLowerCase();
  if (/brasil|brasileir|série b|série c|série d|argentin|primera div|primera nacional|primera b|colombia|chile|uruguay|libertadores|ecuador|peru/.test(l)) {
    return "SOUTH_AMERICA";
  }
  if (/mls|major league|usl|liga mx|expansión mx|mexico|usa|canada|concacaf/.test(l)) {
    return "NORTH_AMERICA";
  }
  if (/saudi|j1|j2|j3|j-league|k league|qatar|uae|chinese|a-league|afc|asian/.test(l)) {
    return "ASIA";
  }
  if (/egypt|morocco|botola|south africa|caf|nigeria|ghana|senegal|algeria|tunisia/.test(l)) {
    return "AFRICA";
  }
  if (/ukraine|russia|serbia|croatia|hnl|prva nl|poland|ekstraklasa|i liga|czech|romania|greece|turkey|süper lig|super lig|tff 1|tff 2|hungary|bulgaria/.test(l)) {
    return "EASTERN_EUROPE";
  }
  if (/premier league|la liga|serie a|bundesliga|ligue 1|ligue 2|eredivisie|eerste divisie|tweede divisie|primeira|liga portugal|liga 3|championship|scottish|belgian|challenger pro|pro league|swiss|austrian|danish|superliga|swedish|allsvenskan|norwegian|eliteserien|segunda|tercera|serie b|serie c|serie d|eccellenza|2\. bundesliga|3\. liga|regionalliga|oberliga|league one|league two|national league|isthmian|primera federaci|championnat national|national 2|national 3/.test(l)) {
    return "EUROPE";
  }
  return inferPlayerRegion(nationality);
}

function inferPrimaryNation(league: string, region: ScoutRegionFocus, fallback?: string): string {
  for (const [rx, nat] of LEAGUE_PRIMARY_NATION) {
    if (rx.test(league)) return nat;
  }
  if (fallback && FIRST_NAMES[fallback]) return fallback;
  return REGION_NATIONS[region][0];
}

function normalizePosGroup(pos: string): "GK" | "DEF" | "MID" | "WING" | "FWD" {
  const p = pos.toUpperCase();
  if (p === "GK") return "GK";
  if (["CB", "LB", "RB", "LWB", "RWB", "DF", "SW"].includes(p)) return "DEF";
  if (["CDM", "CM", "CAM", "DM", "LM", "RM", "MF"].includes(p)) return "MID";
  if (["LW", "RW", "W"].includes(p)) return "WING";
  return "FWD";
}

function inferSecondaryPositions(pos: string): string[] {
  switch (pos.toUpperCase()) {
    case "ST":
      return ["CF", "LW"];
    case "CF":
      return ["ST", "CAM"];
    case "LW":
      return ["RW", "ST"];
    case "RW":
      return ["LW", "CAM"];
    case "CAM":
      return ["CM", "RW"];
    case "CM":
      return ["CDM", "CAM"];
    case "CDM":
      return ["CM", "CB"];
    case "LB":
      return ["LWB", "CB"];
    case "RB":
      return ["RWB", "CB"];
    case "CB":
      return ["CDM", "RB"];
    default:
      return [];
  }
}

export function buildAttributesForPlayer(
  ovr: number,
  pos: string,
  playingStyle: string,
  age: number,
  height: number,
  personality: string,
  seedKey: string,
): TruePlayerAttributes {
  const safeOvr = clamp(ovr, 48, 95);
  const p = pos.toUpperCase();
  const group = normalizePosGroup(p);
  const jitter = (key: string, spread = 6) => {
    const u = (hashSeed(`${seedKey}_${key}`) % 10000) / 10000;
    return Math.round((u - 0.5) * 2 * spread);
  };

  const isPaceStyle = /speed|winger|pace|inverted|counter|inside forward|overlapping/i.test(playingStyle);
  const isPlaymaker = /playmaker|maestro|deep|creative|ball-playing|tempo|false nine/i.test(playingStyle);
  const isDestroyer = /destroyer|stopper|anchor|ball-winning|box-to-box|pressing/i.test(playingStyle);
  const isTarget = /target|poacher|complete forward|colossus|aerial/i.test(playingStyle);

  const ageModPace = age >= 33 ? -7 : age >= 30 ? -3 : age <= 21 ? 4 : 0;
  const ageModMental = age >= 29 ? 5 : age <= 19 ? -5 : 0;

  const base = (offset: number, key: string) => clamp(safeOvr + offset + jitter(key, 6), 28, 98);

  if (group === "GK") {
    return {
      finishing: base(-36, "fin"),
      passing: base(isPlaymaker ? 3 : -7, "pas"),
      dribbling: base(-25, "dri"),
      firstTouch: base(-8, "ft"),
      tackling: base(-26, "tac"),
      crossing: base(-30, "cro"),
      vision: base(-4 + ageModMental, "vis"),
      composure: base(4 + ageModMental, "com"),
      positioning: base(6 + ageModMental, "pos"),
      workRate: base(-2, "wrk"),
      decisionMaking: base(5 + ageModMental, "dec"),
      leadership: base(4 + ageModMental, "ldr"),
      pace: base(-18, "pac"),
      acceleration: base(-14, "acc"),
      stamina: base(-7, "sta"),
      strength: base(2, "str"),
      agility: base(5, "agi"),
      aerial: base(6, "aer"),
    };
  }

  return {
    finishing: base(group === "FWD" ? 6 : group === "WING" ? 2 : group === "DEF" ? -22 : -7, "fin"),
    passing: base(group === "MID" ? 5 : isPlaymaker ? 7 : group === "FWD" ? -6 : -2, "pas"),
    dribbling: base(group === "WING" ? 6 : isPlaymaker ? 4 : group === "DEF" ? -12 : 1, "dri"),
    firstTouch: base(group === "MID" || group === "WING" ? 4 : group === "DEF" ? -5 : 2, "ft"),
    tackling: base(group === "DEF" ? 7 : isDestroyer ? 6 : group === "FWD" ? -28 : -9, "tac"),
    crossing: base(group === "WING" || p === "LB" || p === "RB" ? 6 : group === "FWD" ? -14 : -4, "cro"),
    vision: base((isPlaymaker ? 7 : group === "MID" ? 5 : -4) + ageModMental, "vis"),
    composure: base((group === "FWD" || group === "MID" ? 3 : 0) + ageModMental, "com"),
    positioning: base((group === "DEF" || group === "FWD" ? 4 : 1) + ageModMental, "pos"),
    workRate: base(isDestroyer ? 7 : 1, "wrk"),
    decisionMaking: base((isPlaymaker ? 5 : 1) + ageModMental, "dec"),
    leadership: base((personality === "Leader" ? 11 : -2) + ageModMental, "ldr"),
    pace: base((isPaceStyle || group === "WING" ? 7 : p === "CB" ? -6 : 1) + ageModPace, "pac"),
    acceleration: base((isPaceStyle || group === "WING" ? 7 : p === "CB" ? -7 : 1) + ageModPace, "acc"),
    stamina: base(group === "MID" || p === "LB" || p === "RB" ? 6 : 0, "sta"),
    strength: base(p === "CB" || isTarget ? 7 : group === "WING" ? -8 : 0, "str"),
    agility: base(group === "WING" || group === "MID" ? 5 : p === "CB" ? -9 : 0, "agi"),
    aerial: base(p === "CB" || isTarget ? 7 : height >= 186 ? 5 : -8, "aer"),
  };
}

function estimateMarketValue(ovr: number, potential: number, age: number, contractYearsLeft: number, tier: number): number {
  const effectiveRating = ovr * 0.65 + potential * 0.35;
  let baseVal = 0.4;
  if (effectiveRating >= 86) baseVal = 48 + (effectiveRating - 86) * 14;
  else if (effectiveRating >= 80) baseVal = 19 + (effectiveRating - 80) * 4.8;
  else if (effectiveRating >= 74) baseVal = 6.5 + (effectiveRating - 74) * 2.1;
  else if (effectiveRating >= 68) baseVal = 2.0 + (effectiveRating - 68) * 0.75;
  else if (effectiveRating >= 62) baseVal = 0.7 + (effectiveRating - 62) * 0.22;
  else baseVal = 0.3 + Math.max(0, effectiveRating - 55) * 0.06;

  const ageFactor = age <= 19 ? 1.22 : age <= 22 ? 1.15 : age <= 26 ? 1.0 : age <= 29 ? 0.85 : age <= 32 ? 0.55 : 0.32;
  const tierFactor = tier === 1 ? 1.25 : tier === 2 ? 1.0 : tier === 3 ? 0.78 : 0.58;
  const contractFactor = contractYearsLeft <= 1 ? 0.68 : contractYearsLeft === 2 ? 0.88 : 1.0;

  return Number(clamp(baseVal * ageFactor * tierFactor * contractFactor, 0.2, 165).toFixed(1));
}

function estimateWeeklyWage(ovr: number, tier: number): number {
  const tierMult = tier === 1 ? 1.45 : tier === 2 ? 0.9 : tier === 3 ? 0.48 : 0.24;
  const base = Math.max(1.5, Math.pow(Math.max(1, ovr - 52), 1.48) * 0.55);
  return Math.max(1, Math.round(base * tierMult));
}

function createGeneratedPlayer(
  rng: SeededRng,
  club: ClubSeedEntry,
  pos: string,
  role: "STARTER" | "YOUTH_STARTER" | "ACADEMY_GEM" | "ROTATION",
  currentYear: number,
  usedNames: Set<string>,
  intakeYear?: number,
): ScoutWorldPlayer {
  // Nationality: 64% domestic, 36% realistic regional/global feeder nation
  const primaryNat = inferPrimaryNation(club.league, club.region, club.country);
  let nationality = primaryNat;
  if (rng.next() > 0.64) {
    const pool = rng.next() < 0.65 ? REGION_NATIONS[club.region] : Object.keys(FIRST_NAMES);
    nationality = rng.pick(pool);
  }
  const fnPool = FIRST_NAMES[nationality] || FIRST_NAMES.England;
  const lnPool = LAST_NAMES[nationality] || LAST_NAMES.England;

  let fullName = "";
  for (let tries = 0; tries < 25; tries++) {
    const candidate = `${rng.pick(fnPool)} ${rng.pick(lnPool)}`;
    if (!usedNames.has(candidate.toLowerCase())) {
      fullName = candidate;
      usedNames.add(candidate.toLowerCase());
      break;
    }
  }
  if (!fullName) {
    fullName = `${rng.pick(fnPool)} ${rng.pick(lnPool)} ${rng.int(2, 9)}`;
    usedNames.add(fullName.toLowerCase());
  }

  // Age & OVR / Potential curves by club tier + squad role
  // Deliberately produces authentic lower-tier players AND thrilling hidden wonderkids!
  const tierBaseOvr =
    club.tier === 1
      ? clamp(club.reputation - 8, 74, 83)
      : club.tier === 2
        ? clamp(club.reputation - 6, 68, 76)
        : club.tier === 3
          ? clamp(club.reputation - 5, 62, 70)
          : clamp(club.reputation - 4, 56, 65);

  let age: number;
  let trueOvr: number;
  let truePotential: number;

  const isReserve = isReserveOrBClub(club.clubName);
  const divLevel = inferDivisionLevel(club.league, club.clubName);

  if (role === "ACADEMY_GEM" || (isReserve && role !== "STARTER")) {
    age = intakeYear ? rng.int(16, 18) : rng.int(16, 20);
    trueOvr = clamp(tierBaseOvr - rng.int(6, 13), 50, 74);
    const gemRoll = rng.next();
    if (gemRoll < 0.1) {
      // Generational hidden gem — lower-league & reserve players are NEVER artificially capped!
      truePotential = clamp(rng.int(86, 93), trueOvr + 10, 94);
    } else if (gemRoll < 0.34) {
      // High-upside top-5 league prospect
      truePotential = clamp(rng.int(80, 86), trueOvr + 7, 88);
    } else if (gemRoll < 0.7) {
      // Solid first-team / resale prospect
      truePotential = clamp(rng.int(73, 81), trueOvr + 5, 83);
    } else {
      // Squad / lower-division ceiling
      truePotential = clamp(trueOvr + rng.int(4, 9), 64, 76);
    }
  } else if (role === "YOUTH_STARTER") {
    age = isReserve ? rng.int(18, 21) : rng.int(19, 22);
    trueOvr = clamp(tierBaseOvr + rng.int(-4, 2), 54, 81);
    const upsideRoll = rng.next();
    if (upsideRoll < 0.14) {
      truePotential = clamp(Math.max(trueOvr + 8, rng.int(84, 91)), trueOvr + 5, 92);
    } else if (upsideRoll < 0.45) {
      truePotential = clamp(trueOvr + rng.int(5, 11), trueOvr + 4, 86);
    } else {
      truePotential = clamp(trueOvr + rng.int(2, 6), trueOvr + 2, 82);
    }
  } else {
    // Senior Starter (includes authentic late developers & outperforming lower-league veterans)
    const isLateBloom = divLevel >= 2 && rng.next() < 0.18;
    age = isReserve ? rng.int(19, 22) : isLateBloom ? rng.int(23, 26) : rng.int(22, 33);
    trueOvr = clamp(tierBaseOvr + (isLateBloom ? rng.int(2, 6) : rng.int(-3, 5)), 55, 86);
    truePotential = isLateBloom
      ? clamp(trueOvr + rng.int(4, 9), trueOvr + 3, 86)
      : age <= 24
        ? clamp(trueOvr + rng.int(2, 7), trueOvr, 89)
        : trueOvr;
  }

  const height =
    pos === "GK"
      ? rng.int(186, 198)
      : pos === "CB"
        ? rng.int(183, 196)
        : pos === "ST"
          ? rng.int(176, 193)
          : pos === "LW" || pos === "RW" || pos === "CAM"
            ? rng.int(168, 184)
            : rng.int(173, 187);

  const preferredFoot: ScoutWorldPlayer["preferredFoot"] =
    pos === "LB"
      ? rng.next() < 0.8
        ? "Left"
        : "Right"
      : pos === "RW"
        ? rng.next() < 0.48
          ? "Left"
          : "Right"
        : rng.next() < 0.16
          ? "Left"
          : rng.next() < 0.9
            ? "Right"
            : "Both";

  const playingStyle = rng.pick(PLAYING_STYLES_BY_POS[pos] || PLAYING_STYLES_BY_POS.CM);
  const personality = rng.pick(PERSONALITIES);
  const contractYearsLeft = role === "ACADEMY_GEM" ? rng.int(1, 3) : rng.int(1, 5);
  const eraCalibratedVal = calculateEraCalibratedMarketValue({
    ovr: trueOvr,
    potential: truePotential,
    age,
    year: currentYear,
    clubTier: club.tier,
    leagueName: club.league,
    position: pos,
  });
  const contractFactor = contractYearsLeft <= 1 ? 0.68 : contractYearsLeft === 2 ? 0.88 : 1.04;
  const marketValue = Number(
    clamp(
      (eraCalibratedVal > 0 ? eraCalibratedVal : estimateMarketValue(trueOvr, truePotential, age, contractYearsLeft, club.tier)) *
        contractFactor,
      0.2,
      190,
    ).toFixed(1),
  );
  const weeklyWage = estimateWeeklyWage(trueOvr, club.tier);
  const leagueTier = inferPlayerLeagueTier(club.league);

  const transferStatus: ScoutWorldPlayer["transferStatus"] =
    contractYearsLeft <= 1
      ? "EXPIRING"
      : truePotential - trueOvr >= 10 && age <= 20
        ? "IN_DEMAND"
        : rng.next() < 0.16
          ? "AVAILABLE"
          : age <= 20 && club.tier <= 2 && trueOvr < 73
            ? "LOAN_LISTED"
            : "UNTROUBLED";

  const id = `gen_${hashSeed(`${fullName}_${club.clubName}_${currentYear}_${age}`).toString(36)}_${rng.int(10, 99)}`;
  const trueAttributes = buildAttributesForPlayer(trueOvr, pos, playingStyle, age, height, personality, id);
  const characteristics = derivePlayerCharacteristics(pos, trueAttributes, playingStyle, personality, height);

  const hasInjuryHistory = rng.next() < 0.22;
  const injuryHistory = hasInjuryHistory
    ? [
        {
          date: { year: currentYear - 1, month: rng.int(1, 11), day: rng.int(2, 26) },
          type: rng.pick(["Hamstring Strain", "Ankle Sprain", "Groin Tightness", "Calf Knock"]),
          weeksOut: rng.int(2, 7),
          severity: (rng.next() < 0.72 ? "Minor" : "Moderate") as "Minor" | "Moderate",
        },
      ]
    : [];

  const baseForm = Number(clamp(6.4 + (trueOvr - 66) * 0.025 + (rng.next() - 0.5) * 0.8, 5.8, 7.8).toFixed(2));

  return {
    id,
    name: fullName,
    nationality,
    birthYear: currentYear - age,
    age,
    position: pos,
    secondaryPositions: inferSecondaryPositions(pos),
    club: club.clubName,
    league: club.league,
    region: club.region,
    leagueTier,
    height,
    preferredFoot,
    playingStyle,
    personality,
    recentHonors:
      role === "ACADEMY_GEM"
        ? `${club.clubName} Academy Graduate`
        : club.tier >= 3
          ? `${club.league} Regular`
          : `${club.league} First-Team Squad`,
    trueOvr,
    truePotential,
    trueAttributes,
    marketValue,
    weeklyWage,
    contractYearsLeft,
    transferStatus,
    injuryStatus: { injured: false, weeksRemaining: 0 },
    injuryHistory,
    seasonApps: 0,
    seasonGoals: 0,
    seasonAssists: 0,
    seasonCleanSheets: 0,
    seasonMinutes: 0,
    seasonXG: 0,
    seasonXA: 0,
    seasonShots: 0,
    seasonKeyPasses: 0,
    seasonTackles: 0,
    seasonInterceptions: 0,
    seasonDribbles: 0,
    seasonPassAccuracy: 0,
    seasonDuelsWonPct: 0,
    avgMatchRating: baseForm,
    form: baseForm,
    recentMatchLog: [],
    characteristics,
    lastOvrSnapshot: trueOvr,
    lastValueSnapshot: marketValue,
    previousClubs: [],
    hasMadeSeniorDebut: role !== "ACADEMY_GEM" || age >= 19,
    isBreakoutProspect: age <= 21 && truePotential >= 84 && trueOvr <= 74,
    isGenerated: true,
    intakeYear,
    hiddenConsistency: rng.int(48, 92),
    hiddenBigMatch: rng.int(46, 92),
    hiddenInjuryProneness: rng.int(18, 78),
    divisionLevel: divLevel,
    discoveryArchetype: deriveDiscoveryArchetype(
      age,
      trueOvr,
      truePotential,
      divLevel,
      contractYearsLeft,
      club.clubName,
      club.league,
      role,
    ),
    rivalInterest: [],
  };
}

export function derivePlayerCharacteristics(
  pos: string,
  a: TruePlayerAttributes,
  playingStyle: string,
  personality: ScoutWorldPlayer["personality"],
  height: number,
): string[] {
  const candidates: Array<{ label: string; score: number }> = [
    { label: "Press-Resistant Receiver", score: (a.firstTouch + a.composure + a.agility) / 3 + (["CDM", "CM", "CAM"].includes(pos) ? 7 : 0) },
    { label: "Line-Breaking Vertical Passer", score: (a.passing + a.vision) / 2 + (["CDM", "CM", "CAM", "CB"].includes(pos) ? 6 : 0) },
    { label: "Explosive 1v1 Ball Carrier", score: (a.dribbling + a.acceleration + a.agility) / 3 + (["LW", "RW", "CAM", "LB", "RB"].includes(pos) ? 7 : 0) },
    { label: "Clinical Box Finisher", score: (a.finishing + a.positioning + a.composure) / 3 + (["ST", "CF", "LW", "RW"].includes(pos) ? 8 : -8) },
    { label: "Channel Runner Behind High Lines", score: (a.pace + a.positioning + a.acceleration) / 3 + (["ST", "LW", "RW"].includes(pos) ? 6 : -6) },
    { label: "Back-Post Aerial Threat", score: (a.aerial + a.strength) / 2 + (height >= 186 ? 9 : -4) },
    { label: "Front-Foot Recovery Defender", score: (a.tackling + a.pace + a.positioning) / 3 + (["CB", "LB", "RB", "CDM"].includes(pos) ? 8 : -10) },
    { label: "Relentless Counter-Presser", score: (a.workRate + a.stamina + a.tackling) / 3 + (a.workRate >= 76 ? 5 : 0) },
    { label: "Early Whipped Crosser", score: (a.crossing + a.vision) / 2 + (["LB", "RB", "LW", "RW"].includes(pos) ? 7 : -8) },
    { label: "Sweeper-Keeper Distribution", score: pos === "GK" ? (a.passing + a.composure + a.vision) / 3 + 18 : 10 },
    { label: "Commanding Box Shot-Stopper", score: pos === "GK" ? (a.positioning + a.agility + a.aerial) / 3 + 20 : 10 },
    { label: "Vocal Organizer & Leader", score: a.leadership + (personality === "Leader" ? 12 : 0) },
    { label: "High-Tempo Decision Maker", score: (a.decisionMaking + a.vision + a.composure) / 3 },
  ];
  const picked = candidates
    .sort((x, y) => y.score - x.score)
    .slice(0, 4)
    .map((c) => c.label);
  if (playingStyle && !picked.includes(playingStyle)) {
    picked[3] = `${playingStyle} Instincts`;
  }
  return picked;
}

function collectWorldClubs(startYear = 2026): ClubSeedEntry[] {
  const clubMap = new Map<string, ClubSeedEntry>();

  // 1. Pull directly from Football Legacy's live balanced world database (same DB & divisions as Journey/Agent!)
  const balancedDbClubs = getBalancedWorldClubsForYear(startYear, CLUBS, (c) => c);
  const globalProfileMap = new Map(
    GLOBAL_CLUB_PROFILES_DATABASE.map((c) => [c.clubName.toLowerCase(), c]),
  );

  // Prioritize rich top-to-tier-5 pyramid across all major & lower leagues from Football Legacy's shared DB
  for (const c of balancedDbClubs) {
    if (clubMap.size >= 115) break;
    const key = c.name.toLowerCase();
    if (clubMap.has(key)) continue;
    const gc = globalProfileMap.get(key);
    const region = inferLeagueRegion(c.league, gc?.country || c.country || "England");
    const tier = c.tier ?? (c.reputation >= 85 ? 1 : c.reputation >= 76 ? 2 : c.reputation >= 67 ? 3 : c.reputation >= 56 ? 4 : 5);
    clubMap.set(key, {
      clubName: c.name,
      league: c.league,
      region,
      tier,
      reputation: c.reputation,
      country: gc?.country || c.country || inferPrimaryNation(c.league, region),
    });
  }

  // 2. Include lower-division, 3rd/4th tier, semi-pro & reserve/B clubs directly from canonical CLUBS DB
  for (const c of CLUBS) {
    const key = c.name.toLowerCase();
    if (clubMap.has(key)) continue;
    const divLvl = inferDivisionLevel(c.league, c.name);
    if (divLvl >= 2 || clubMap.size < 130) {
      const region = inferLeagueRegion(c.league, c.country || "England");
      const tier = c.reputation >= 85 ? 1 : c.reputation >= 76 ? 2 : c.reputation >= 67 ? 3 : c.reputation >= 55 ? 4 : 5;
      clubMap.set(key, {
        clubName: c.name,
        league: c.league,
        region,
        tier,
        reputation: c.reputation,
        country: c.country || inferPrimaryNation(c.league, region),
      });
    }
    if (clubMap.size >= 150) break;
  }

  // 3. Ensure 2nd, 3rd, 4th, 5th & 6th divisions (National League, Regional, Semi-Pro, Serie D, Regionalliga, Segunda Fed, National 2, Liga 3, Série C) have authentic clubs
  for (const sc of SUPPLEMENTAL_DEVELOPMENT_CLUBS) {
    const key = sc.clubName.toLowerCase();
    if (!clubMap.has(key)) {
      clubMap.set(key, sc);
    }
  }

  // Merge authentic Tier 3–6 clubs from the unified global pyramid (up to ~6 featured clubs per very-lower division for fast squad simulation + full 16–20 club league tables in worldSchedule)
  const pyramidSeeds = getAllPyramidClubSeeds();
  const perLowerLeagueCount = new Map<string, number>();
  for (const ps of pyramidSeeds) {
    const key = ps.clubName.toLowerCase();
    if (clubMap.has(key)) continue;
    const isVeryLower = ps.divisionLevel >= 3;
    const cap = isVeryLower ? 8 : 10;
    const cur = perLowerLeagueCount.get(ps.league) || 0;
    if (cur >= cap) continue;
    perLowerLeagueCount.set(ps.league, cur + 1);
    clubMap.set(key, {
      clubName: ps.clubName,
      league: ps.league,
      region: ps.region,
      tier: Math.min(5, Math.max(1, ps.divisionLevel)),
      reputation: ps.reputation,
      country: ps.country,
    });
    if (clubMap.size >= 285) break;
  }

  return Array.from(clubMap.values());
}

function convertRealEntryToWorldPlayer(entry: September2026PlayerEntry, startYear: number): ScoutWorldPlayer {
  const yearDelta = startYear - 2026;
  const id = `pl_${hashSeed(entry.name + "_" + entry.birthYear).toString(36)}`;
  const age = clamp(entry.ageSep2026 + yearDelta, 16, 42);
  const region = inferLeagueRegion(entry.league, entry.nationality);
  const leagueTier = inferPlayerLeagueTier(entry.league);
  const trueAttrs = buildAttributesForPlayer(
    entry.ovr,
    entry.position,
    entry.playingStyle,
    age,
    entry.height,
    entry.personality,
    id,
  );
  const u1 = (hashSeed(entry.name + "_ts") % 10000) / 10000;
  const transferStatus: ScoutWorldPlayer["transferStatus"] =
    entry.contractYearsLeft <= 1
      ? "EXPIRING"
      : entry.potential - entry.ovr >= 9 && age <= 21
        ? "IN_DEMAND"
        : u1 < 0.14
          ? "AVAILABLE"
          : age <= 20 && leagueTier === "TOP_5" && entry.ovr < 75
            ? "LOAN_LISTED"
            : "UNTROUBLED";

  const baseForm = Number(clamp(6.6 + (entry.ovr - 68) * 0.032, 6.0, 7.9).toFixed(2));
  return {
    id,
    name: entry.name,
    nationality: entry.nationality,
    birthYear: entry.birthYear,
    age,
    position: entry.position,
    secondaryPositions: inferSecondaryPositions(entry.position),
    club: entry.club,
    league: entry.league,
    region,
    leagueTier,
    height: entry.height,
    preferredFoot: entry.preferredFoot,
    playingStyle: entry.playingStyle,
    personality: entry.personality,
    recentHonors: entry.recentHonors,
    trueOvr: entry.ovr,
    truePotential: Math.max(entry.ovr, entry.potential),
    trueAttributes: trueAttrs,
    marketValue: entry.marketValue,
    weeklyWage: entry.weeklyWage,
    contractYearsLeft: entry.contractYearsLeft,
    transferStatus,
    injuryStatus: { injured: false, weeksRemaining: 0 },
    injuryHistory: [],
    seasonApps: 0,
    seasonGoals: 0,
    seasonAssists: 0,
    seasonCleanSheets: 0,
    seasonMinutes: 0,
    seasonXG: 0,
    seasonXA: 0,
    seasonShots: 0,
    seasonKeyPasses: 0,
    seasonTackles: 0,
    seasonInterceptions: 0,
    seasonDribbles: 0,
    seasonPassAccuracy: 0,
    seasonDuelsWonPct: 0,
    avgMatchRating: baseForm,
    form: baseForm,
    recentMatchLog: [],
    characteristics: derivePlayerCharacteristics(
      entry.position,
      trueAttrs,
      entry.playingStyle,
      entry.personality,
      entry.height,
    ),
    lastOvrSnapshot: entry.ovr,
    lastValueSnapshot: entry.marketValue,
    previousClubs: [],
    hasMadeSeniorDebut: age >= 19 || entry.ovr >= 70,
    isBreakoutProspect: age <= 21 && entry.potential >= 84 && entry.ovr <= 79,
    isGenerated: false,
    hiddenConsistency: 55 + (hashSeed(id + "_con") % 35),
    hiddenBigMatch: 55 + (hashSeed(id + "_big") % 35),
    hiddenInjuryProneness: 20 + (hashSeed(id + "_inj") % 50),
    divisionLevel: inferDivisionLevel(entry.league, entry.club),
    discoveryArchetype: deriveDiscoveryArchetype(
      age,
      entry.ovr,
      Math.max(entry.ovr, entry.potential),
      inferDivisionLevel(entry.league, entry.club),
      entry.contractYearsLeft,
      entry.club,
      entry.league,
    ),
    rivalInterest: [],
  };
}

// ============================================================================
// MAIN WORLD BUILDER (GENERATED-FIRST BY DEFAULT)
// ============================================================================

export function buildScoutWorldPlayers(
  startYear: number,
  mode: ScoutPlayerPoolMode = "GENERATED_WORLD",
  worldSeed = "football_legacy_scout",
): Record<string, ScoutWorldPlayer> {
  const clubs = collectWorldClubs(startYear);
  const rng = new SeededRng(hashSeed(`${worldSeed}_${startYear}_${mode}`));
  const players: Record<string, ScoutWorldPlayer> = {};
  const usedNames = new Set<string>();

  if (mode === "GENERATED_WORLD") {
    // 100% fresh generated talent ecosystem across ~105 real global clubs (~1,470 players)
    // Zero famous household stars spoiling early scouting!
    for (const club of clubs) {
      for (const slot of CLUB_SQUAD_TEMPLATE) {
        const p = createGeneratedPlayer(rng, club, slot.pos, slot.role, startYear, usedNames);
        players[p.id] = p;
      }
    }
    return players;
  }

  const combinedReal: September2026PlayerEntry[] = [
    ...SEPTEMBER_2026_ROSTER,
    ...GLOBAL_2026_EXTENDED_ROSTER,
    ...GLOBAL_2026_MEGA_EXPANSION,
  ];

  if (mode === "HYBRID_GENERATED_FIRST") {
    // Generated squads & youth across ALL clubs + non-superstar real-world journeymen/pros (OVR <= 81, age >= 22)
    // Keeps famous 82+ superstars & viral real wonderkids OUT so scouting discovery is authentically generated-first!
    for (const club of clubs) {
      for (const slot of CLUB_SQUAD_TEMPLATE) {
        const p = createGeneratedPlayer(rng, club, slot.pos, slot.role, startYear, usedNames);
        players[p.id] = p;
      }
    }
    let realAdded = 0;
    for (const entry of combinedReal) {
      if (realAdded >= 260) break;
      const key = entry.name.trim().toLowerCase();
      if (!key || usedNames.has(key)) continue;
      if (entry.ovr > 81 || entry.potential >= 87 || entry.ageSep2026 <= 21) continue;
      usedNames.add(key);
      const wp = convertRealEntryToWorldPlayer(entry, startYear);
      players[wp.id] = wp;
      realAdded += 1;
    }
    return players;
  }

  // REAL_WORLD_PLUS_REGENS: Full real Football Legacy database + generated academy prospects & lower-div squads
  for (const entry of combinedReal) {
    const key = entry.name.trim().toLowerCase();
    if (!key || usedNames.has(key)) continue;
    usedNames.add(key);
    const wp = convertRealEntryToWorldPlayer(entry, startYear);
    players[wp.id] = wp;
  }

  // Ensure every club has a dedicated GK and balanced squad depth + 2 fresh generated academy prospects
  const squadByClub = new Map<string, ScoutWorldPlayer[]>();
  for (const p of Object.values(players)) {
    const arr = squadByClub.get(p.club) || [];
    arr.push(p);
    squadByClub.set(p.club, arr);
  }
  for (const club of clubs) {
    const existingSquad = squadByClub.get(club.clubName) || [];
    const hasGk = existingSquad.some((p) => p.position === "GK");
    if (!hasGk) {
      const gk = createGeneratedPlayer(rng, club, "GK", "STARTER", startYear, usedNames);
      players[gk.id] = gk;
      existingSquad.push(gk);
    }
    if (existingSquad.length < 13) {
      const missingCount = 13 - existingSquad.length;
      const fillSlots = CLUB_SQUAD_TEMPLATE.filter((s) => s.pos !== "GK").slice(0, missingCount);
      for (const slot of fillSlots) {
        const p = createGeneratedPlayer(rng, club, slot.pos, slot.role, startYear, usedNames);
        players[p.id] = p;
      }
    } else {
      // Still add 2 fresh generated academy teenagers per club
      const p1 = createGeneratedPlayer(rng, club, rng.pick(["CM", "LW", "RW", "CAM"]), "ACADEMY_GEM", startYear, usedNames);
      const p2 = createGeneratedPlayer(rng, club, rng.pick(["CB", "LB", "RB", "ST"]), "ACADEMY_GEM", startYear, usedNames);
      players[p1.id] = p1;
      players[p2.id] = p2;
    }
  }

  return players;
}

// ============================================================================
// ANNUAL SUMMER ACADEMY YOUTH INTAKE GENERATOR
// ============================================================================

export function generateAnnualYouthIntake(
  existingPlayers: Record<string, ScoutWorldPlayer>,
  intakeYear: number,
): { newPlayers: ScoutWorldPlayer[]; headline: string } {
  const clubs = collectWorldClubs(intakeYear);
  const rng = new SeededRng(hashSeed(`youth_intake_${intakeYear}_${Object.keys(existingPlayers).length}`));
  const usedNames = new Set(Object.values(existingPlayers).map((p) => p.name.toLowerCase()));
  const newPlayers: ScoutWorldPlayer[] = [];

  const positions = ["GK", "CB", "LB", "RB", "CDM", "CM", "CAM", "LW", "RW", "ST"];
  // Pick ~70 clubs across all regions for this season's academy class
  const shuffledClubs = [...clubs].sort(() => rng.next() - 0.5).slice(0, 72);

  for (const club of shuffledClubs) {
    const pos = rng.pick(positions);
    const prospect = createGeneratedPlayer(rng, club, pos, "ACADEMY_GEM", intakeYear, usedNames, intakeYear);
    newPlayers.push(prospect);
  }

  const standoutCount = newPlayers.filter((p) => p.truePotential >= 85).length;
  const headline = `${intakeYear}/${String(intakeYear + 1).slice(-2)} Global Academy Intake: ${newPlayers.length} New U18 Prospects Registered (${standoutCount} Rumored Elite Ceilings)`;

  return { newPlayers, headline };
}
