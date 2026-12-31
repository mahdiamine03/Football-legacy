import { CustomPlayer, EvolutiveSocialPost, SeasonResult } from "../types";

const getEra = (year: number): "PRE_INTERNET" | "EARLY_INTERNET" | "SOCIAL_MEDIA" => {
  if (year < 1990) return "PRE_INTERNET";
  if (year < 2008) return "EARLY_INTERNET";
  return "SOCIAL_MEDIA";
};

const getRandomLikes = (followers: number, rarityMultiplier: number) => {
  const base = Math.max(10, followers * (0.01 + Math.random() * 0.05));
  return Math.floor(base * rarityMultiplier);
};

const getPostRarityAndMultiplier = (type: string, isMajor: boolean): { rarity: EvolutiveSocialPost["rarity"], multiplier: number, percentage: number } => {
  const roll = Math.random();
  if (isMajor) {
    if (roll > 0.95) return { rarity: "Mythic", multiplier: 15, percentage: 1 };
    if (roll > 0.6) return { rarity: "Legendary", multiplier: 8, percentage: 5 };
    return { rarity: "Epic", multiplier: 4, percentage: 15 };
  }
  
  if (roll > 0.99) return { rarity: "Secret", multiplier: 20, percentage: 0.1 };
  if (roll > 0.85) return { rarity: "Epic", multiplier: 4, percentage: 15 };
  if (roll > 0.6) return { rarity: "Rare", multiplier: 2, percentage: 35 };
  return { rarity: "Common", multiplier: 1, percentage: 70 };
};

export const updateSocialProfile = (player: CustomPlayer, latestSeason: SeasonResult) => {
  const profile = player.socialProfile || {
    followers: Math.floor(Math.random() * 5000) + 1000,
    following: Math.floor(Math.random() * 150) + 20,
    posts: 0,
    engagement: 5,
    popularity: 10,
    isVerified: false,
    sponsorshipStatus: "None",
    history: []
  };

  const era = getEra(latestSeason.year);
  
  // Follower growth logic
  let followerGrowth = 2000;
  if (latestSeason.goals > 20) followerGrowth += 30000;
  if (latestSeason.goals > 40) followerGrowth += 100000;
  if (latestSeason.averageRating > 8.0) followerGrowth += 50000;
  followerGrowth += (latestSeason.trophies.length * 40000);
  if (latestSeason.individualAwards.includes("Ballon d'Or")) followerGrowth += 1500000;
  if (latestSeason.individualAwards.includes("World Cup Winners")) followerGrowth += 2000000;
  
  // Adjust based on era 
  if (era === "PRE_INTERNET") followerGrowth = Math.floor(followerGrowth * 0.01);
  if (era === "EARLY_INTERNET") followerGrowth = Math.floor(followerGrowth * 0.1);

  profile.followers += followerGrowth;
  profile.popularity = Math.min(100, profile.popularity + (latestSeason.averageRating > 7.5 ? 2 : -1));
  
  if (profile.followers > 100000 && !profile.isVerified) {
    profile.isVerified = true;
  }
  
  if (profile.followers > 10000000) profile.sponsorshipStatus = "Global Icon";
  else if (profile.followers > 2000000) profile.sponsorshipStatus = "Major Brand Deals";
  else if (profile.followers > 500000) profile.sponsorshipStatus = "National Endorsements";
  else if (profile.followers > 100000) profile.sponsorshipStatus = "Local Sponsorships";

  const newPosts: EvolutiveSocialPost[] = [];
  
  const generatePost = (type: EvolutiveSocialPost["type"], authorType: EvolutiveSocialPost["authorType"], author: string, content: string, isMajor = false, headline?: string, overrideReactions?: string[]) => {
    const { rarity, multiplier, percentage } = getPostRarityAndMultiplier(type, isMajor);
    const post: EvolutiveSocialPost = {
      id: `social_${Date.now()}_${Math.random()}`,
      year: latestSeason.year,
      era,
      type,
      author,
      authorType,
      avatarColor: authorType === "PLAYER" ? "bg-indigo-600" : authorType === "CLUB" ? "bg-rose-600" : authorType === "MEDIA" ? "bg-emerald-600" : "bg-slate-700",
      verified: profile.followers > 50000 || authorType === "CLUB" || authorType === "MEDIA",
      content,
      headline,
      likes: getRandomLikes(profile.followers, multiplier),
      comments: getRandomLikes(profile.followers, multiplier) * 0.08,
      shares: getRandomLikes(profile.followers, multiplier) * 0.04,
      rarity,
      rarityPercentage: percentage,
      reactions: overrideReactions || ["🔥", "👏", "🔝"].sort(() => 0.5 - Math.random()).slice(0, 2)
    };
    newPosts.push(post);
    profile.posts += 1;
  };

  // Only generate a few key posts per season to prevent flooding
  
  // 1. Transfers & Contracts (High priority)
  if (latestSeason.isTransfer && latestSeason.transferInfo) {
    if (era === "SOCIAL_MEDIA") {
      generatePost("CLUB", "CLUB", latestSeason.club, `New chapter begins. Welcome to the family, ${player.name} ✍️🔴`, true, `Official: ${latestSeason.club} signing`);
    } else if (era === "EARLY_INTERNET") {
      generatePost("CLUB", "CLUB", latestSeason.club, `Official thread: ${player.name} signs for ${latestSeason.club}`, true, `Transfer Confirmed`);
    } else {
      generatePost("CLUB", "MEDIA", "Daily Gazette", `${player.name} puts pen to paper on lucrative deal with ${latestSeason.club}.`, true, `Transfer Exclusive`);
    }
  } else if (latestSeason.matches > 0 && Math.random() > 0.9) {
    if (era === "SOCIAL_MEDIA") generatePost("CLUB", "PLAYER", player.name, `Here to stay. Happy to extend my contract with ${latestSeason.club} 📝🏠`, false, undefined, ["🏠", "✍️"]);
  }

  // 2. Personal / Activity (Low frequency)
  if (Math.random() > 0.85) {
     if (era === "SOCIAL_MEDIA") {
        const casualUpdates = [
            `Recovery session 🔋 Focused on the weekend.`,
            `Great session out there today with the boys ⚽💦`,
            `Off day. Taking some time to recharge ☕️`,
        ];
        generatePost("PERSONAL", "PLAYER", player.name, casualUpdates[Math.floor(Math.random() * casualUpdates.length)], false);
     }
  }

  // 3. Outstanding Matches
  if (latestSeason.goals >= 3 && Math.random() > 0.5) { // Ensure not taking every hat trick
     if (era !== "PRE_INTERNET") {
       generatePost("MATCH", "MEDIA", "Football Alert", `Match ball secured ⚽⚽⚽ ${player.name} was unplayable today.`, true, `Sensational Hat-trick`);
     } else {
       generatePost("MATCH", "MEDIA", "The Times", `A masterclass performance. ${player.name} hits three past a helpless defense.`, true, `Masterclass`);
     }
  }

  // 4. Important Trophies (Limit to top-tier to avoid spam)
  if (latestSeason.trophies.includes("Champions League")) {
    if (era === "SOCIAL_MEDIA") generatePost("TROPHY", "PLAYER", player.name, `KINGS OF EUROPE 🏆🥇 Lost for words.`, true, undefined, ["🏆", "😭", "👑"]);
    else generatePost("TROPHY", "MEDIA", "Football Post", `${latestSeason.club} are crowned Champions of Europe, inspired by ${player.name}.`, true, "European Glory");
  } else if (latestSeason.trophies.includes("World Cup")) {
    generatePost("TROPHY", "MEDIA", "World Sports", `CHAMPIONS OF THE WORLD 🌍🏆 Legacy secured for ${player.name}.`, true, `World Cup Triumph`, ["🌍", "🐐"]);
  } else if (latestSeason.trophies.length > 0 && Math.random() > 0.6) {
    const trophy = latestSeason.trophies[0];
    generatePost("TROPHY", "PLAYER", player.name, `Another one to the collection! 🏆 #Champions`, false, undefined, ["🏆", "💪"]);
  }

  // 5. Awards
  if (latestSeason.individualAwards.includes("Ballon d'Or")) {
    if (era === "SOCIAL_MEDIA") {
      generatePost("TROPHY", "PLAYER", player.name, `A dream I've had since I was a kid. Thank you to everyone who believed in me. This is for you ❤️🥇`, true, undefined, ["🥇", "❤️", "🙌"]);
    } else {
      generatePost("TROPHY", "MEDIA", "Global Sports", `It is official. ${player.name} wins the Ballon d'Or after a spectacular year.`, true, `Crowned the World's Best`);
    }
  }

  // 6. Fan Debates & Viral Moments (Limit frequency drastically)
  if (Math.random() > 0.95 && latestSeason.goals > 15) {
      if (era === "SOCIAL_MEDIA") {
         generatePost("VIRAL", "FAN", "TacticsHub", `Are we finally ready to admit ${player.name} is having the best individual season we've ever seen? 📈🔥`, false, undefined, ["🗣️", "📈"]);
      } else if (era === "EARLY_INTERNET") {
         generatePost("DEBATE", "FAN", "SoccerTalk Forum", `Thread: Is ${player.name} currently the best in the world? State your case.`, false, `The Big Debate`);
      }
  }

  profile.history = [...newPosts, ...profile.history].slice(0, 50); // Hard limit history to an archive size

  return profile;
};
