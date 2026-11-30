/** English + Tanglish (romanized Tamil) vulgar-word filter for chat. */

const BLOCKED = [
  // English
  'fuck',
  'fucker',
  'fucking',
  'fucked',
  'shit',
  'shitty',
  'shitter',
  'bitch',
  'bitches',
  'ass',
  'asshole',
  'bastard',
  'dick',
  'dickhead',
  'cock',
  'cunt',
  'pussy',
  'whore',
  'hoe',
  'slut',
  'motherfucker',
  'mf',
  'wtf',
  'stfu',
  'sybau',
  'porn',
  'porno',
  'boobs',
  'tits',
  'penis',
  'vagina',
  'nigga',
  'nigger',
  'suck',

  // Tanglish / romanized Tamil insults
  'ommala',
  'omala',
  'thevidiya',
  'thevudiya',
  'thevidya',
  'pundai',
  'pundaiya',
  'punda',
  'soothu',
  'suthu',
  'sunni',
  'maire',
  'mayiru',
  'myru',
  'myr',
  'koodhi',
  'koothi',
  'kuthi',
  'otha',
  'oththa',
  'poolu',
  'pooru',
  'gommala',
  'gotha',
  'thooma',
  'thoomai',
  'puluthi',
  'baadu',
  'baade',
  'myrandi',
  'echa',
  'poramboku',
  'porambokku',
  'thayoli',
  'kundi',
  'vesai',
  'veshai',
  'molam',
]

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Collapse leetspeak / spaced letters: f u c k, f*ck, sh1t */
function collapseEvasion(text: string) {
  return text
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/\$/g, 's')
    .replace(/@/g, 'a')
}

export function findProfanity(text: string): string | null {
  const normalized = collapseEvasion(normalize(text))
  if (!normalized) return null

  const tokens = normalized.split(' ')
  for (const word of BLOCKED) {
    // exact word match as a standalone token
    if (tokens.includes(word)) return word
    // glued compound forms only for longer words (e.g. 'fuckyou', 'motherfucker')
    // but only when the word length is >= 5 to prevent short-word false positives
    // like 'otha' inside 'nothanks'
    if (word.length >= 5 && tokens.some((t) => t.includes(word))) return word
  }

  // spaced-out evasion: "f u c k" — only apply for words >= 5 chars to avoid false positives
  // e.g. 'otha' in 'n o t h a n k s' (nothanks)
  const compact = normalized.replace(/\s/g, '')
  for (const word of BLOCKED) {
    if (word.length >= 5 && compact.includes(word)) return word
  }

  return null
}

export function assertCleanChat(text: string) {
  const hit = findProfanity(text)
  if (hit) {
    const err = new Error(
      'Message blocked: please keep the chat respectful (English & Tanglish). Avoid vulgar words.',
    )
    ;(err as Error & { code?: string }).code = 'PROFANITY'
    throw err
  }
}
