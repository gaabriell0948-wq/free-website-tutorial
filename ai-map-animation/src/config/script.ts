// The 87-word voiceover from the script, timed to the storyboard.
export type VoiceoverLine = {from: number; to: number; text: string};

export const VOICEOVER: VoiceoverLine[] = [
  {from: 0, to: 3, text: "Russia looks bigger than Africa. That's a lie."},
  {from: 3, to: 8, text: 'Africa covers about 30 million square kilometres. Russia? About 17 million.'},
  {from: 8, to: 10, text: 'So why does your map lie?'},
  {from: 10, to: 13, text: 'Blame the Mercator map, drawn in 1569 for sailors.'},
  {from: 13, to: 18, text: 'To keep directions straight, it stretches land the farther it gets from the equator.'},
  {from: 18, to: 21, text: 'Africa sits on the equator, so it stretches far less.'},
  {from: 21, to: 23, text: 'Russia sits far north.'},
  {from: 23, to: 27, text: 'At sixty degrees north, land is drawn four times too big.'},
  {from: 27, to: 31, text: 'Now drop Russia onto Africa.'},
  {from: 31.5, to: 35, text: "There's still room left over… for Canada and India combined."},
];
