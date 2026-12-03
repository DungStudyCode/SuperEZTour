import * as THREE from 'three';

/**
 * P04 — 10 Procedural 3D Travel Objects in Super EZ Tour Brand Palette
 * Navy #173C62 | Orange #E77936 | White #FFFFFF | Gold #F4B956 | Sky #8CC5F2
 * Zero external license dependencies, lazy-created per category, cleanly disposable.
 */

function createPaletteMaterials() {
  return {
    navy: new THREE.MeshStandardMaterial({ color: 0x173c62, roughness: 0.32, metalness: 0.25 }),
    orange: new THREE.MeshStandardMaterial({ color: 0xe77936, roughness: 0.3, metalness: 0.18 }),
    white: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.1 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xf4b956, roughness: 0.22, metalness: 0.55 }),
    sky: new THREE.MeshStandardMaterial({ color: 0x8cc5f2, roughness: 0.28, metalness: 0.15 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x0f253d, roughness: 0.45, metalness: 0.2 }),
  };
}

/** 1. Tour riêng — Airplane (curved flight banking) */
function buildAirplane(m) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.78, 8, 16), m.white);
  body.rotation.z = Math.PI / 2;
  g.add(body);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.26, 16), m.orange);
  nose.rotation.z = -Math.PI / 2;
  nose.position.x = 0.54;
  g.add(nose);

  const wings = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 1.18), m.navy);
  wings.position.set(0.02, -0.02, 0);
  g.add(wings);

  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.04), m.orange);
  tailFin.position.set(-0.42, 0.18, 0);
  tailFin.rotation.z = 0.28;
  g.add(tailFin);

  const tailWing = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.46), m.navy);
  tailWing.position.set(-0.42, 0.04, 0);
  g.add(tailWing);

  g.rotation.set(0.25, -0.55, 0.18);
  return {
    group: g,
    animate: (t) => {
      g.position.x = Math.sin(t * 1.6) * 0.22;
      g.position.y = Math.sin(t * 3.2) * 0.1 + 0.06;
      g.rotation.z = 0.18 + Math.cos(t * 1.6) * 0.22;
      g.rotation.y = -0.55 + Math.sin(t * 1.6) * 0.28;
    },
  };
}

/** 2. Lưu trú — Luxury Hotel Key (floating + gentle spin) */
function buildHotelKey(m) {
  const g = new THREE.Group();
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.075, 14, 28), m.gold);
  bow.position.x = -0.34;
  g.add(bow);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.72, 14), m.gold);
  shaft.rotation.z = Math.PI / 2;
  shaft.position.x = 0.24;
  g.add(shaft);

  const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.06), m.gold);
  tooth1.position.set(0.42, -0.11, 0);
  g.add(tooth1);

  const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.13, 0.06), m.gold);
  tooth2.position.set(0.54, -0.09, 0);
  g.add(tooth2);

  const tag = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 0.05), m.navy);
  tag.position.set(-0.62, -0.18, 0.06);
  tag.rotation.z = 0.22;
  g.add(tag);

  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), m.orange);
  dot.position.set(-0.62, -0.18, 0.1);
  g.add(dot);

  return {
    group: g,
    animate: (t) => {
      g.position.y = Math.sin(t * 2.2) * 0.1;
      g.rotation.y = t * 0.9;
      g.rotation.x = 0.22 + Math.sin(t * 1.4) * 0.12;
    },
  };
}

/** 3. Xe riêng — Private Touring Van (smooth forward cruise) */
function buildPrivateCar(m) {
  const g = new THREE.Group();
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.28, 0.48), m.navy);
  chassis.position.y = -0.02;
  g.add(chassis);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.44), m.white);
  cabin.position.set(-0.04, 0.22, 0);
  g.add(cabin);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.06, 0.5), m.orange);
  stripe.position.y = 0.02;
  g.add(stripe);

  const wheelGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16);
  for (const [wx, wz] of [[-0.28, 0.24], [0.28, 0.24], [-0.28, -0.24], [0.28, -0.24]]) {
    const wheel = new THREE.Mesh(wheelGeo, m.dark);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(wx, -0.16, wz);
    g.add(wheel);
  }

  g.rotation.set(0.24, -0.62, 0);
  return {
    group: g,
    animate: (t) => {
      g.position.x = Math.sin(t * 1.9) * 0.18;
      g.position.y = Math.abs(Math.sin(t * 4.2)) * 0.04 - 0.02;
      g.rotation.y = -0.62 + Math.sin(t * 1.2) * 0.15;
    },
  };
}

/** 4. Golf — Bouncing Golf Ball + Waving Flag */
function buildGolf(m) {
  const g = new THREE.Group();
  const green = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.1, 24), m.navy);
  green.position.y = -0.34;
  g.add(green);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.86, 12), m.white);
  pole.position.set(0.14, 0.1, 0);
  g.add(pole);

  const flag = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 3), m.orange);
  flag.rotation.z = -Math.PI / 2;
  flag.position.set(0.32, 0.4, 0);
  g.add(flag);

  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 18), m.white);
  ball.position.set(-0.18, -0.15, 0.1);
  g.add(ball);

  g.rotation.set(0.2, -0.35, 0);
  return {
    group: g,
    animate: (t) => {
      ball.position.y = -0.16 + Math.abs(Math.sin(t * 3.6)) * 0.32;
      flag.rotation.y = Math.sin(t * 5.2) * 0.28;
      g.rotation.y = -0.35 + Math.sin(t * 1.1) * 0.18;
    },
  };
}

/** 5. Vé tham quan — Travel Ticket (floating + 3D flip) */
function buildTicket(m) {
  const g = new THREE.Group();
  const main = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.48, 0.06), m.orange);
  g.add(main);

  const stub = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.46, 0.065), m.white);
  stub.position.x = 0.28;
  g.add(stub);

  const band = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.075), m.navy);
  band.position.set(-0.14, 0.06, 0);
  g.add(band);

  return {
    group: g,
    animate: (t) => {
      g.position.y = Math.sin(t * 2.2) * 0.1;
      g.rotation.y = Math.sin(t * 1.8) * 0.85;
      g.rotation.z = Math.sin(t * 1.2) * 0.14;
    },
  };
}

/** 6. Trải nghiệm — Explorer Compass (rotating needle) */
function buildCompass(m) {
  const g = new THREE.Group();
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.075, 14, 32), m.gold);
  g.add(bezel);

  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.06, 28), m.white);
  dial.rotation.x = Math.PI / 2;
  g.add(dial);

  const needle = new THREE.Group();
  const north = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 4), m.orange);
  north.position.y = 0.14;
  needle.add(north);
  const south = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 4), m.navy);
  south.rotation.z = Math.PI;
  south.position.y = -0.14;
  needle.add(south);
  needle.position.z = 0.06;
  g.add(needle);

  g.rotation.x = 0.28;
  return {
    group: g,
    animate: (t) => {
      needle.rotation.z = Math.sin(t * 2.4) * 1.25 + Math.cos(t * 1.1) * 0.4;
      g.rotation.y = Math.sin(t * 1.2) * 0.25;
      g.position.y = Math.sin(t * 2.0) * 0.07;
    },
  };
}

/** 7. Ẩm thực — Culinary Cloche & Dish (floating reveal) */
function buildCulinary(m) {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.42, 0.07, 28), m.white);
  plate.position.y = -0.22;
  g.add(plate);

  const dish = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), m.orange);
  dish.position.y = -0.18;
  g.add(dish);

  const clocheGroup = new THREE.Group();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
    m.navy
  );
  clocheGroup.add(dome);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 14), m.gold);
  knob.position.y = 0.43;
  clocheGroup.add(knob);
  clocheGroup.position.y = -0.16;
  g.add(clocheGroup);

  g.rotation.set(0.28, -0.3, 0);
  return {
    group: g,
    animate: (t) => {
      const lift = (Math.sin(t * 2.2) * 0.5 + 0.5) * 0.26;
      clocheGroup.position.y = -0.16 + lift;
      clocheGroup.rotation.z = lift * 0.35;
      g.rotation.y = -0.3 + Math.sin(t * 1.1) * 0.22;
    },
  };
}

/** 8. Du thuyền — Luxury Yacht (wave buoyancy motion) */
function buildCruiseYacht(m) {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.22, 0.4), m.navy);
  hull.position.y = -0.12;
  g.add(hull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.3, 4), m.navy);
  bow.rotation.z = -Math.PI / 2;
  bow.rotation.x = Math.PI / 4;
  bow.position.set(0.6, -0.12, 0);
  g.add(bow);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.2, 0.34), m.white);
  deck.position.set(-0.04, 0.08, 0);
  g.add(deck);

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.28), m.orange);
  bridge.position.set(0.04, 0.24, 0);
  g.add(bridge);

  g.rotation.set(0.22, -0.58, 0);
  return {
    group: g,
    animate: (t) => {
      g.position.y = Math.sin(t * 2.6) * 0.09;
      g.rotation.z = Math.sin(t * 2.6) * 0.12;
      g.rotation.x = 0.22 + Math.cos(t * 2.0) * 0.08;
    },
  };
}

/** 9. Spa & Wellness — Blooming 3D Lotus Flower */
function buildLotus(m) {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), m.gold);
  g.add(core);

  const petals = [];
  const petalGeo = new THREE.ConeGeometry(0.14, 0.42, 6);
  petalGeo.translate(0, 0.2, 0);

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.y = angle;
    const petal = new THREE.Mesh(petalGeo, i % 2 === 0 ? m.orange : m.white);
    petal.rotation.z = 0.6;
    pivot.add(petal);
    g.add(pivot);
    petals.push(petal);
  }

  g.rotation.x = 0.42;
  return {
    group: g,
    animate: (t) => {
      const bloom = 0.48 + (Math.sin(t * 2.0) * 0.5 + 0.5) * 0.45;
      for (const p of petals) p.rotation.z = bloom;
      g.rotation.y = t * 0.55;
      g.position.y = Math.sin(t * 1.8) * 0.06;
    },
  };
}

/** 10. Hướng dẫn viên — Unfolding Travel Map + Location Pin */
function buildGuideMap(m) {
  const g = new THREE.Group();
  const centerPanel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.58, 0.03), m.white);
  g.add(centerPanel);

  const leftPivot = new THREE.Group();
  leftPivot.position.x = -0.16;
  const leftPanel = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.58, 0.03), m.sky);
  leftPanel.position.x = -0.15;
  leftPivot.add(leftPanel);
  g.add(leftPivot);

  const rightPivot = new THREE.Group();
  rightPivot.position.x = 0.16;
  const rightPanel = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.58, 0.03), m.sky);
  rightPanel.position.x = 0.15;
  rightPivot.add(rightPanel);
  g.add(rightPivot);

  const pinHead = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), m.orange);
  pinHead.position.set(0, 0.14, 0.14);
  g.add(pinHead);
  const pinTip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 14), m.orange);
  pinTip.rotation.x = Math.PI;
  pinTip.position.set(0, 0.0, 0.14);
  g.add(pinTip);

  g.rotation.set(0.2, -0.25, 0);
  return {
    group: g,
    animate: (t) => {
      const unfold = (Math.sin(t * 2.1) * 0.5 + 0.5) * 0.65;
      leftPivot.rotation.y = 0.85 - unfold;
      rightPivot.rotation.y = -(0.85 - unfold);
      g.position.y = Math.sin(t * 2.0) * 0.06;
    },
  };
}

const BUILDERS = {
  'private-tours': buildAirplane,
  accommodation: buildHotelKey,
  'private-transport': buildPrivateCar,
  golf: buildGolf,
  'attraction-tickets': buildTicket,
  experiences: buildCompass,
  dining: buildCulinary,
  cruises: buildCruiseYacht,
  'spa-wellness': buildLotus,
  'local-guides': buildGuideMap,
};

export function createProceduralTravelObject(categoryId) {
  const mats = createPaletteMaterials();
  const builder = BUILDERS[categoryId] || buildCompass;
  const built = builder(mats);
  return {
    ...built,
    dispose: () => {
      built.group.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
      });
      for (const mat of Object.values(mats)) mat.dispose();
    },
  };
}
