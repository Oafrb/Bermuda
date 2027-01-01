/* The sea charts. Each is plain data, read by the game and by the referee alike.
   A port: [x, z, which way its dock points x, z, what it is, how much it starts with, berths]. A lane is one way, from the first name to the second:
   P is a dock, any other name a meeting or parting of lanes; then the points it bends through, single steps to mark, and its own headings where it turns off.
   The buoy is scenery: where it floats [x, z], in a corner clear of every lane and dock.
   Marks: s steers the storm, c deals a chance card, m brings the monsoon, o is oil on the water (it takes two of the dice to cross).
   Shark is how many great whites there are.
   volcano: where it stands, or with a port, how far it is behind that port, which is built onto it.
   tier: how many ships of the shipyard's tree the bots can buy there, more on the later maps.
   stride: how far apart the steps are, if not 2.
   fill: a ship loads two at one call instead of one.
   turns: how many each player has, if not 50. lesson: the tutorial.
   On a night chart: police is how many patrol boats there are and beat how many steps each sails a round; boat is the price of a new ship at a yard, and fee the price of an upgrade. */
(() => {
'use strict';
const MAPS = [
{ id: 'bermuda', name: 'Bermuda', say: 'Where it all begins', goal: 40, fee: 5, storms: 1, buoy: [-7, 10.6],
  ports: [[4.2, -9.1, 0, -1, 'oil', 15], [-3.9, 5.65, 0, 1, 'banana', 15], [5.2, -3.3, -1, 0, 'oil', 15], [-2.7, -1.5, -1, 0, 'market'], [3.55, 2.9, 1, 0, 'yard']],
  cross: { J1: [-6.95, .65], J5: [1.3, .35], J3: [.1, 8.95], F: [.95, -6.5] },
  head: { P0: [1, 0], P1: [1, .12], P2: [0, -1], P3: [0, 1], P4: [0, 1], J1: [0, 1], J3: [0, -1], J5: [0, -1], F: [-1, 0] },
  fork: { J1: [0, 1], J5: [1, -1], F: [-1, 0] },
  lanes: [['P3', 'J1', []], ['J1', 'J5', [[-5.2, 2.05], [-3, 2.15], [-.9, 1.45]], { 3: 'c' }, { out: [.62, .78], in: [1, -.35] }], ['J5', 'P2', []], ['P2', 'F', [], {}, { in: [-.35, -.94] }],
    ['F', 'P3', [[-1.7, -5.55], [-4.2, -5.25], [-5.95, -4]], { 2: 'm' }, { out: [-.9, .44] }],
    ['J1', 'P1', [[-7.45, 3.3], [-7.45, 6.2], [-6.75, 8.5], [-5.5, 9.45]], { 3: 's' }, { out: [-.26, .97] }], ['P1', 'J3', [[-1.9, 10.3]], {}, { in: [.42, -.91] }],
    ['J3', 'J5', [[-.05, 6.4], [.45, 3.5]], { 3: 's' }], ['J5', 'P4', [[3.6, -.35], [5.9, -.2], [7.3, .9]], { 3: 's' }, { out: [.96, -.28] }],
    ['P4', 'J3', [[7.45, 5.5], [7.25, 8.6], [6.1, 10.2], [4, 10.75], [1.9, 10.4]], { 4: 's' }, { in: [-.42, -.91] }],
    ['F', 'P0', [[-1.25, -7.75], [-3.4, -8.05], [-5.6, -8.5], [-7, -9.8], [-6.9, -11.6], [-5.3, -12.9], [-2.7, -13.2], [.8, -13.05]], {}, { out: [-.8, -.6] }],
    ['P0', 'F', [[6.5, -12.4], [7.45, -10.6], [7.05, -8.2], [5.2, -6.8], [2.95, -6.5]], { 3: 'c' }]],
  bay: { x: -3.3, z: -10.6, rx: 4.4, rz: 3.15 }, pirates: 1,
  fleet: [['', 0], ['', 1], ['', 2]] },

{ id: 'banana', name: 'Banana Paradise', say: 'Bananas, one shop, no storm', goal: 30, tier: 1, fee: 3, stride: 2.3, storms: 0, buoy: [-7, -12.4],
  ports: [[1.9, -8.5, 0, -1, 'banana', 15], [-3.5, 4.5, -1, 0, 'oil', 15], [3.55, 5.7, 1, 0, 'banana', 15], [.1, -1.1, 1, 0, 'market'], [-3.5, -8.1, -1, 0, 'yard']],
  cross: { A: [7.2, -7.7], M: [4.5, -4.7], B: [-7.15, -2.4], J: [-.6, 10.5] },
  head: { P0: [1, 0], P1: [0, -1], P2: [0, 1], P3: [0, 1], P4: [0, -1], A: [0, 1], M: [0, 1], B: [0, -1], J: [-1, 0] },
  fork: { A: [-1, 1], B: [1, -1] },
  lanes: [['P0', 'A', [[4.9, -11.9], [6.8, -10.3]], { 2: 'c' }], ['A', 'M', [], {}, { out: [-.75, .66], in: [-.4, .92] }], ['A', 'P2', [[7.5, -4.2], [7.5, 1.2]], { 3: 'c' }], ['M', 'P3', []],
    ['B', 'M', [[-4.7, -4.4], [-.4, -5.5]], { 3: 'c' }, { out: [.96, -.27], in: [.85, .52] }], ['P3', 'J', [[3.0, 1.7], [.4, 3.6], [.05, 6.8]], { 4: 'c' }, { in: [-.75, .66] }],
    ['P2', 'J', [[7.1, 8.6], [5, 10.8], [2.2, 11.1]]], ['J', 'P1', [[-4.4, 10.5], [-6.9, 8.4]], { 2: 'c' }], ['P1', 'B', []], ['B', 'P4', []], ['P4', 'P0', [[-6.5, -11], [-3.6, -12.6]], { 2: 'c' }]],
  fleet: [['', 0], ['', 1], ['', 2]] },

{ id: 'slick', name: 'Oil Slick Lagoon', say: 'Two oil docks, one way through the slick', goal: 80, tier: 1, both: 1, storms: 1, buoy: [6.9, 10.8],
  ports: [[0, 6.2, 0, 1, 'oil', 20, 4], [0, -8.1, 0, -1, 'oil', 20, 4], [2, -3, 0, 1, 'market', 0, 4], [-2.3, -3, 0, 1, 'yard']],
  cross: { R: [7, -.95], L: [-7, -.95] },
  head: { P0: [1, 0], P1: [1, 0], P2: [-1, 0], P3: [-1, 0], R: [-1, 0], L: [-1, 0] },
  fork: { L: [-1, 0] },
  lanes: [['P0', 'R', [[5.4, 9.5], [7.3, 6], [7.45, 2]], { 3: 's', 7: 'c' }, { in: [-.5, -.86] }], ['P1', 'R', [[5.4, -11.4], [7.3, -7.9], [7.45, -3.9]], { 3: 's', 7: 'c' }, { in: [-.5, .86] }],
    ['R', 'P2', [], { 1: 'o', 2: 'o' }, { out: [-.8, .6] }], ['P2', 'P3', [], { 1: 'o' }], ['P3', 'L', [], { 1: 'o', 2: 'o' }, { in: [-.8, -.6] }],
    ['L', 'P0', [[-7.45, 2], [-7.3, 6], [-5.4, 9.5]], { 4: 'c', 7: 's' }, { out: [-.5, .86] }], ['L', 'P1', [[-7.45, -3.9], [-7.3, -7.9], [-5.4, -11.4]], { 4: 'c', 7: 's' }, { out: [-.5, -.86] }]],
  slick: { x: 0, z: -1.6, rx: 5.6, rz: 3.2 },
  fleet: [['t', 0], ['t', 1]] },

{ id: 'mayhem', name: 'One Boat Mayhem', say: 'One boat each. Two shipyards', goal: 60, tier: 2, storms: 1, buoy: [7.3, -12.7], fee: 5,
  ports: [[3.4, -8.7, 1, 0, 'oil', 7], [3.55, 6.7, 1, 0, 'oil', 7], [3.2, -.7, 1, 0, 'coffee', 7], [-3.4, .4, -1, 0, 'market'], [-3.6, -7.9, -1, 0, 'yard'], [-3.2, 7.5, -1, 0, 'yard']],
  cross: { LF: [-7.2, -3.3], RM: [7.1, -4.3], RF: [7.1, 2.8], LM: [-7.2, 4] },
  head: { P0: [0, 1], P1: [0, 1], P2: [0, 1], P3: [0, -1], P4: [0, -1], P5: [0, -1], LF: [0, -1], RM: [0, 1], RF: [0, 1], LM: [0, -1] },
  fork: { LF: [1, -1], RF: [-1, 1] },
  lanes: [['P3', 'LF', []], ['LF', 'RM', [[-3.6, -4.1], [.2, -4.8], [3.8, -4.9]], { 3: 'c' }, { out: [.8, -.6], in: [.8, .6] }], ['LF', 'P4', []], ['P4', 'P0', [[-7, -10.9], [-4.6, -12.8], [0, -13], [4.8, -12.8], [7, -11.2]], { 3: 'c', 6: 's' }],
    ['P0', 'RM', []], ['RM', 'P2', []], ['P2', 'RF', []], ['RF', 'LM', [[3.7, 3.2], [0, 3.4], [-3.6, 3.9]], { 4: 's' }, { out: [-.85, .5], in: [-.85, -.5] }], ['RF', 'P1', []],
    ['P1', 'P5', [[7, 9.4], [4.8, 11.1], [0, 11.2], [-4.2, 11.1], [-6.5, 9.9]], { 3: 'c', 6: 's' }], ['P5', 'LM', []], ['LM', 'P3', []]],
  fleet: [['', 0]], spread: [0, 1, 0, 1] },

{ id: 'volcano', name: 'Volcano Port', say: 'Glowing steps? Rocks are coming', goal: 40, stride: 2.4, tier: 2, fee: 5, fill: 1, storms: 1, buoy: [6.8, -12.2],
  ports: [[-3.7, -8.3, 0, -1, 'oil', 15], [2.4, -1.3, 0, -1, 'market'], [-3.5, -.8, -1, 0, 'coffee', 15], [-3.3, 6.2, 0, 1, 'market'], [3.7, 6.5, 0, 1, 'banana', 15], [3.8, -8.0, 0, -1, 'yard']],
  cross: { T: [.1, -12.25], RM: [7.3, -3.6], RF: [7.2, 1.4], LM: [-7.3, 2.9] },
  head: { P0: [1, 0], P1: [1, 0], P2: [0, -1], P3: [-1, 0], P4: [-1, 0], P5: [1, 0], T: [1, 0], RM: [0, 1], RF: [0, 1], LM: [0, -1] },
  fork: { T: [1, 1], RF: [-1, 1] },
  lanes: [['P0', 'T', []], ['T', 'P5', []], ['T', 'P1', [[.1, -8.8]], { 2: 'c' }, { out: [.3, .95] }], ['P1', 'RM', [], {}, { in: [.75, .66] }], ['P5', 'RM', [[6.7, -10.9], [7.45, -7.8]], { 2: 's' }], ['RM', 'RF', []],
    ['RF', 'LM', [[4.1, 3.4], [0, 3.1], [-4, 3.3]], { 3: 's', 5: 'c' }, { out: [-.97, .25], in: [-.75, -.66] }], ['RF', 'P4', [[7.45, 5], [7.1, 8.8], [5.7, 10.3]], { 3: 'c' }], ['P4', 'P3', []], ['P3', 'LM', [[-5.9, 9.6], [-7.4, 6.9]], { 2: 's' }],
    ['LM', 'P2', []], ['P2', 'P0', [[-7.45, -4.6], [-7.3, -8.6], [-6, -11.5]], { 3: 'c' }]],
  volcano: { x: 2.4, z: 1.6, r: 2.4, port: 1 },
  fleet: [['', 0], ['', 2], ['', 4]] },

{ id: 'triple', name: 'Triple Storm Trouble', say: 'The monsoon never ends', goal: 40, tier: 2, fee: 5, fill: 1, storms: 3, buoy: [-3.4, -10.9],
  ports: [[3.4, -8.4, 1, 0, 'oil', 15], [-3.6, -7.8, -1, 0, 'market'], [.1, -.2, 0, 1, 'banana', 15], [-3.4, 7.4, -1, 0, 'coffee', 15], [3.6, 7, 1, 0, 'market'], [.1, 7.2, 0, 1, 'yard']],
  cross: { RF: [7.2, 2.9], RM: [7.2, -3.3], LF: [-7.2, -2.7], LM: [-7.2, 3.5] },
  head: { P0: [0, -1], P1: [0, 1], P2: [-1, 0], P3: [0, 1], P4: [0, -1], P5: [1, 0], RF: [0, -1], RM: [0, -1], LF: [0, 1], LM: [0, 1] },
  fork: { RF: [-1, -1], LF: [1, 1] },
  lanes: [['RF', 'P2', [], {}, { out: [-.92, -.1] }], ['RF', 'RM', [], { 2: 's' }], ['RM', 'P0', []], ['P0', 'P1', [[6.9, -11.2], [4.6, -12.8], [0, -13], [-4.6, -12.8], [-6.9, -10.9]], { 3: 's', 6: 's' }], ['P1', 'LF', []],
    ['LF', 'RM', [[-3.8, -3.5], [0, -4], [3.8, -4.2]], { 4: 's' }, { out: [.85, .3], in: [.8, -.6] }], ['LF', 'LM', [], { 2: 'c' }], ['P2', 'LM', [], { 2: 's' }, { in: [-.8, .6] }], ['LM', 'P3', []],
    ['P3', 'P5', [[-7, 9.9], [-4.6, 11.1]], { 3: 's' }], ['P5', 'P4', [[4.6, 11.1], [7.1, 9.7]], { 2: 'c' }], ['P4', 'RF', []]],
  fleet: [['', 0], ['', 3]] },

{ id: 'pirates', name: 'Super Pirate Channel', say: 'Four pirate ships on patrol', goal: 40, tier: 3, fee: 5, storms: 0, buoy: [-5, -11.6],
  ports: [[-3.6, -9.5, -1, 0, 'oil', 15], [-3.5, -3.5, -1, 0, 'market'], [-3.6, 2.6, -1, 0, 'oil', 15], [-3.5, 8, -1, 0, 'yard'], [3.55, -8.8, 1, 0, 'market'], [3.5, -2, 1, 0, 'oil', 15], [3.6, 6.4, 1, 0, 'oil', 15]],
  cross: { TM: [0, -12.5], C1: [-.05, -.9], C2: [.05, 2.3], B: [0, 9.9], LM: [-7.2, -.5], RM: [7.2, 1.9] },
  head: { P0: [0, -1], P1: [0, -1], P2: [0, -1], P3: [0, -1], P4: [0, -1], P5: [0, -1], P6: [0, -1], TM: [0, 1], C1: [0, 1], C2: [0, 1], B: [0, 1], LM: [0, -1], RM: [0, -1] },
  fork: { C1: [-1, 1], C2: [1, 1], B: [0, 1] },
  lanes: [['TM', 'C1', [], { 3: 'c' }], ['C1', 'C2', []], ['C1', 'LM', [[-3.6, -.35]], {}, { out: [-.8, .6], in: [-.75, -.66] }], ['C2', 'RM', [[3.6, 2.6]], {}, { out: [.8, .6], in: [.75, -.66] }], ['C2', 'B', [], { 2: 'c' }],
    ['B', 'P3', [[-3.4, 11.2], [-6.5, 10.4]], { 2: 'c' }, { out: [-.6, .8] }], ['B', 'P6', [[3.2, 11.1], [6.3, 9.8]], {}, { out: [.6, .8] }], ['P3', 'P2', [], { 2: 'c' }], ['P2', 'LM', []], ['LM', 'P1', []], ['P1', 'P0', []], ['P0', 'TM', [[-6.8, -11.9], [-3.6, -13.2]], {}, { in: [.6, .8] }],
    ['P6', 'RM', []], ['RM', 'P5', []], ['P5', 'P4', [], { 2: 'c' }], ['P4', 'TM', [[6.8, -11.6], [3.6, -13.2]], {}, { in: [-.6, .8] }]],
  pirates: 4, round: 'TM C1 C2 B P3 P2 LM P1 P0 TM C1 C2 B P6 RM P5 P4 TM C1 LM P1 P0 TM C1 C2 RM P5 P4 TM',
  fleet: [['', 5], ['', 0], ['', 2]] },

{ id: 'night', stride: 2.4, name: 'Midnight Sugar Run', say: 'Stay out of the police spotlights', goal: 220, tier: 4, storms: 1, buoy: [-7, 11], night: 1, police: 3, beat: 1, fill: 1, fee: 10, boat: 10,
  ports: [[-3.6, 6.4, 1, 0, 'sugar', 40, 4], [3.5, -8.8, 1, 0, 'market'], [-3.6, -8.6, -1, 0, 'sugar', 40, 4], [-3.4, -.4, -1, 0, 'market'], [3.5, 3.6, 1, 0, 'yard', 0, 4]],
  cross: { B: [0, 10.9], C1: [0, -2.4], C2: [.05, -5.3], T: [0, -12.6], LM: [-7.2, -4.5], RM: [7.2, -3.8] },
  head: { P0: [0, -1], P1: [0, 1], P2: [0, 1], P3: [0, 1], P4: [0, 1], B: [0, -1], C1: [0, -1], C2: [0, -1], T: [0, -1], LM: [0, 1], RM: [0, 1] },
  fork: { C1: [-1, -1], C2: [1, -1], T: [0, -1] },
  lanes: [['B', 'P0', []], ['P0', 'C1', [], { 3: 's' }], ['C1', 'C2', []], ['C1', 'LM', [[-3.6, -4.7]], {}, { out: [-.8, -.6], in: [-.75, .66] }], ['C2', 'RM', [[3.6, -4.9]], {}, { out: [.8, .6], in: [.75, .66] }], ['C2', 'T', [], { 2: 's' }],
    ['T', 'P2', [[-3.6, -13.2], [-6.7, -11.6]], {}, { out: [-.8, -.6] }], ['T', 'P1', [[3.6, -13.2], [6.7, -11.7]], {}, { out: [.8, -.6] }], ['P2', 'LM', []], ['P1', 'RM', []], ['LM', 'P3', []], ['RM', 'P4', [], { 2: 's' }],
    ['P3', 'B', [[-7.45, 3.6], [-7.3, 7.6], [-3.8, 11.2]], { 3: 's' }, { in: [.75, -.66] }], ['P4', 'B', [[7.4, 7.6], [6.7, 9.9], [3.6, 11.3]], {}, { in: [-.75, -.66] }]],
  fleet: [['', 0], ['', 2]] },

{ id: 'shark', name: 'Shark Shore', say: 'Two great whites. Watch for the fins', goal: 40, tier: 4, storms: 1, buoy: [0, 7.6], shark: 2, fee: 5,
  ports: [[-3.5, -8.6, -1, 0, 'oil', 25, 4], [3.5, 6.6, 1, 0, 'coffee', 25, 4], [3.5, -8.6, 1, 0, 'market'], [-3.5, 6.6, -1, 0, 'market'], [.1, -.7, 0, -1, 'yard']],
  cross: { RF: [7.2, -4], RM: [7.2, 2.2], LF: [-7.2, 1.9], LM: [-7.2, -3.6] },
  head: { P0: [0, -1], P1: [0, 1], P2: [0, 1], P3: [0, -1], P4: [-1, 0], RF: [0, 1], RM: [0, 1], LF: [0, -1], LM: [0, -1] },
  fork: { RF: [-1, 1], LF: [1, -1] },
  lanes: [['P0', 'P2', [[-7, -10.9], [-4.6, -12.8], [0, -13], [4.8, -12.8], [7, -11.2]], { 3: 'c', 7: 's' }], ['P2', 'RF', []], ['RF', 'P4', [[3.8, -4.9]], {}, { out: [-.85, -.5] }], ['P4', 'LM', [[-3.6, -4.8]], {}, { in: [-.8, .6] }],
    ['RF', 'RM', [], { 2: 's' }], ['RM', 'P1', []], ['P1', 'P3', [[7, 9.4], [4.8, 11.1], [0, 11.2], [-4.2, 11.1], [-6.5, 9.9]], { 3: 'c', 7: 's' }], ['P3', 'LF', []],
    ['LF', 'RM', [[-3.7, 3.1], [0, 3.4], [3.6, 3.1]], { 4: 'c' }, { out: [.85, .5], in: [.85, -.5] }], ['LF', 'LM', [], { 2: 's' }], ['LM', 'P0', []]],
  fleet: [['', 0], ['', 1]] },

/* the tutorial: one ship each, a short round that passes one thing after another worth knowing, and a way through the middle. lesson.js says what to do and sees that it all comes up. It always comes last, and has no island on the great map */
{ id: 'lesson', name: 'First Voyage', say: 'A short game that shows you how', goal: 20, fee: 3, stride: 2.8, storms: 1, buoy: [6.6, 10.6], lesson: 1,
  ports: [[-3.5, -4.4, -1, 0, 'coffee', 10], [3.5, 1.6, 1, 0, 'market'], [.1, 6.2, 0, 1, 'yard'], [-3.5, 2.9, -1, 0, 'oil', 3]],
  cross: { RM: [7.2, -1.2], LM: [-7.2, -.6] },
  head: { P0: [0, -1], P1: [0, 1], P2: [-1, 0], P3: [0, -1], RM: [0, 1], LM: [0, -1] },
  fork: { LM: [1, -1] },
  lanes: [['P0', 'RM', [[-6.6, -7.4], [-3.4, -8.8], [0, -9.1], [3.4, -8.8], [6.6, -7.2]], { 4: 'c' }], ['RM', 'P1', []], ['P1', 'P2', [[6.8, 5.8], [4.2, 9.2]]],
    ['P2', 'P3', [[-4.2, 9.3], [-6.8, 6.6]], { 3: 's' }], ['P3', 'LM', []], ['LM', 'P0', []], ['LM', 'RM', [[-3.6, -1], [0, -1.2], [3.6, -1.5]], {}, { out: [.85, -.5], in: [.8, .6] }]],
  fleet: [['', 0]], spread: [0, 3, 0, 3] }
];
let id = null; try { id = localStorage.getItem('bermuda-map'); } catch (e) {}
window.MAPS = MAPS; window.CHART = MAPS.find(m => m.id === id) || MAPS[0];
})();
