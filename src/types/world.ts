export interface WorldEditableContent {
  siteTitle: string;
  loginSubtitle: string;
  loveCheckHeading: string;
  loveCheckQuestion: string;
  noPageTitle: string;
  noPageMessage: string;
  chooseHeading: string;
  chooseSubtitle: string;
  bestFriendHeading: string;
  bestFriendSubtitle: string;
  bestFriendLetter: string;
  bestFriendClosingHeading: string;
  bestFriendClosingMessage: string;
  coupleHeading: string;
  coupleSubtitle: string;
  coupleLetter: string;
  coupleClosingHeading: string;
  coupleClosingMessage: string;
  signatureLine: string;
}

export interface WorldDocument extends WorldEditableContent {
  ownerUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

/**
 * Synchronized verbatim with firebase-blueprint.json and firestore.rules
 */
export const FIELD_LIMITS: Record<keyof WorldEditableContent, number> = {
  siteTitle: 100,
  loginSubtitle: 240,
  loveCheckHeading: 120,
  loveCheckQuestion: 120,
  noPageTitle: 120,
  noPageMessage: 240,
  chooseHeading: 120,
  chooseSubtitle: 180,
  bestFriendHeading: 140,
  bestFriendSubtitle: 220,
  bestFriendLetter: 12000,
  bestFriendClosingHeading: 140,
  bestFriendClosingMessage: 4000,
  coupleHeading: 140,
  coupleSubtitle: 220,
  coupleLetter: 12000,
  coupleClosingHeading: 140,
  coupleClosingMessage: 4000,
  signatureLine: 120,
};

export const WORLD_DOC_ID = 'our-world';
export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export const DEFAULT_WORLD_CONTENT: WorldEditableContent = {
  siteTitle: 'A Little World of Us Nannaaa ♡',
  loginSubtitle:
    "Somewhere between all the stars and all the love, there's a little world waiting just for you.",
  loveCheckHeading: 'Before we go any further...',
  loveCheckQuestion: 'Do you really love me chinnu ? ❤️',
  noPageTitle: 'HAHAHAHA! 😂',
  noPageMessage: "Uh uh! You have no option. It's only me in your life raa bangaram! ❤️",
  chooseHeading: 'Yayyyy! I knew it! ❤️',
  chooseSubtitle: 'Sare kani mana bond apudu bagundedhi antav?',
  bestFriendHeading: 'My Favourite Human, My Bestestttt Friend! 🫂',
  bestFriendSubtitle:
    'Some friendships are special, and ours is one of my favourite things.',
  bestFriendLetter: [
    'My bestieeee,',
    'Rey pichi propose chesukoni couples gaa undi kuda malla friendship eyy bagundi antunav chudu ninnu sampestha raa kothii..🤦‍♀️! enduku ela emi ani chepalenu kani that was the time, nen naa schooling loo chaala low loo unina kothi i was thinking to have a bestfriend who can take care of me, be my own friend that no one has rights to occupy.. apudu ochav nuv naa life loki 😁. Just oka chinna request peti, daily baa love songs peti, nene niku react iyelaa chesav baaga, nuv pete song nachi nene nee song ki final ga react iya, then next nuv nanu adigina first question nee leg ela undi ani.. nijam ga nak leg ala iyendi ani kani nak antu oka chinnapati friend naa kosam wait chesthunadu ani kani em telidu asalu 🫠. May be epudu kuda nak aa first message chusthe i feel very happyyy asalu.. inka start iyendi kuda mana happiness, bond, nicknames, memories 😍. ANd uh was the first person i felt as the lifelong best one in my life and fixed that I always wanted you only you with me till the end. All the days you were next to me supporting me in all the situations without judging me,, we were childish, we were emotional, but one want is that I was very happy with you and till my last breath only you will be my bestesttttttt friend raa KOTHIIII 🐒🐒 ',
  ].join('\n'),
  bestFriendClosingHeading: 'One More Thing, My Favourite Human',
  bestFriendClosingMessage:
    'May this cute friendship last forever buddyyy ♾️',
  coupleHeading: 'My Favourite Love Story ❤️',
  coupleSubtitle: "If I could choose again, I'd still choose you.",
  coupleLetter: [
    'Ohh my dear Chinnu Garuu 🧿💫,',
    'Couple ane pere entha baa undi kanna asalu vinaniki 🫠. May be ne lanti oka person na life loki radam nak chaaala lucky gaa undi nannaa😁. Nak telusu nanna nak naa life loo evaru undaru ani, kani nak nuv ookatee kavali bujji kavali ante just kavali ani kaadu na life motham nuvee undali, na prati moment nithonee undali ani korukuntuna kanna. Chepaniki em undi bujjii anni already chepesaa gaa kani.. next nak enni janmalu unna nak prati janmaloo nuvee kavali Bujji 🥺.. evaru em Anukuna evaru ela chusina nak nuv chalu.. may be niku nenu chalu ani nuv chepe stage ki ochelaa ninnu chusukuntuu love chestha chinnodaa 🫣.. telusu kadaa nanna mana gurinchi enni fights ochina enni misunderstandings ochina Kalisi solve chesukundam anthe kani separation matram asalu odhuu bujjii pleachuuu nanna 🥺... Nijam gaa natho evaru unna lekuna nuv nannu happy gaa chuchukuntav ane nammakam nak undi nanna 🫂🧿.. chusthuna kadaa ee days anni.. just boyfriend role lonee entha baa natho unnav antee husband role loo inka enthaa prema chupisthav Bujji naku 🥹🫠.. naa prati happiness loo thodu untav naa prati sadness loo thodu untav nak em kakunda chinna pilla ni chusukunatu chusukuntav . Inkem kavali raa bangaram asalu naku inka 😫😚😚..',
    'Apudu chepthunee unta kanii.. I luveeee uhh more than I love myself bavaa 😁💗 ',
  ].join('\n'),
  coupleClosingHeading: 'One Last Secret Note 💌',
  coupleClosingMessage:
    'Shall we get married Chinnuu🤌🏻??',
  signatureLine: 'Always yours, with all my heart kannaaa ♡',
};

export function validateEditableContent(
  input: Partial<WorldEditableContent>
): { valid: true; data: WorldEditableContent } | { valid: false; error: string } {
  const keys = Object.keys(FIELD_LIMITS) as (keyof WorldEditableContent)[];
  const result = {} as WorldEditableContent;

  for (const key of keys) {
    const raw = input[key];
    if (typeof raw !== 'string') {
      return { valid: false, error: `Field "${key}" must be text.` };
    }
    const maxLen = FIELD_LIMITS[key];
    const trimmedCheck = raw.trim();
    if (trimmedCheck.length < 1) {
      return { valid: false, error: `Field "${key}" cannot be empty.` };
    }
    if (raw.length > maxLen) {
      return {
        valid: false,
        error: `Field "${key}" exceeds the maximum length of ${maxLen} characters.`,
      };
    }
    result[key] = raw;
  }

  return { valid: true, data: result };
}
