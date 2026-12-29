//! Gale Catch simulation on Bevy's ECS. Author: Bacon_Space
use bevy_ecs::prelude::*;
use std::cell::RefCell;

const ARM: f32 = 480.0;
const HALF: f32 = 40.0;

#[derive(Component)]
struct Booster { x: f32, y: f32, vx: f32, vy: f32, a: f32, z: f32, vz: f32, p: f32, fuel: f32, t: f32, wind: f32, thrust: bool }

/// state: 0 ready, 1 flying, 2 caught, 3 too fast, 4 drift, 5 tilted, 6 tower, 7 splash, 8 out of range
#[derive(Resource, Default)]
struct Game { level: u32, score: u32, points: u32, state: u32, mode: u32, clock: f32 }

#[derive(Resource, Default)]
struct Input { left: bool, up: bool, right: bool, away: bool, toward: bool, dt: f32 }

/// Mythic "living chopsticks": the arms weave in depth.
fn arms(mode: u32, t: f32) -> f32 { if mode == 2 { (t * 0.55).sin() * 26.0 } else { 0.0 } }
/// Mythic gravity tides.
fn tide(mode: u32, t: f32) -> f32 { if mode == 2 { (t * 1.1).sin() * 7.0 } else { 0.0 } }

fn fly(mut game: ResMut<Game>, input: Res<Input>, mut q: Query<&mut Booster>) {
    if game.state != 1 { return; }
    let dt = input.dt;
    for mut b in &mut q {
        let level = (game.level as f32).min(2.0) * if game.mode > 0 { 1.8 } else { 1.0 };
        game.clock += dt;
        let mythic = game.mode == 2;
        // (assist, max fall, max drift, max tilt)
        let (assist, fall, drift, tilt) = if mythic { (0.0, 75.0, 50.0, 0.55) } else if game.mode == 1 { (0.25, 70.0, 45.0, 0.55) } else { (0.8, 100.0, 70.0, 0.8) };
        b.t += dt;
        b.wind = (b.t * 0.9 + level).sin() * (1.0 + level) + (b.t * 2.3).sin() * level * 0.3;
        b.a = (b.a + (input.right as i8 - input.left as i8) as f32 * 1.5 * dt).clamp(-0.9, 0.9);
        if !input.left && !input.right { b.a *= (-3.0 * dt).exp(); }
        b.p = (b.p + (input.away as i8 - input.toward as i8) as f32 * 1.5 * dt).clamp(-0.9, 0.9);
        if !input.away && !input.toward { b.p *= (-3.0 * dt).exp(); }
        b.thrust = input.up && b.fuel > 0.0;
        if b.thrust {
            b.vx += b.a.sin() * 75.0 * dt;
            b.vy -= b.a.cos() * b.p.cos() * 75.0 * dt;
            b.vz -= b.p.sin() * 75.0 * dt;
            b.fuel = (b.fuel - 3.5 * dt).max(0.0);
        }
        b.vy += (14.0 + tide(game.mode, game.clock)) * dt;
        // Landing assist: with no tilt key held, ease toward the catch point.
        let ease = 1.0 - (-assist * dt).exp();
        if !input.left && !input.right { b.vx += (((205.0 - b.x) * 0.4).clamp(-30.0, 30.0) - b.vx) * ease; }
        if !input.away && !input.toward { b.vz += ((-b.z * 0.4).clamp(-30.0, 30.0) - b.vz) * ease; }
        b.vx += b.wind * dt;
        let before = b.y - HALF + 8.0;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.z += b.vz * dt;
        let pin = b.y - HALF + 8.0;
        if before < ARM && pin >= ARM && b.x > 130.0 && b.x < 278.0 && (b.z - arms(game.mode, game.clock)).abs() < if mythic { 14.0 } else { 20.0 } {
            game.state = if b.vy > fall { 3 } else if b.vx.hypot(b.vz) > drift { 4 } else if b.a.abs().max(b.p.abs()) > tilt { 5 } else { 2 };
            if game.state == 2 {
                game.points = (500.0 + b.fuel * 5.0 + (fall - b.vy) * 8.0).round() as u32 * game.level * if mythic { 3 } else { 1 };
                game.score += game.points;
                b.y = ARM + HALF - 8.0;
                b.x = b.x.clamp(173.0, 237.0);
                b.a = 0.0;
                b.p = 0.0;
                b.z = arms(game.mode, game.clock);
            }
        } else if b.x > 292.0 && b.y + HALF > 310.0 && b.z.abs() < 24.0 {
            game.state = 6;
        } else if b.y + HALF > 650.0 {
            game.state = 7;
        } else if b.x < 0.0 || b.x > 360.0 || b.y < -60.0 || b.z.abs() > 150.0 {
            game.state = 8;
        }
        if game.state != 1 { b.thrust = false; }
    }
}

fn fresh() -> Booster {
    Booster { x: 80.0, y: 80.0, vx: 8.0, vy: 10.0, a: 0.0, z: 25.0, vz: 0.0, p: 0.0, fuel: 100.0, t: 0.0, wind: 0.0, thrust: false }
}

fn build() -> (World, Schedule) {
    let mut world = World::new();
    world.insert_resource(Game { level: 1, ..Default::default() });
    world.insert_resource(Input::default());
    world.spawn(fresh());
    let mut schedule = Schedule::default();
    schedule.add_systems(fly);
    (world, schedule)
}

thread_local!(static APP: RefCell<(World, Schedule)> = RefCell::new(build()));

#[no_mangle]
pub extern "C" fn launch(ship: u32, mode: u32) {
    APP.with(|app| {
        let world = &mut app.borrow_mut().0;
        let mut g = world.resource_mut::<Game>();
        if g.state != 2 { g.level = 1 + ship.min(3); g.score = 0; } else { g.level += 1; }
        g.state = 1;
        g.mode = mode.min(2);
        g.clock = 0.0;
        let mut q = world.query::<&mut Booster>();
        for mut b in q.iter_mut(world) { *b = fresh(); }
    });
}

/// Back to the main menu with a fresh booster.
#[no_mangle]
pub extern "C" fn menu() {
    APP.with(|app| *app.borrow_mut() = build());
}

#[no_mangle]
pub extern "C" fn step(left: u32, up: u32, right: u32, away: u32, toward: u32, dt: f32) {
    APP.with(|app| {
        let (world, schedule) = &mut *app.borrow_mut();
        world.insert_resource(Input { left: left != 0, up: up != 0, right: right != 0, away: away != 0, toward: toward != 0, dt });
        schedule.run(world);
    });
}

#[no_mangle]
pub extern "C" fn get(i: u32) -> f32 {
    APP.with(|app| {
        let world = &mut app.borrow_mut().0;
        let g = world.resource::<Game>();
        let game = [g.state as f32, g.level as f32, g.score as f32, g.points as f32];
        let extra = (arms(g.mode, g.clock), tide(g.mode, g.clock));
        let mut q = world.query::<&Booster>();
        let Some(b) = q.iter(world).next() else { return 0.0 };
        let all = [game[0], game[1], game[2], game[3], b.x, b.y, b.vx, b.vy, b.a, b.fuel, b.wind, b.thrust as u8 as f32, b.z, b.vz, b.p, extra.0, extra.1];
        all.get(i as usize).copied().unwrap_or(0.0)
    })
}
