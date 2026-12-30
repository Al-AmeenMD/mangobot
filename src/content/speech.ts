/**
 * All spoken text and audio keys for Mango Bot.
 * To add recorded voices later, place MP3 files at:
 *   public/audio/<key>.mp3
 * If a file is missing, the app falls back to browser speechSynthesis.
 */
export const SPEECH = {
  'home-welcome': 'Pick a game to play.',

  'robot-path-levels': 'Pick a Robot Path level.',
  'robot-path-intro': 'Help the robot reach the mango tree.',
  'robot-path-try-again': 'Hmm, let us try again.',
  'robot-path-win': 'Yay! The robot found the mangoes!',

  'pattern-party-levels': 'Pick a Pattern Party level.',
  'pattern-party-next': 'What shape comes next?',
  'pattern-party-repeat': 'Build the part that repeats.',
  'pattern-party-try-again': 'Almost! Have another try.',
  'pattern-party-win': 'Well done! Great pattern!',

  'fix-robot-levels': 'Pick a Fix the Robot level.',
  'fix-robot-intro': 'Tap Go and watch for a mistake.',
  'fix-robot-hint-replace': 'One card needs to change.',
  'fix-robot-hint-missing': 'One card is missing.',
  'fix-robot-hint-extra': 'There is one card too many.',
  'fix-robot-win': 'You fixed the robot! Well done!',

  'shape-red': 'Red circle',
  'shape-blue': 'Blue square',
  'shape-star': 'Yellow star',
  'shape-green': 'Green triangle',

  'celebration-well-done': 'Well done!',
} as const;

export type SpeechKey = keyof typeof SPEECH;

export function getAudioPath(key: SpeechKey): string {
  return `/audio/${key}.mp3`;
}
