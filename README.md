# Rack Rush

A 60-second arcade game about a tiny robot on the night shift. Twelve racks, three fuses and one very busy pair of thrusters.

![A robot flying to an urgent rack in Rack Rush](preview.png)

Open `index.html` in a recent browser and press **Start shift**. The game runs offline with a keyboard, mouse or touchscreen. Sound is opt-in. The best finished score is saved in local browser storage when available.

## Rules

- Dispatch the robot to a flashing rack before the bar runs out. The robot repairs it on arrival. Change targets at any time. Partial repair progress stays until the alarm expires.
- Every missed alarm burns a fuse and resets the streak. Lose all three and the room goes dark.
- **Boost** accelerates travel and repairs for 2.4 seconds. It recharges ten seconds after activation.
- Each repair scores 100 plus 15 for each previous save in the streak, capped at 250 per repair. Survive until the clock hits zero to earn 300 per remaining fuse.

| Action | Input |
| --- | --- |
| Dispatch | Click or tap an active rack |
| Top row | 1, 2, 3, 4 |
| Middle row | Q, W, E, R |
| Bottom row | A, S, D, F |
| Boost | Space |
| Pause or resume | P or Escape |

Keyboard shortcuts follow the physical QWERTY positions, even with another layout. Switching tabs pauses the game. Use Resume when you return.

## Development

- `game.js` owns the simulation. `Shift.create(random)` accepts a seeded random source for replayable tests. `Shift.advance(state, seconds)` advances in steps no larger than 1/120 s.
- `paint.js` draws cabinets, warning lights and the robot on a 384 x 284 pixel canvas.
- `app.js` maps pointer coordinates and physical keys, plays event sounds and persists the high score. The simulation has no clock or DOM dependency.

Run `node --test test.js` with Node.js 18+ to test routing, repair progress, timeouts, pause, cooldown and 25 complete simulated shifts.
