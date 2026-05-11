import type { KeyName } from '../types'

export const ALL_KEYS: KeyName[] = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']

const BLACK_KEY_SET = new Set(['C#','Db','D#','Eb','F#','Gb','G#','Ab','A#','Bb'])

export function isBlackKey(note: string): boolean {
  return BLACK_KEY_SET.has(note)
}

export interface KeyInfoEntry {
  ii: string
  V: string
  I: string
  iiRoot: string
  vRoot: string
  vChordTones: [string, string, string, string]
  guideTones: [string, string]
  iGuideTones: [string, string]
  voiceLeading: [{ from: string; to: string }, { from: string; to: string }]
  // Mode scales: ii→Dorian, V→Mixolydian, I→Ionian
  iiScale: string[]
  vScale: string[]
  iScale: string[]
}

export const KEY_INFO: Record<KeyName, KeyInfoEntry> = {
  'C':  { ii:'Dm7',   V:'G7',   I:'Cmaj7',  iiRoot:'D',  vRoot:'G',  vChordTones:['G','B','D','F'],      guideTones:['B','F'],   iGuideTones:['E','B'],   voiceLeading:[{from:'B',to:'C'},{from:'F',to:'E'}],    iScale:['C','D','E','F','G','A','B'],           iiScale:['D','E','F','G','A','B','C'],           vScale:['G','A','B','C','D','E','F'] },
  'Db': { ii:'Ebm7',  V:'Ab7',  I:'Dbmaj7', iiRoot:'Eb', vRoot:'Ab', vChordTones:['Ab','C','Eb','Gb'],   guideTones:['C','Gb'],  iGuideTones:['F','C'],   voiceLeading:[{from:'C',to:'Db'},{from:'Gb',to:'F'}],  iScale:['Db','Eb','F','Gb','Ab','Bb','C'],       iiScale:['Eb','F','Gb','Ab','Bb','C','Db'],      vScale:['Ab','Bb','C','Db','Eb','F','Gb'] },
  'D':  { ii:'Em7',   V:'A7',   I:'Dmaj7',  iiRoot:'E',  vRoot:'A',  vChordTones:['A','C#','E','G'],     guideTones:['C#','G'],  iGuideTones:['F#','C#'], voiceLeading:[{from:'C#',to:'D'},{from:'G',to:'F#'}],  iScale:['D','E','F#','G','A','B','C#'],          iiScale:['E','F#','G','A','B','C#','D'],         vScale:['A','B','C#','D','E','F#','G'] },
  'Eb': { ii:'Fm7',   V:'Bb7',  I:'Ebmaj7', iiRoot:'F',  vRoot:'Bb', vChordTones:['Bb','D','F','Ab'],    guideTones:['D','Ab'],  iGuideTones:['G','D'],   voiceLeading:[{from:'D',to:'Eb'},{from:'Ab',to:'G'}],  iScale:['Eb','F','G','Ab','Bb','C','D'],         iiScale:['F','G','Ab','Bb','C','D','Eb'],        vScale:['Bb','C','D','Eb','F','G','Ab'] },
  'E':  { ii:'F#m7',  V:'B7',   I:'Emaj7',  iiRoot:'F#', vRoot:'B',  vChordTones:['B','D#','F#','A'],    guideTones:['D#','A'],  iGuideTones:['G#','D#'], voiceLeading:[{from:'D#',to:'E'},{from:'A',to:'G#'}],  iScale:['E','F#','G#','A','B','C#','D#'],        iiScale:['F#','G#','A','B','C#','D#','E'],       vScale:['B','C#','D#','E','F#','G#','A'] },
  'F':  { ii:'Gm7',   V:'C7',   I:'Fmaj7',  iiRoot:'G',  vRoot:'C',  vChordTones:['C','E','G','Bb'],     guideTones:['E','Bb'],  iGuideTones:['A','E'],   voiceLeading:[{from:'E',to:'F'},{from:'Bb',to:'A'}],   iScale:['F','G','A','Bb','C','D','E'],           iiScale:['G','A','Bb','C','D','E','F'],          vScale:['C','D','E','F','G','A','Bb'] },
  'F#': { ii:'G#m7',  V:'C#7',  I:'F#maj7', iiRoot:'G#', vRoot:'C#', vChordTones:['C#','E#','G#','B'],   guideTones:['E#','B'],  iGuideTones:['A#','E#'], voiceLeading:[{from:'E#',to:'F#'},{from:'B',to:'A#'}], iScale:['F#','G#','A#','B','C#','D#','E#'],      iiScale:['G#','A#','B','C#','D#','E#','F#'],     vScale:['C#','D#','E#','F#','G#','A#','B'] },
  'G':  { ii:'Am7',   V:'D7',   I:'Gmaj7',  iiRoot:'A',  vRoot:'D',  vChordTones:['D','F#','A','C'],     guideTones:['F#','C'],  iGuideTones:['B','F#'],  voiceLeading:[{from:'F#',to:'G'},{from:'C',to:'B'}],   iScale:['G','A','B','C','D','E','F#'],           iiScale:['A','B','C','D','E','F#','G'],          vScale:['D','E','F#','G','A','B','C'] },
  'Ab': { ii:'Bbm7',  V:'Eb7',  I:'Abmaj7', iiRoot:'Bb', vRoot:'Eb', vChordTones:['Eb','G','Bb','Db'],   guideTones:['G','Db'],  iGuideTones:['C','G'],   voiceLeading:[{from:'G',to:'Ab'},{from:'Db',to:'C'}],  iScale:['Ab','Bb','C','Db','Eb','F','G'],        iiScale:['Bb','C','Db','Eb','F','G','Ab'],       vScale:['Eb','F','G','Ab','Bb','C','Db'] },
  'A':  { ii:'Bm7',   V:'E7',   I:'Amaj7',  iiRoot:'B',  vRoot:'E',  vChordTones:['E','G#','B','D'],     guideTones:['G#','D'],  iGuideTones:['C#','G#'], voiceLeading:[{from:'G#',to:'A'},{from:'D',to:'C#'}],  iScale:['A','B','C#','D','E','F#','G#'],         iiScale:['B','C#','D','E','F#','G#','A'],        vScale:['E','F#','G#','A','B','C#','D'] },
  'Bb': { ii:'Cm7',   V:'F7',   I:'Bbmaj7', iiRoot:'C',  vRoot:'F',  vChordTones:['F','A','C','Eb'],     guideTones:['A','Eb'],  iGuideTones:['D','A'],   voiceLeading:[{from:'A',to:'Bb'},{from:'Eb',to:'D'}],  iScale:['Bb','C','D','Eb','F','G','A'],          iiScale:['C','D','Eb','F','G','A','Bb'],         vScale:['F','G','A','Bb','C','D','Eb'] },
  'B':  { ii:'C#m7',  V:'F#7',  I:'Bmaj7',  iiRoot:'C#', vRoot:'F#', vChordTones:['F#','A#','C#','E'],   guideTones:['A#','E'],  iGuideTones:['D#','A#'], voiceLeading:[{from:'A#',to:'B'},{from:'E',to:'D#'}],  iScale:['B','C#','D#','E','F#','G#','A#'],       iiScale:['C#','D#','E','F#','G#','A#','B'],      vScale:['F#','G#','A#','B','C#','D#','E'] },
}
