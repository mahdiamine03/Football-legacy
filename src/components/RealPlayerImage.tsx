import React, { useState, useEffect, useRef } from "react";
import { getAvatarUrl } from "../utils/logos";
import { getGameStorage } from "../utils/storage";

export const SEEDED_IMAGES: Record<string, string> = {
  // Legendary All-Time Icons
  "Lionel Messi":
    "https://upload.wikimedia.org/wikipedia/commons/c/c1/Lionel_Messi_20180626.jpg",
  "Cristiano Ronaldo":
    "https://upload.wikimedia.org/wikipedia/commons/8/8c/Cristiano_Ronaldo_2018.jpg",
  Pelé: "https://upload.wikimedia.org/wikipedia/commons/5/54/Pele_by_John_Mathew_Smith.jpg",
  Pele: "https://upload.wikimedia.org/wikipedia/commons/5/54/Pele_by_John_Mathew_Smith.jpg",
  "Diego Maradona":
    "https://upload.wikimedia.org/wikipedia/commons/2/2c/Maradona_by_El_Gr%C3%A1fico_crop.jpg",
  "Johan Cruyff":
    "https://upload.wikimedia.org/wikipedia/commons/a/ad/Cruyff_cropped.jpg",
  "Ronaldo Nazário":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/Ronaldo_2002_World_Cup.jpg/1200px-Ronaldo_2002_World_Cup.jpg",
  Ronaldo:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/Ronaldo_2002_World_Cup.jpg/1200px-Ronaldo_2002_World_Cup.jpg",
  "Zinedine Zidane":
    "https://upload.wikimedia.org/wikipedia/commons/b/b8/Zinedine_Zidane_1998.jpg",
  "Franz Beckenbauer":
    "https://upload.wikimedia.org/wikipedia/commons/2/2b/Franz_Beckenbauer_1975_%28cropped%29.jpg",
  "Michel Platini":
    "https://upload.wikimedia.org/wikipedia/commons/d/df/Michel_Platini_2015_%28cropped%29.jpg",
  "Paolo Maldini":
    "https://upload.wikimedia.org/wikipedia/commons/3/30/Paolo_Maldini_2004_%28cropped%29.jpg",
  "Gerd Müller":
    "https://upload.wikimedia.org/wikipedia/commons/a/a2/Gerd_muller_crop_1971.jpg",
  "Gerd Muller":
    "https://upload.wikimedia.org/wikipedia/commons/a/a2/Gerd_muller_crop_1971.jpg",
  "Ferenc Puskás":
    "https://upload.wikimedia.org/wikipedia/commons/a/af/Pusk%C3%A1s_Ferenc_1953.jpg",
  "Ferenc Puskas":
    "https://upload.wikimedia.org/wikipedia/commons/a/af/Pusk%C3%A1s_Ferenc_1953.jpg",
  Ronaldinho:
    "https://upload.wikimedia.org/wikipedia/commons/0/07/Ronaldinho_by_Yorihoko_2005.jpg",
  "Andrés Iniesta":
    "https://upload.wikimedia.org/wikipedia/commons/6/67/Andr%C3%A9s_Iniesta_2018.jpg",
  "Andres Iniesta":
    "https://upload.wikimedia.org/wikipedia/commons/6/67/Andr%C3%A9s_Iniesta_2018.jpg",
  Xavi: "https://upload.wikimedia.org/wikipedia/commons/3/3a/Xavi_Hernandez_cropped.jpg",
  "Xavi Hernandez":
    "https://upload.wikimedia.org/wikipedia/commons/3/3a/Xavi_Hernandez_cropped.jpg",
  "Marco van Basten":
    "https://upload.wikimedia.org/wikipedia/commons/1/15/Marco_van_Basten_cropped.jpg",
  "Thierry Henry":
    "https://upload.wikimedia.org/wikipedia/commons/e/e4/Thierry_Henry_at_Vance_C_Jordan.jpg",
  "Luka Modrić":
    "https://upload.wikimedia.org/wikipedia/commons/e/e9/Luka_Modri%C4%87_2018.jpg",
  "Luka Modric":
    "https://upload.wikimedia.org/wikipedia/commons/e/e9/Luka_Modri%C4%87_2018.jpg",
  "Lev Yashin":
    "https://upload.wikimedia.org/wikipedia/commons/d/d3/Yashin_cropped.jpg",
  "David Beckham":
    "https://upload.wikimedia.org/wikipedia/commons/e/e0/David_Beckham_cropped_2.jpg",
  "Roberto Carlos":
    "https://upload.wikimedia.org/wikipedia/commons/b/b6/Roberto_Carlos_2018.jpg",
  Raúl: "https://upload.wikimedia.org/wikipedia/commons/7/7b/Raul_Gonzalez_crop.jpg",
  Raul: "https://upload.wikimedia.org/wikipedia/commons/7/7b/Raul_Gonzalez_crop.jpg",
  "Raúl González":
    "https://upload.wikimedia.org/wikipedia/commons/7/7b/Raul_Gonzalez_crop.jpg",
  "Iker Casillas":
    "https://upload.wikimedia.org/wikipedia/commons/e/ec/Iker_Casillas_2015_%28cropped%29.jpg",
  Casillas:
    "https://upload.wikimedia.org/wikipedia/commons/e/ec/Iker_Casillas_2015_%28cropped%29.jpg",
  "Oliver Kahn":
    "https://upload.wikimedia.org/wikipedia/commons/e/e5/Oliver_Kahn_2014_%28cropped%29.jpg",
  Kaká: "https://upload.wikimedia.org/wikipedia/commons/d/db/Kak%C3%A1_2010.jpg",
  Kaka: "https://upload.wikimedia.org/wikipedia/commons/d/db/Kak%C3%A1_2010.jpg",
  "Andrea Pirlo":
    "https://upload.wikimedia.org/wikipedia/commons/e/ea/Andrea_Pirlo_2015.jpg",
  Neymar:
    "https://upload.wikimedia.org/wikipedia/commons/6/65/Neymar_PSG_2018.jpg",
  "Neymar Jr":
    "https://upload.wikimedia.org/wikipedia/commons/6/65/Neymar_PSG_2018.jpg",
  "Karim Benzema":
    "https://upload.wikimedia.org/wikipedia/commons/e/ec/Karim_Benzema_photo_cropped.jpg",
  "Manuel Neuer":
    "https://upload.wikimedia.org/wikipedia/commons/1/10/Manuel_Neuer_2018.jpg",
  "Steven Gerrard":
    "https://upload.wikimedia.org/wikipedia/commons/d/d3/Steven_Gerrard_cropped.jpg",
  "Frank Lampard":
    "https://upload.wikimedia.org/wikipedia/commons/3/30/Frank_Lampard_cropped.jpg",
  "Zlatan Ibrahimović":
    "https://upload.wikimedia.org/wikipedia/commons/0/02/Zlatan_Ibrahimovi%C4%87_June_2018.jpg",
  "Zlatan Ibrahimovic":
    "https://upload.wikimedia.org/wikipedia/commons/0/02/Zlatan_Ibrahimovi%C4%87_June_2018.jpg",
  "Thomas Müller":
    "https://upload.wikimedia.org/wikipedia/commons/4/4c/Thomas_M%C3%BCller_cropped.jpg",
  "Thomas Muller":
    "https://upload.wikimedia.org/wikipedia/commons/4/4c/Thomas_M%C3%BCller_cropped.jpg",
  "Robert Lewandowski":
    "https://upload.wikimedia.org/wikipedia/commons/0/03/Robert_Lewandowski_250818.jpg",
  "Luis Suárez":
    "https://upload.wikimedia.org/wikipedia/commons/f/f7/Luis_Su%C3%A1rez_2026_%28cropped%29.jpg",
  "Luis Suarez":
    "https://upload.wikimedia.org/wikipedia/commons/f/f7/Luis_Su%C3%A1rez_2026_%28cropped%29.jpg",
  "Luis Suárez Miramontes":
    "https://upload.wikimedia.org/wikipedia/commons/6/6d/Luis_Su%C3%A1rez_Miramontes_1963.jpg",
  "Erling Haaland":
    "https://upload.wikimedia.org/wikipedia/commons/0/07/Erling_Haaland_2023.jpg",
  "Kylian Mbappé":
    "https://upload.wikimedia.org/wikipedia/commons/5/57/Kylian_Mbapp%C3%A9_2018.jpg",
  "Kylian Mbappe":
    "https://upload.wikimedia.org/wikipedia/commons/5/57/Kylian_Mbapp%C3%A9_2018.jpg",
  "Gareth Bale":
    "https://upload.wikimedia.org/wikipedia/commons/d/df/Gareth_Bale_2021.jpg",
  "Wayne Rooney":
    "https://upload.wikimedia.org/wikipedia/commons/1/12/Wayne_Rooney_2016.jpg",
  "Sergio Ramos":
    "https://upload.wikimedia.org/wikipedia/commons/4/43/Sergio_Ramos_2018.jpg",
  "Gianluigi Buffon":
    "https://upload.wikimedia.org/wikipedia/commons/6/6c/Gianluigi_Buffon_2015.jpg",
  Buffon:
    "https://upload.wikimedia.org/wikipedia/commons/6/6c/Gianluigi_Buffon_2015.jpg",
  "Carles Puyol":
    "https://upload.wikimedia.org/wikipedia/commons/b/b3/Carles_Puyol_2012.jpg",
  "Sergio Busquets":
    "https://upload.wikimedia.org/wikipedia/commons/2/23/Sergio_Busquets_2018.jpg",
  "Dani Alves":
    "https://upload.wikimedia.org/wikipedia/commons/b/bd/Dani_Alves_2018.jpg",
  "Arjen Robben":
    "https://upload.wikimedia.org/wikipedia/commons/8/87/Arjen_Robben_2015.jpg",
  "Franck Ribéry":
    "https://upload.wikimedia.org/wikipedia/commons/5/5b/Franck_Rib%C3%A9ry_2015.jpg",
  "Franck Ribery":
    "https://upload.wikimedia.org/wikipedia/commons/5/5b/Franck_Rib%C3%A9ry_2015.jpg",
  "Sergio Agüero":
    "https://upload.wikimedia.org/wikipedia/commons/a/af/Sergio_Ag%C3%BCero_2018.jpg",
  "Sergio Aguero":
    "https://upload.wikimedia.org/wikipedia/commons/a/af/Sergio_Ag%C3%BCero_2018.jpg",
  "Eden Hazard":
    "https://upload.wikimedia.org/wikipedia/commons/2/24/Eden_Hazard_2018.jpg",
  "Didier Drogba":
    "https://upload.wikimedia.org/wikipedia/commons/8/83/Didier_Drogba_2014.jpg",
  "Samuel Eto'o":
    "https://upload.wikimedia.org/wikipedia/commons/d/d3/Samuel_Eto%27o_2010.jpg",
  "Dennis Bergkamp":
    "https://upload.wikimedia.org/wikipedia/commons/b/b9/Dennis_Bergkamp_1998.jpg",
  "Ruud van Nistelrooy":
    "https://upload.wikimedia.org/wikipedia/commons/9/91/Ruud_van_Nistelrooy_2006.jpg",
  Romário:
    "https://upload.wikimedia.org/wikipedia/commons/7/75/Romario_in_1994.jpg",
  Romario:
    "https://upload.wikimedia.org/wikipedia/commons/7/75/Romario_in_1994.jpg",
  Rivaldo:
    "https://upload.wikimedia.org/wikipedia/commons/6/6f/Rivaldo_2012.jpg",
  Cafu:
    "https://upload.wikimedia.org/wikipedia/commons/e/ee/Cafu_2018.jpg",
  "Roberto Baggio":
    "https://upload.wikimedia.org/wikipedia/commons/7/76/Roberto_Baggio_1994.jpg",
  "Alessandro Del Piero":
    "https://upload.wikimedia.org/wikipedia/commons/4/4e/Alessandro_Del_Piero_2008.jpg",
  "Francesco Totti":
    "https://upload.wikimedia.org/wikipedia/commons/3/3b/Francesco_Totti_2016.jpg",
  "Fabio Cannavaro":
    "https://upload.wikimedia.org/wikipedia/commons/c/c7/Fabio_Cannavaro_2015.jpg",

  // Modern Premier League, La Liga, Serie A, Bundesliga Superstars
  "Jude Bellingham":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Jude_Bellingham_2024.jpg/800px-Jude_Bellingham_2024.jpg",
  "Vinícius Júnior":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Vinicius_Junior_2021.jpg/800px-Vinicius_Junior_2021.jpg",
  "Vinicius Junior":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Vinicius_Junior_2021.jpg/800px-Vinicius_Junior_2021.jpg",
  "Vinicius Jr":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Vinicius_Junior_2021.jpg/800px-Vinicius_Junior_2021.jpg",
  "Vinícius Jr":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Vinicius_Junior_2021.jpg/800px-Vinicius_Junior_2021.jpg",
  Rodri:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Rodri_2023.jpg/800px-Rodri_2023.jpg",
  "Rodrigo Hernández":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Rodri_2023.jpg/800px-Rodri_2023.jpg",
  "Phil Foden":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Phil_Foden_2022.jpg/800px-Phil_Foden_2022.jpg",
  "Bukayo Saka":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Bukayo_Saka_2023.jpg/800px-Bukayo_Saka_2023.jpg",
  "Harry Kane":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Harry_Kane_2023.jpg/800px-Harry_Kane_2023.jpg",
  "Kevin De Bruyne":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Kevin_De_Bruyne_201807091.jpg/800px-Kevin_De_Bruyne_201807091.jpg",
  "Mohamed Salah":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Mohamed_Salah_2018.jpg/800px-Mohamed_Salah_2018.jpg",
  "Son Heung-min":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Son_Heung-min_2023.jpg/800px-Son_Heung-min_2023.jpg",
  "Heung-min Son":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Son_Heung-min_2023.jpg/800px-Son_Heung-min_2023.jpg",
  "Florian Wirtz":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Florian_Wirtz_2024.jpg/800px-Florian_Wirtz_2024.jpg",
  "Jamal Musiala":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Jamal_Musiala_2024.jpg/800px-Jamal_Musiala_2024.jpg",
  "Lamine Yamal":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Lamine_Yamal_2024.jpg/800px-Lamine_Yamal_2024.jpg",
  "Cole Palmer":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Cole_Palmer_2024.jpg/800px-Cole_Palmer_2024.jpg",
  "Declan Rice":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Declan_Rice_2023.jpg/800px-Declan_Rice_2023.jpg",
  "Martin Ødegaard":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Martin_%C3%98degaard_2023.jpg/800px-Martin_%C3%98degaard_2023.jpg",
  "Martin Odegaard":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Martin_%C3%98degaard_2023.jpg/800px-Martin_%C3%98degaard_2023.jpg",
  "William Saliba":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/William_Saliba_2023.jpg/800px-William_Saliba_2023.jpg",
  "Virgil van Dijk":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Virgil_van_Dijk_2021.jpg/800px-Virgil_van_Dijk_2021.jpg",
  "Trent Alexander-Arnold":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Trent_Alexander-Arnold_2022.jpg/800px-Trent_Alexander-Arnold_2022.jpg",
  "Alisson Becker":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Alisson_Becker_2018.jpg/800px-Alisson_Becker_2018.jpg",
  Alisson:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Alisson_Becker_2018.jpg/800px-Alisson_Becker_2018.jpg",
  "Thibaut Courtois":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Thibaut_Courtois_2018.jpg/800px-Thibaut_Courtois_2018.jpg",
  Ederson:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Ederson_Moraes_2018.jpg/800px-Ederson_Moraes_2018.jpg",
  "Bernardo Silva":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Bernardo_Silva_2018.jpg/800px-Bernardo_Silva_2018.jpg",
  "Bruno Fernandes":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Bruno_Fernandes_2022.jpg/800px-Bruno_Fernandes_2022.jpg",
  "Lautaro Martínez":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Lautaro_Mart%C3%ADnez_2022.jpg/800px-Lautaro_Mart%C3%ADnez_2022.jpg",
  "Lautaro Martinez":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Lautaro_Mart%C3%ADnez_2022.jpg/800px-Lautaro_Mart%C3%ADnez_2022.jpg",
  "Victor Osimhen":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/67/Victor_Osimhen_2023.jpg/800px-Victor_Osimhen_2023.jpg",
  "Antoine Griezmann":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Antoine_Griezmann_2018.jpg/800px-Antoine_Griezmann_2018.jpg",
  "Federico Valverde":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Federico_Valverde_2022.jpg/800px-Federico_Valverde_2022.jpg",
  "Eduardo Camavinga":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Eduardo_Camavinga_2022.jpg/800px-Eduardo_Camavinga_2022.jpg",
  Pedri:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Pedri_2022.jpg/800px-Pedri_2022.jpg",
  Gavi:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Gavi_2022.jpg/800px-Gavi_2022.jpg",
  "Alphonso Davies":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/67/Alphonso_Davies_2022.jpg/800px-Alphonso_Davies_2022.jpg",
  "Rafael Leão":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Rafael_Le%C3%A3o_2022.jpg/800px-Rafael_Le%C3%A3o_2022.jpg",
  "Rafael Leao":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Rafael_Le%C3%A3o_2022.jpg/800px-Rafael_Le%C3%A3o_2022.jpg",
  Rodrygo:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Rodrygo_2022.jpg/800px-Rodrygo_2022.jpg",
  "Julián Álvarez":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Juli%C3%A1n_%C3%81lvarez_2022.jpg/800px-Juli%C3%A1n_%C3%81lvarez_2022.jpg",
  "Julian Alvarez":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Juli%C3%A1n_%C3%81lvarez_2022.jpg/800px-Juli%C3%A1n_%C3%81lvarez_2022.jpg",
  "Khvicha Kvaratskhelia":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/Khvicha_Kvaratskhelia_2023.jpg/800px-Khvicha_Kvaratskhelia_2023.jpg",
  "Rúben Dias":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/R%C3%Baben_Dias_2022.jpg/800px-R%C3%Baben_Dias_2022.jpg",
  "Ruben Dias":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/R%C3%Baben_Dias_2022.jpg/800px-R%C3%Baben_Dias_2022.jpg",
  "Joshua Kimmich":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Joshua_Kimmich_2021.jpg/800px-Joshua_Kimmich_2021.jpg",
  "Toni Kroos":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Toni_Kroos_2018.jpg/800px-Toni_Kroos_2018.jpg",
  Casemiro:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Casemiro_2018.jpg/800px-Casemiro_2018.jpg",
  "Dani Carvajal":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Dani_Carvajal_2018.jpg/800px-Dani_Carvajal_2018.jpg",
  "Antonio Rüdiger":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/Antonio_R%C3%BCdiger_2022.jpg/800px-Antonio_R%C3%BCdiger_2022.jpg",
  "Antonio Rudiger":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/Antonio_R%C3%BCdiger_2022.jpg/800px-Antonio_R%C3%BCdiger_2022.jpg",
  "Achraf Hakimi":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Achraf_Hakimi_2022.jpg/800px-Achraf_Hakimi_2022.jpg",
  "Nico Williams":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/Nico_Williams_2024.jpg/800px-Nico_Williams_2024.jpg",
  "Dani Olmo":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Dani_Olmo_2024.jpg/800px-Dani_Olmo_2024.jpg",
  "Alexander Isak":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Alexander_Isak_2023.jpg/800px-Alexander_Isak_2023.jpg",
  "Viktor Gyökeres":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Viktor_Gy%C3%B6keres_2024.jpg/800px-Viktor_Gy%C3%B6keres_2024.jpg",
  "Viktor Gyokeres":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Viktor_Gy%C3%B6keres_2024.jpg/800px-Viktor_Gy%C3%B6keres_2024.jpg",
  "Kobbie Mainoo":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Kobbie_Mainoo_2024.jpg/800px-Kobbie_Mainoo_2024.jpg",
  Endrick:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Endrick_2024.jpg/800px-Endrick_2024.jpg",
  "Arda Güler":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Arda_G%C3%BCler_2024.jpg/800px-Arda_G%C3%BCler_2024.jpg",
  "Arda Guler":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Arda_G%C3%BCler_2024.jpg/800px-Arda_G%C3%BCler_2024.jpg",
};

const RPI_CACHE_KEY = "RPI_IMAGE_CACHE_v4";
const RPI_FAILED_KEY = "RPI_FAILED_CACHE_v4";

const initImageCache = (): Map<string, string> => {
  const map = new Map<string, string>(Object.entries(SEEDED_IMAGES));
  try {
    const raw = getGameStorage().getItem(RPI_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === "string" && v) map.set(k, v);
      }
    }
  } catch (e) {}
  return map;
};

const initFailedCache = (): Set<string> => {
  const set = new Set<string>();
  try {
    const raw = getGameStorage().getItem(RPI_FAILED_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        parsed.forEach((k) => set.add(k));
      }
    }
  } catch (e) {}
  return set;
};

const persistImageToStorage = (name: string, url: string) => {
  try {
    const storage = getGameStorage();
    const raw = storage.getItem(RPI_CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    parsed[name] = url;
    storage.setItem(RPI_CACHE_KEY, JSON.stringify(parsed));
  } catch (e) {}
};

const persistFailedToStorage = (name: string) => {
  try {
    const storage = getGameStorage();
    const raw = storage.getItem(RPI_FAILED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed) && !parsed.includes(name)) {
      parsed.push(name);
      storage.setItem(RPI_FAILED_KEY, JSON.stringify(parsed.slice(-200)));
    }
  } catch (e) {}
};

const IMAGE_CACHE = initImageCache();
const FAILED_CACHE = initFailedCache();
const FETCHING_PROMISES = new Map<string, Promise<string | null>>();

// Elevated concurrency for rapid parallel card population
const MAX_CONCURRENT = 12;
let activeFetches = 0;
const pendingFetches: (() => void)[] = [];

const processQueue = () => {
  if (activeFetches < MAX_CONCURRENT && pendingFetches.length > 0) {
    const next = pendingFetches.shift();
    if (next) {
      activeFetches++;
      next();
    }
  }
};

const WIKIPEDIA_TITLE_OVERRIDES: Record<string, string> = {
  "luis suárez": "Luis_Suárez_(Uruguayan_footballer)",
  "luis suarez": "Luis_Suárez_(Uruguayan_footballer)",
  "luis suárez miramontes": "Luis_Suárez_(footballer,_born_1935)",
  "luis suarez miramontes": "Luis_Suárez_(footballer,_born_1935)",
  "ronaldo": "Ronaldo_(Brazilian_footballer)",
};

/**
 * Fast Wikipedia fetch with 1-hop REST summary first + AbortController timeout
 */
async function fetchPlayerWikipediaImage(name: string): Promise<string | null> {
  const cleanName = name.trim();
  if (!cleanName) return null;

  const overrideTitle = WIKIPEDIA_TITLE_OVERRIDES[cleanName.toLowerCase()];

  // 1. Try high-performance direct Wikipedia REST API summary (single request, edge CDN cached)
  try {
    const formattedTitle = encodeURIComponent(
      overrideTitle || cleanName.replace(/\s+/g, "_"),
    );
    const ctrl1 = new AbortController();
    const timeout1 = setTimeout(() => ctrl1.abort(), 2400);

    const restRes = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${formattedTitle}`,
      { signal: ctrl1.signal, headers: { Accept: "application/json" } },
    );
    clearTimeout(timeout1);

    if (restRes.ok) {
      const restData = await restRes.json();
      if (restData.thumbnail?.source) {
        return restData.thumbnail.source;
      }
      if (restData.originalimage?.source) {
        return restData.originalimage.source;
      }
    }
  } catch (e) {
    // Continue to fallback search
  }

  // 2. Fallback to Wikipedia action=query with search (2nd hop)
  try {
    const ctrl2 = new AbortController();
    const timeout2 = setTimeout(() => ctrl2.abort(), 2800);

    const searchQuery = overrideTitle
      ? overrideTitle.replace(/_/g, " ")
      : cleanName + " footballer";

    const searchRes = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(searchQuery)}&format=json&origin=*`,
      { signal: ctrl2.signal },
    );
    clearTimeout(timeout2);

    if (searchRes.ok) {
      const searchData = await searchRes.json();
      const firstResult = searchData.query?.search?.[0];
      const targetTitle = firstResult?.title || cleanName;

      const ctrl3 = new AbortController();
      const timeout3 = setTimeout(() => ctrl3.abort(), 2400);

      const res = await fetch(
        `https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&format=json&pithumbsize=300&titles=${encodeURIComponent(targetTitle)}&origin=*`,
        { signal: ctrl3.signal },
      );
      clearTimeout(timeout3);

      if (res.ok) {
        const data = await res.json();
        const pages = data.query?.pages;
        if (pages) {
          const pageValues = Object.values(pages) as any[];
          if (pageValues.length > 0 && pageValues[0].thumbnail?.source) {
            return pageValues[0].thumbnail.source;
          }
        }
      }
    }
  } catch (e) {
    // Fallback handled below
  }

  return null;
}

export function RealPlayerImageBase({
  name,
  className = "",
  fallbackBg = "transparent",
  rating,
  position,
}: {
  name: string;
  className?: string;
  fallbackBg?: string;
  rating?: number;
  position?: string;
}) {
  const [currentName, setCurrentName] = useState<string>(name);
  const [imageUrl, setImageUrl] = useState<string | null>(
    IMAGE_CACHE.get(name) || null,
  );
  const [failed, setFailed] = useState(FAILED_CACHE.has(name));
  const containerRef = useRef<HTMLDivElement>(null);

  // Immediately synchronize state during render when `name` prop changes
  if (name !== currentName) {
    setCurrentName(name);
    setImageUrl(IMAGE_CACHE.get(name) || null);
    setFailed(FAILED_CACHE.has(name));
  }

  useEffect(() => {
    if (IMAGE_CACHE.has(name)) {
      const cachedUrl = IMAGE_CACHE.get(name)!;
      if (imageUrl !== cachedUrl) setImageUrl(cachedUrl);
      if (failed) setFailed(false);
      return;
    }

    if (FAILED_CACHE.has(name)) {
      if (imageUrl !== null) setImageUrl(null);
      if (!failed) setFailed(true);
      return;
    }

    if (imageUrl || failed) return;

    let isMounted = true;

    const resolveImage = async () => {
      try {
        let promise = FETCHING_PROMISES.get(name);

        if (!promise) {
          promise = new Promise((resolve) => {
            const execute = async () => {
              try {
                const url = await fetchPlayerWikipediaImage(name);
                if (url) {
                  IMAGE_CACHE.set(name, url);
                  persistImageToStorage(name, url);
                  resolve(url);
                } else {
                  FAILED_CACHE.add(name);
                  persistFailedToStorage(name);
                  resolve(null);
                }
              } catch (e) {
                FAILED_CACHE.add(name);
                persistFailedToStorage(name);
                resolve(null);
              } finally {
                activeFetches--;
                processQueue();
              }
            };
            pendingFetches.push(execute);
            processQueue();
          });
          FETCHING_PROMISES.set(name, promise);
        }

        const result = await promise;

        if (!isMounted) return;

        if (result) {
          setImageUrl(result);
        } else {
          setFailed(true);
        }
      } catch (e) {
        if (isMounted) {
          FAILED_CACHE.add(name);
          setFailed(true);
        }
      }
    };

    // Load instantly if intersecting or using eager threshold
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          resolveImage();
          observer.disconnect();
        }
      },
      { rootMargin: "1200px" },
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    } else {
      resolveImage();
    }

    return () => {
      isMounted = false;
      observer.disconnect();
    };
  }, [name, imageUrl, failed]);

  const wrapperClass = `${className.replace(/object-cover|object-top|object-center/g, "")} relative overflow-hidden group isolate`.trim();
  const innerImgClass = "w-full h-full object-cover object-top transition-all duration-500 ease-out filter contrast-[1.1] saturate-[0.9] brightness-95 group-hover:scale-105 group-hover:saturate-100 group-hover:contrast-[1.15]";

  const glowStyle = rating 
    ? rating >= 90 ? 'from-amber-500/10 via-transparent ring-amber-400/50' 
      : rating >= 80 ? 'from-amber-500/10 via-transparent ring-indigo-400/50' 
      : rating >= 70 ? 'from-amber-500/10 via-transparent ring-emerald-400/50' 
      : 'from-amber-500/10 via-transparent ring-[#c4bca0]'
    : 'from-amber-500/10 via-transparent ring-white/20';

  const badgeColor = rating
    ? rating >= 90 ? 'bg-amber-400 text-amber-950 border-amber-200' 
      : rating >= 80 ? 'bg-indigo-500 text-[var(--text-primary)] border-indigo-300' 
      : rating >= 70 ? 'bg-emerald-500 text-emerald-950 border-emerald-300' 
      : 'bg-[var(--bg-tertiary)] text-[var(--text-primary)] border-[var(--border-color)]'
    : 'paper-darker text-[var(--text-primary)] border-[var(--border-color)]';

  const renderImage = (src: string, isFallback: boolean) => (
    <div ref={containerRef} className={wrapperClass}>
      <img
        src={src}
        referrerPolicy="no-referrer"
        alt={name}
        className={innerImgClass}
        onError={(e) => {
          if (isFallback) {
            e.currentTarget.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2394a3b8'%3E%3Cpath d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/%3E%3C/svg%3E`;
          } else {
            // If a seeded URL 404s, try live Wikipedia REST API before giving up
            fetchPlayerWikipediaImage(name)
              .then((liveUrl) => {
                if (liveUrl && liveUrl !== src) {
                  IMAGE_CACHE.set(name, liveUrl);
                  persistImageToStorage(name, liveUrl);
                  setImageUrl(liveUrl);
                } else {
                  FAILED_CACHE.add(name);
                  persistFailedToStorage(name);
                  setFailed(true);
                }
              })
              .catch(() => {
                FAILED_CACHE.add(name);
                persistFailedToStorage(name);
                setFailed(true);
              });
          }
        }}
        loading="lazy"
        decoding="async"
      />
      {/* Trading card stylized overlays (compositor-friendly without blend-mode readback) */}
      <div className={`absolute inset-0 ${glowStyle.split(' ring-')[0]} opacity-60 pointer-events-none z-10 transition-opacity group-hover:opacity-45`}></div>
      <div className="absolute inset-0 shadow-[inset_0_0_20px_rgba(0,0,0,0.55)] pointer-events-none z-20"></div>
      <div className={`absolute inset-0 ring-1 ring-inset ${glowStyle.split(' ring-')[1]} pointer-events-none z-30`}></div>

      {/* Optional Rating / Position Badge */}
      {(rating || position) && (
        <div className="absolute bottom-1 right-1 md:bottom-2 md:right-2 z-40 flex flex-col items-end pointer-events-none transform scale-95 group-hover:scale-100 transition-transform duration-150">
          {rating && (
            <div className={`text-[10px] md:text-xs font-black px-1.5 md:px-2 py-0.5 rounded shadow-lg border ${badgeColor} `}>
              {rating}
            </div>
          )}
          {position && (
            <div className="text-[8px] md:text-[9px] font-bold uppercase tracking-widest mt-0.5 paper-darker text-[var(--text-secondary)] px-1.5 py-0.5 rounded border border-[var(--border-color)] shadow-lg ">
              {position}
            </div>
          )}
        </div>
      )}
    </div>
  );

  if (!imageUrl || failed) {
    return renderImage(getAvatarUrl(name, fallbackBg), true);
  }

  return renderImage(imageUrl, false);
}

export const RealPlayerImage = React.memo(RealPlayerImageBase);
export default RealPlayerImage;
