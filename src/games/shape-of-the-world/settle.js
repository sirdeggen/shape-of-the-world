// The puzzle piece travels home as a soft spring in a matter.js world, then
// rests on the exact spot. A little overshoot is the settle. It does not
// slide there on a timer and stop dead.

import Matter from 'matter-js';
import { createWorld } from '../../kit/physics.js';
import { clampFrame } from '../../kit/motion.js';
import { flightTransform } from './flight.js';

const { Body, Composite, Constraint } = Matter;

/**
 * `from` and `to` are element boxes in CSS pixels. The returned step drives
 * `translate(tx, ty) scale(sx, sy)` with the same origin flightTransform uses.
 * The last frame is exactly that pose.
 */
export function createLanding(from, to) {
  const pose = flightTransform(from, to);
  const dist = Math.hypot(pose.tx, pose.ty);
  const done = {
    tx: pose.tx,
    ty: pose.ty,
    sx: pose.s,
    sy: pose.s,
    settled: true,
    landed: true,
  };
  if (!(dist > 1.5)) {
    return {
      pose,
      step() {
        return done;
      },
      destroy() {},
    };
  }

  const world = createWorld({
    width: Math.max(800, dist * 4),
    height: Math.max(800, dist * 4),
    gravity: 0,
    floor: false,
  });
  world.engine.constraintIterations = 1;
  const body = world.addBall(0, 0, 14, {
    frictionAir: 0.008,
    density: 0.005,
    restitution: 0.22,
    friction: 0.4,
    sleepThreshold: 999,
  });
  Composite.add(world.world, Constraint.create({
    pointA: { x: pose.tx, y: pose.ty },
    bodyB: body,
    stiffness: 0.0018,
    damping: 0.052,
    length: 0,
  }));

  let scale = 1;
  let scaleV = 0;
  let time = 0;
  let settled = false;
  let landed = false;
  let peak = 0;
  const target = pose.s;

  return {
    pose,
    step(dtMs) {
      if (settled) return done;
      const frame = clampFrame(dtMs);
      world.step(frame);
      time += frame;
      const dt = frame / 1000;
      if (dt > 0) {
        const acc = (-36 * (scale - target) - 8 * scaleV);
        scaleV += acc * dt;
        scale += scaleV * dt;
      }
      const place = world.place(body);
      const speed = Math.hypot(body.velocity?.x || 0, body.velocity?.y || 0);
      const err = Math.hypot(place.x - pose.tx, place.y - pose.ty);
      const along = (place.x * pose.tx + place.y * pose.ty) / (dist * dist);
      if (along > peak) peak = along;
      if (!landed && (along > 0.97 || err < 14)) landed = true;
      const comingBack = peak > 1.012 && along < peak - 0.004;
      const resting = comingBack && err < 8 && speed < 5 && Math.abs(scale - target) < 0.08;
      const creptIn = time > 1100 && err < 3 && speed < 2.5;
      if (resting || creptIn || time > 1700) {
        settled = true;
        try {
          Body.setPosition(body, { x: pose.tx, y: pose.ty });
          Body.setVelocity(body, { x: 0, y: 0 });
        } catch {
          // The picture still snaps home if the body is already gone.
        }
        return done;
      }
      const squash = 1 - Math.min(0.06, speed / 320);
      return {
        tx: place.x,
        ty: place.y,
        sx: scale,
        sy: scale * squash,
        settled: false,
        landed,
      };
    },
    destroy() {
      settled = true;
      world.destroy();
    },
  };
}
