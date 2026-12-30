// Hitchhikers: slow down beside one to talk. Each choice changes the trip.
export const RIDERS = [
  { name: 'Maya', z: -430, x: 5.8, color: '#ff7aa2', line: 'My bike chain snapped. Going my way?', choices: [
    ['Hop in (she knows a shortcut: +12s)', { time: 12 }, 'Left at the water tower. Trust me.'],
    ['Fix her chain (-5s, gain a turbo)', { time: -5, turbo: 1 }, 'She slips you a can of rocket soda.'] ] },
  { name: 'Grandpa Joe', z: -950, x: -5.8, color: '#7ec8a9', line: 'Sit a minute, kid. What is your hurry?', choices: [
    ['Listen to his story (-8s, keeps a memory)', { time: -8, memory: true }, 'He drove this road in 1962.'],
    ['Take his thermos (+6s)', { time: 6 }, 'Cocoa. In July. Perfect.'] ] },
  { name: 'Sam', z: -1420, x: 5.8, color: '#ffd166', line: 'Bet you cannot make it before dark.', choices: [
    ['Take the bet (-10s, two turbos)', { time: -10, turbo: 2 }, 'Loser buys milkshakes.'],
    ['Just give a ride (+8s)', { time: 8 }, 'You sing badly together.'] ] },
];
// Oncoming cars
export const makeTraffic = () => Array.from({ length: 16 }, (_, i) => ({ x: [-2.5, 2.5, 0, -2.5, 2.5][(i * 3) % 5], z: -220 - i * 105 }));
