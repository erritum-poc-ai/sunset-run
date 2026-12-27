import * as T from "three";
const el = (id) => document.getElementById(id),
  PI = Math.PI,
  sin = Math.sin,
  cos = Math.cos;
let seed = 342;
function rand() {
  return (seed = (seed * 16807) % 2147483647) / 2147483647;
}
const pick = (a) => a[Math.floor(rand() * a.length)];
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(62, 1, 0.12, 420);
const renderer = new T.WebGLRenderer({ canvas: el("world"), antialias: true });
function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
onresize = resize;
resize();
scene.fog = new T.FogExp2(0xffc2ab, 0.008);
scene.add(new T.HemisphereLight(0xfffaff, 0xf3bacc, 1.85));
const light = new T.DirectionalLight(0xffebbd, 2.05);
light.position.set(35, 65, -25);
scene.add(light);
const sky = new T.Mesh(
  new T.SphereGeometry(370, 48, 32),
  new T.ShaderMaterial({
    side: T.BackSide,
    vertexShader:
      "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 p;void main(){vec3 d=normalize(p);
 float r=distance(d,normalize(vec3(.32,.19,-1.)));
 vec3 c=mix(vec3(1.,.77,.53),vec3(1.,.51,.56),smoothstep(.01,.24,d.y));
 c=mix(c,vec3(.23,.61,.92),smoothstep(.21,.62,d.y));
 c+=vec3(.18,.17,.04)*exp(-6.*r);
 if(r<.096)c=vec3(1.,.97,.72);
 gl_FragColor=vec4(c,1.);}`,
  }),
);
scene.add(sky);
const cube = new T.BoxGeometry(),
  ball = new T.SphereGeometry(0.5, 10, 8),
  tube = new T.CylinderGeometry(0.5, 0.5, 1, 10),
  cone = new T.ConeGeometry(0.5, 1, 6);
const materials = new Map(),
  batches = new Map(),
  dummy = new T.Object3D();
function group(parent = scene) {
  let g = new T.Group();
  parent.add(g);
  return g;
}
function shape(g, color, x, y, z, w, h, d, geo = cube, rz = 0, ry = 0, rx = 0) {
  let mesh = dummy;
  if (g) {
    if (!materials.has(color))
      materials.set(
        color,
        new T.MeshStandardMaterial({ color, roughness: 0.73 }),
      );
    mesh = new T.Mesh(geo, materials.get(color));
    g.add(mesh);
  }
  mesh.position.set(x, y, z);
  mesh.scale.set(w, h, d);
  mesh.rotation.set(rx, ry, rz, "YXZ");
  if (!g) {
    mesh.updateMatrix();
    if (!batches.has(geo)) batches.set(geo, []);
    batches.get(geo).push([mesh.matrix.clone(), new T.Color(color)]);
  }
  return mesh;
}
const box = (...args) => shape(null, ...args),
  ink = 0x241f39,
  white = 0xfff6df,
  pink = 0xff2261,
  yellow = 0xffc230;
function sign(txt, x, y, z, bg) {
  let c = document.createElement("canvas");
  c.width = 768;
  c.height = 160;
  let a = c.getContext("2d");
  a.fillStyle = bg;
  a.fillRect(0, 0, 768, 160);
  a.fillStyle = "#fff4c8";
  a.textAlign = "center";
  a.font = "italic 900 106px Arial";
  a.fillText(txt, 384, 118, 720);
  let texture = new T.CanvasTexture(c);
  texture.colorSpace = T.SRGBColorSpace;
  let s = new T.Mesh(
    new T.PlaneGeometry(8, 1.67),
    new T.MeshBasicMaterial({ map: texture }),
  );
  s.rotation.y = PI / 2;
  s.position.set(x, y, z);
  scene.add(s);
}
box(0x545367, -77, -0.13, -110, 198, 0.24, 246);
box(0xffd28c, 28, -0.1, -110, 33, 0.18, 350);
box(0x12baca, 120, -0.22, -110, 156, 0.32, 600);
for (let i = 0; i < 400; i++)
  box(
    0x97ffff,
    42 + rand() * 65,
    -0.05,
    40 - rand() * 340,
    0.2,
    0.04,
    rand() * 9,
  );
function palm(x, z, h) {
  box(0x835049, x, h / 2, z, 0.34, h, 0.35, tube);
  box(0x473c59, x - 1, 0.022, z + 1, 0.34, 0.02, 3, cube, 0, -0.78);
  for (let j = 0; j < 9; j++) {
    let a = j * 0.698,
      r = 1.25,
      shade = pick([0x02865e, 0x00aa78, 0x177459, 0x63bf47]);
    box(
      shade,
      x + sin(a) * r,
      h + 0.4,
      z + cos(a) * r,
      0.96,
      0.24,
      2.8,
      ball,
      0,
      a,
      -0.36,
    );
    box(
      shade,
      x + sin(a) * 3.1,
      h + 0.22,
      z + cos(a) * 3.1,
      0.74,
      0.19,
      2.1,
      ball,
      0,
      a,
      0.72,
    );
  }
}
box(0xffd8bd, 10, 0.007, -110, 7, 0.03, 244);
for (let i = 0; i < 20; i++) {
  let z = 7 - i * 12;
  palm(10, z, 5 + rand() * 4);
  box(white, 12, 0.4, z, 0.14, 0.8, 0.14);
  box(white, 12, 0.72, z - 6, 0.1, 0.1, 12);
  for (let j = 0; j < 3; j++) {
    let u = 17 + rand() * 22,
      v = z - rand() * 10;
    box(white, u, 1, v, 0.1, 2, 0.1);
    box(pick([pink, yellow, 0x23dcdc]), u, 2, v, 3, 0.85, 3, cone);
    box(white, u + 0.8, 0.23, v, 2, 0.18, 0.72);
  }
}
const walls = [],
  names = [
    "LUNA",
    "ARCADE",
    "PALMS",
    "SODA",
    "MOTEL",
    "DISCO",
    "OASIS",
    "TACO",
  ];
for (let i = 0; i < 4; i++)
  for (let j = 0; j < 5; j++) {
    let x = -55 * i,
      z = -55 * j;
    for (let n = 9; n < 48; n += 6) {
      if (j < 4) box(0xffda77, x, 0.006, z - n, 0.14, 0.01, 3);
      if (i < 3) box(0xffda77, x - n, 0.006, z, 3, 0.01, 0.14);
    }
    for (let s of [-1, 1]) {
      if (j < 4) box(white, x + s * 6, 0.004, z - 27.5, 0.12, 0.01, 42);
      if (i < 3) box(white, x - 27.5, 0.004, z + s * 6, 42, 0.01, 0.12);
      for (let n = -5; n <= 5; n += 1.3)
        box(white, x + n, 0.01, z + s * 7, 0.65, 0.01, 2);
    }
    if (i === 3 || j === 4) continue;
    box(0xdac6be, x - 27.5, 0.015, z - 27.5, 42, 0.04, 42);
    walls.push([x - 27.5, z - 27.5]);
    for (let a of [0, 1])
      for (let b of [0, 1]) {
        let X = x - 18 - a * 19,
          Z = z - 18 - b * 19,
          H = i === 0 ? pick([7, 10, 13]) : pick([10, 16, 22, 31]);
        let color = pick([
          0xff876b, 0xfbc457, 0x66dfcf, 0xf59cbd, 0xb39af5, 0xffeed4,
        ]);
        box(color, X, H / 2, Z, 18, H, 18);
        box(white, X, H, Z, 18.6, 0.4, 18.6);
        box(color, X, H + 1, Z, 7, 2, 6);
        for (let k = 1.8; k < H; k += 3) {
          for (let s of [-1, 1]) {
            box(0x315374, X + s * 9, k, Z, 0.1, 1.65, 16);
            box(0x315374, X, k, Z + s * 9, 16, 1.65, 0.1);
            box(white, X + s * 9, k - 0.91, Z, 0.6, 0.16, 18);
            box(white, X, k - 0.91, Z + s * 9, 18, 0.16, 0.6);
            for (let t = -7; t <= 7; t += 3) {
              box(color, X + s * 9.1, k, Z + t, 0.2, 1.8, 0.28);
              box(color, X + t, k, Z + s * 9.1, 0.28, 1.8, 0.2);
            }
          }
        }
        if (!a) {
          sign(names[(j * 2 + b + i) % 8], X + 9.23, 4.65, Z, "#cd2359");
          for (let t = 0; t < 16; t++)
            box(
              t % 2 ? white : pink,
              X + 9.6,
              3.16,
              Z + t - 7.5,
              1.6,
              0.24,
              1,
              cube,
              -0.18,
            );
          palm(X + 10.55, Z - 6, 5 + rand() * 3);
        }
      }
  }
for (let i = 0; i < 65; i++) {
  let h = 10 + rand() * 64,
    x = rand() * 280 - 222,
    z = -247 - rand() * 55;
  box(pick([0x585989, 0x8174ab, 0x416793]), x, h / 2, z, 14, h, 14);
  for (let j = 3; j < h; j += 4) box(0xffcd94, x, j, z + 7, 12, 0.45, 0.2);
}
for (let [geo, list] of batches) {
  let m = new T.InstancedMesh(geo, new T.MeshLambertMaterial(), list.length);
  list.forEach(([mat, c], i) => {
    m.setMatrixAt(i, mat);
    m.setColorAt(i, c);
  });
  scene.add(m);
}
batches.clear();
const round = new T.SphereGeometry(0.5, 32, 24);
function actor(rio) {
  const g = group(),
    body = group(g),
    legs = [],
    eyes = [],
    arms = [];
  const hair = rio ? 0x10122c : 0x230f26,
    coat = rio ? 0x2847db : 0xff3859,
    accent = rio ? 0x24ead5 : yellow,
    skin = rio ? 0xffc898 : 0xffdbb0;
  const oval = (c, x, y, z, w, h, d, a = 0) =>
    shape(body, c, x, y, z, w, h, d, round, a);
  shape(g, ink, 0, 0.05, 0, 1.22, 0.05, 1, ball);
  oval(coat, 0, 0.78, 0, 0.84, 0.83, 0.64);
  oval(white, 0, 0.77, -0.23, 0.36, 0.68, 0.2);
  oval(accent, 0, 0.95, 0.21, 0.79, 0.48, 0.48);
  oval(hair, 0, 1.76, 0.075, 1.73, 1.54, 1.45);
  oval(skin, 0, 1.58, -0.215, 1.49, 1.13, 1.04);
  for (let s of [-1, 1]) {
    oval(skin, 0.71 * s, 1.5, -0.14, 0.24, 0.31, 0.21);
    oval(hair, s * 0.68, 1.85, -0.27, 0.26, 0.68, 0.36, s * 0.21);
    const eye = group(body);
    eye.position.set(s * 0.29, 1.57, -0.7);
    eyes.push(eye);
    if (rio) shape(eye, 0x131224, 0, 0, 0, 0.105, 0.175, 0.07, round);
    else {
      const arch = new T.QuadraticBezierCurve3(
        new T.Vector3(-0.112, -0.015, -0.024),
        new T.Vector3(0, 0.113, -0.05),
        new T.Vector3(0.112, -0.015, -0.024),
      );
      shape(
        eye,
        0x191121,
        0,
        0,
        0,
        1,
        1,
        1,
        new T.TubeGeometry(arch, 14, 0.027, 8, false),
      );
    }
    oval(0xff7281, s * 0.435, 1.432, -0.622, 0.217, 0.124, 0.047);
    if (rio) {
      oval(hair, s * 0.288, 1.744, -0.69, 0.26, 0.066, 0.04, s * 0.35);
      oval(ink, 0.823 * s, 1.64, 0, 0.29, 0.61, 0.62);
      oval(accent, 0.878 * s, 1.64, 0, 0.24, 0.49, 0.49);
      oval(coat, 0.927 * s, 1.64, 0, 0.182, 0.33, 0.33);
    }
    const arm = group(body);
    arm.position.set(s * 0.36, 0.948, 0);
    arms.push(arm);
    arm.rotation.z = s * 0.34;
    shape(arm, coat, 0, -0.16, 0, 0.31, 0.5, 0.37, round);
    shape(arm, accent, 0, -0.314, 0, 0.27, 0.105, 0.29, tube);
    shape(arm, skin, 0, -0.427, 0, 0.244, 0.247, 0.27, round);
    let l = group(g);
    l.position.x = s * 0.19;
    legs.push(l);
    shape(l, ink, 0, 0.39, 0, 0.29, 0.5, 0.36, round);
    shape(l, white, 0, 0.173, -0.066, 0.344, 0.28, 0.56, round);
    shape(l, coat, 0, 0.115, -0.066, 0.35, 0.12, 0.55, round);
  }
  oval(hair, 0, 2.09, -0.28, 1.55, 0.81, 0.92);
  oval(hair, 0.29, 2.025, -0.592, 0.882, 0.343, 0.318, -0.38);
  oval(hair, -0.397, 1.984, -0.54, 0.615, 0.333, 0.264, 0.549);
  if (rio) {
    oval(accent, 0, 1.91, 0.06, 1.8, 1.43, 0.243);
    oval(hair, 0.134, 2.39, -0.27, 0.95, 0.35, 0.63, 0.29);
    oval(0x1cbacb, 0.278, 2.053, -0.731, 0.48, 0.093, 0.066, -0.39);
    oval(ink, -0.015, 1.371, -0.707, 0.164, 0.038, 0.032, 0.16);
  } else {
    oval(hair, -0.874, 2.178, 0.138, 0.83, 0.667, 0.71, -0.68);
    oval(hair, -1.053, 1.979, 0.14, 0.44, 0.65, 0.59, -0.54);
    oval(accent, -0.67, 2.21, -0.01, 0.38, 0.57, 0.59, 0.66);
    for (let j = 0; j < 5; j++) {
      let a = j * PI * 0.4;
      oval(
        yellow,
        -0.665 + 0.096 * sin(a),
        2.18 + 0.096 * cos(a),
        -0.572,
        0.133,
        0.251,
        0.1,
        -a,
      );
    }
    oval(pink, -0.665, 2.18, -0.625, 0.143, 0.143, 0.1);
    oval(ink, 0, 1.377, -0.71, 0.194, 0.131, 0.034);
    oval(0xff547b, 0, 1.35, -0.725, 0.133, 0.066, 0.015);
  }
  // Cross-body courier bag
  shape(body, ink, 0, 0.81, 0.343, 0.112, 0.82, 0.066, cube, -0.84);
  oval(accent, -0.139, 0.698, 0.359, 0.59, 0.427, 0.25);
  oval(white, -0.139, 0.712, 0.483, 0.14, 0.14, 0.036);
  // Give the actors flat fills and a separate ink silhouette around the larger shapes.
  const inkEdge = new T.MeshBasicMaterial({
    color: 0x120d21,
    side: T.BackSide,
  });
  const parts = [];
  g.traverse((node) => {
    if (node.isMesh) parts.push(node);
  });
  for (const part of parts) {
    part.material = new T.MeshBasicMaterial({ color: part.material.color });
    const size = part.scale;
    if (
      Math.min(size.x, size.y, size.z) < 0.18 ||
      part.geometry.type === "TubeGeometry"
    )
      continue;
    const edge = new T.Mesh(part.geometry, inkEdge);
    edge.scale.set(1 + 0.058 / size.x, 1 + 0.058 / size.y, 1 + 0.058 / size.z);
    part.add(edge);
  }
  const head = group(body);
  for (const part of [...body.children]) {
    if (part.position.y > 1.2) head.add(part);
  }
  head.scale.set(1.17, 1.065, 1.08);
  head.position.y = -0.16;
  g.userData = { legs, body, eyes, arms };
  return g;
}
function portrait(hero, index) {
  const studio = new T.Scene(),
    lens = new T.OrthographicCamera(-1.27, 1.27, 1.27, -1.27, 0.1, 10);
  studio.background = new T.Color(index ? 0x51e5da : 0xffae42);
  studio.add(
    hero,
    new T.HemisphereLight(0xffffff, 0xffe6ef, 2.1),
    light.clone(),
  );
  lens.position.set(0, 1.61, -5);
  lens.lookAt(0, 1.61, 0);
  renderer.setSize(180, 180, false);
  renderer.render(studio, lens);
  return renderer.domElement.toDataURL();
}
function auto(color, police = false) {
  let g = group();
  shape(g, 0x373145, 0, 0.04, 0, 2.55, 0.05, 4.9, ball);
  shape(g, color, 0, 0.64, 0, 2.14, 0.76, 4.42);
  shape(g, ink, 0, 1.27, 0.14, 1.84, 0.63, 2.28);
  shape(g, color, 0, 1.62, 0.14, 1.95, 0.14, 2.34);
  for (let s of [-1, 1]) {
    shape(g, color, s * 0.91, 1.27, 0.31, 0.09, 0.65, 0.14);
    for (let t of [-1, 1]) {
      shape(g, ink, s * 1.02, 0.42, t * 1.39, 0.83, 0.3, 0.83, tube, PI / 2);
      shape(
        g,
        0xcac9e2,
        s * 1.18,
        0.42,
        t * 1.39,
        0.45,
        0.05,
        0.45,
        tube,
        PI / 2,
      );
      shape(
        g,
        t > 0 ? 0xc30034 : white,
        s * 0.7,
        0.77,
        t * 2.22,
        0.62,
        0.23,
        0.08,
      );
    }
    if (police)
      shape(g, s > 0 ? pink : 0x0066ff, s * 0.35, 1.82, 0, 0.68, 0.23, 0.38);
    else shape(g, ink, s * 0.77, 1.16, 1.98, 0.09, 0.35, 0.1);
  }
  if (!police) shape(g, color, 0, 1.34, 1.98, 2.34, 0.11, 0.4);
  shape(g, white, 0, 0.58, 2.23, 0.56, 0.22, 0.06);
  return g;
}
let data = { cash: 200, rep: 0, who: 0, stage: 0, deal: 0, win: 0 };
try {
  Object.assign(data, JSON.parse(localStorage.sunsetRun || "{}"));
} catch {}
if (data.stage === 3) data.stage = 2;
function save() {
  try {
    localStorage.sunsetRun = JSON.stringify(data);
  } catch {}
}
const player = group(),
  heroes = [actor(false), actor(true)],
  car = auto(pink),
  cop = auto(0xf7f6ff, true),
  traffic = [];
const portraits = heroes.map(portrait);
resize();
let previous = -1,
  facing = PI;
heroes.forEach((g) => player.add(g));
player.position.set(2.6, 0, -13);
car.position.set(-0.85, 0, -17.3);
for (let i = 0; i < 16; i++) {
  let m = auto(pick([yellow, 0x5ce5cc, white, 0x974eee]));
  let s = i % 2 ? 1 : -1;
  m.position.set(-55 * Math.floor(i / 4) + s * 3, 0, -(i % 4) * 55 - 40);
  m.rotation.y = s > 0 ? 0 : PI;
  traffic.push({ m, s });
}
const ring = new T.Mesh(
  new T.TorusGeometry(2.4, 0.1, 8, 48),
  new T.MeshBasicMaterial({ color: yellow }),
);
ring.rotation.x = PI / 2;
scene.add(ring);
const pin = group();
shape(pin, yellow, 0, 0, 0, 0.94, 1, 0.94, cone, PI);
shape(pin, yellow, 0, 0.65, 0, 0.84, 0.84, 0.84, cube, 0.785);
const menu = el("panel"),
  keys = new Set(),
  P = player.position,
  C = car.position;
let drive = false,
  yaw = 0,
  v = 0,
  heat = 0,
  time = 0,
  until = 0,
  hit = 0,
  goal,
  stageTitle,
  objective;
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
function toast(msg) {
  el("notice").textContent = msg;
  until = time + 3;
}
function panel(title, text, options) {
  keys.clear();
  menu.innerHTML =
    "<small>SOL BAY &nbsp; / &nbsp; SUNSET RUN</small><h2>" +
    title +
    "</h2><p>" +
    text +
    "</p>";
  for (let [name, fn] of options) {
    let b = document.createElement("button");
    b.textContent = name;
    b.onclick = () => {
      menu.close();
      fn();
      save();
    };
    menu.append(b);
  }
  menu.showModal();
}
function mission() {
  let stage = data.stage;
  let jobs = [
    ["First gear", "Get in the pink coupe.", C.x, C.z],
    ["Meet Luna", "Drive to the beach café.", 4, -85],
    [
      "Special delivery",
      data.deal
        ? "Deliver the case to the arcade."
        : "Take the food to the market.",
      -106,
      data.deal ? -140 : -85,
    ],
    ["The getaway", "Lose the patrol. Keep moving!", 0, 0],
    ["Home stretch", "Return to the marina for your cut.", -51, -27],
    ["Free roam", "Meet Luna for another job.", 4, -85],
  ];
  [stageTitle, objective, ...goal] = jobs[stage];
  goal = { x: goal[0], z: goal[1] };
  if (heat > 0) {
    goal = null;
    objective = "Stay clear of the patrol for " + Math.ceil(heat) + "s.";
  }
  ring.visible = pin.visible = !!goal;
  if (goal) {
    ring.position.set(goal.x, 0.09, goal.z);
    pin.position.set(goal.x, 3.6 + 0.27 * sin(time * 3), goal.z);
    pin.rotation.y = time;
  }
  el("label").textContent = heat
    ? "★ WANTED"
    : stage === 5
      ? "CITY LIFE"
      : "MISSION   /   0" +
        (stage === 0 ? 1 : stage === 1 ? 2 : stage === 4 ? 4 : 3);
  el("title").textContent = stageTitle;
  el("job").textContent =
    objective + (goal ? "  •  " + Math.round(dist(P, goal)) + " m" : "");
  if (previous !== data.who) {
    previous = data.who;
    el("face").src = portraits[previous];
  }
  el("name").textContent =
    (data.who ? "RIO" : "KIT") + "   •   REP " + data.rep;
  el("cash").textContent = "$" + data.cash;
  el("heat").textContent = heat ? "★★★" : "";
  el("area").textContent =
    P.x > -30 ? "Palm Beach" : P.z < -110 ? "Neon Heights" : "Sol Marina";
  el("speed").textContent = drive
    ? Math.round(Math.abs(v) * 3.6) + " KM/H"
    : "";
  el("action").textContent = drive ? "Exit" : "Enter car";
  el("hint").textContent =
    goal && dist(P, goal) < 5 && stage !== 0
      ? Math.abs(v) > 4
        ? "Slow down"
        : "[ E ]  " +
          (stage === 4
            ? "Collect payment"
            : stage === 2
              ? "Deliver"
              : "Talk to Luna")
      : !drive && dist(P, C) < 6
        ? "[ E ]  Enter coupe"
        : "";
}
function wanted() {
  heat = 16;
  cop.position.copy(P);
  cop.position.x += sin(yaw) * 18;
  cop.position.z += cos(yaw) * 18;
}
function interact() {
  if (goal && dist(P, goal) < 5 && data.stage !== 0) {
    if (Math.abs(v) > 4) return toast("Stop to interact");
    v = 0;
    if (data.stage === 2) {
      data.stage = data.deal ? 3 : 4;
      if (data.deal) wanted();
      toast(data.deal ? "Ambush! Drive!" : "Food delivered!");
      return;
    }
    if (data.stage === 4) {
      let pay = data.deal ? 650 : 300;
      data.cash += pay;
      data.rep += data.deal ? 2 : 1;
      data.win++;
      data.stage = 5;
      panel(
        "Job complete",
        "You earned $" +
          pay +
          ". Explore the city or return to Luna for another run.",
        [["Keep cruising", () => {}]],
      );
      return;
    }
    panel(
      "Luna • Beach Café",
      "“The market needs lunch. Or take this sealed case to the arcade. The patrol will be on your tail. Your call.”",
      [
        [
          "Food run  •  $300  /  +1 REP",
          () => {
            data.deal = 0;
            data.stage = 2;
          },
        ],
        [
          "Hot cargo  •  $650  /  +2 REP",
          () => {
            data.deal = 1;
            data.stage = 2;
          },
        ],
      ],
    );
  } else if (drive) {
    if (Math.abs(v) > 4) return toast("Slow down to exit");
    for (let s of [1, -1]) {
      let x = C.x + cos(yaw) * 2 * s,
        z = C.z - sin(yaw) * 2 * s;
      if (valid(x, z, 0.5)) {
        drive = false;
        P.set(x, 0, z);
        v = 0;
        return;
      }
    }
  } else if (dist(P, C) < 6) {
    drive = true;
    P.copy(C);
    yaw = car.rotation.y;
    v = 0;
    if (!data.stage) data.stage = 1;
  } else toast("Move closer to your pink coupe");
}
function reset() {
  drive = false;
  v = yaw = heat = 0;
  P.set(2.6, 0, -13);
  C.set(-0.85, 0, -17.3);
  car.rotation.y = 0;
  if (data.stage === 3) data.stage = 2;
}
function garage() {
  let options = [];
  for (let [id, name, cost] of [
    ["engine", "Turbo (+20% speed)", 400],
    ["brakes", "Sport brakes", 250],
  ]) {
    if (!data[id])
      options.push([
        name + " • $" + cost,
        () => {
          if (data.cash < cost) return toast("Earn more cash on a delivery");
          data.cash -= cost;
          data[id] = true;
          toast(name + " installed");
        },
      ]);
  }
  panel(
    "Garage • $" + data.cash,
    "Engine: " +
      (data.engine ? "Turbo" : "Standard") +
      "<br>Brakes: " +
      (data.brakes ? "Sport" : "Standard"),
    [...options, ["Back", pause]],
  );
}
function pause() {
  panel(
    "Cruise controls",
    "W / S move or reverse. A / D turn. Hold Shift to sprint or boost. Space brakes. E interacts or enters and exits your car. Q swaps drivers. Kit runs faster. Rio has a higher top speed. Follow the gold marker on the north-up map. Pink marks your car.<br><br>Jobs completed: " +
      data.win,
    [
      ["Resume", () => {}],
      ["Garage • Upgrades", garage],
      ["Return to beach with car", reset],
      [
        "Restart story",
        () =>
          panel("Start over?", "This clears your cash and reputation.", [
            ["Cancel", () => {}],
            [
              "Start fresh",
              () => {
                data = { cash: 200, rep: 0, who: 0, stage: 0, deal: 0, win: 0 };
                reset();
              },
            ],
          ]),
      ],
    ],
  );
}
onkeydown = (e) => {
  if (menu.open || e.repeat) return;
  keys.add(e.code);
  if (e.code === "Escape") {
    e.preventDefault();
    pause();
  }
  if (e.code === "KeyE") interact();
  if (e.code === "KeyQ") {
    data.who ^= 1;
    toast(data.who ? "Rio • Fast driver" : "Kit • Fast runner");
  }
  save();
};
onkeyup = (e) => keys.delete(e.code);
onblur = () => keys.clear();
function valid(x, z, r) {
  return (
    x >= -171 + r &&
    x <= 40 - r &&
    z >= -227 + r &&
    z <= 7 - r &&
    !walls.some(
      ([a, b]) => Math.abs(x - a) < 18.6 + r && Math.abs(z - b) < 18.6 + r,
    )
  );
}
const map = el("map").getContext("2d");
function radar() {
  map.fillStyle = "#32314a";
  map.fillRect(0, 0, 360, 360);
  map.save();
  map.translate(270, 300);
  map.scale(1.09, 1.09);
  map.fillStyle = "#40b3c1";
  map.fillRect(15, -400, 180, 500);
  map.fillStyle = "#797994";
  for (let i = 0; i < 5; i++) {
    map.fillRect(-172, -55 * i - 6, 179, 12);
    if (i < 4) map.fillRect(-55 * i - 6, -227, 12, 234);
  }
  function dot(p, c, r) {
    map.fillStyle = c;
    map.beginPath();
    map.arc(p.x, p.z, r, 0, 2 * PI);
    map.fill();
  }
  if (!drive) dot(C, "#ff4383", 6);
  if (goal) dot(goal, "#ffcf38", 8);
  if (heat) dot(cop.position, "red", 7);
  map.translate(P.x, P.z);
  map.rotate(-yaw);
  map.beginPath();
  map.moveTo(0, -13);
  map.lineTo(9, 10);
  map.lineTo(0, 6);
  map.lineTo(-9, 10);
  map.closePath();
  map.strokeStyle = inkCSS;
  map.lineWidth = 4;
  map.stroke();
  map.fillStyle = "white";
  map.fill();
  map.restore();
}
const inkCSS = "#19182c";
function update(dt) {
  time += dt;
  let axis = (a, b) => Number(keys.has(a)) - Number(keys.has(b));
  let turn = axis("KeyA", "KeyD") + axis("ArrowLeft", "ArrowRight"),
    gas = axis("KeyW", "KeyS") + axis("ArrowUp", "ArrowDown");
  let boost = keys.has("ShiftLeft") || keys.has("ShiftRight"),
    brake = keys.has("Space");
  let top = drive
    ? (data.who ? 31 : 25) * (data.engine ? 1.2 : 1)
    : data.who
      ? 6
      : 8;
  let target = brake
    ? 0
    : Math.sign(gas) * top * (boost ? 1.42 : 1) * (gas < 0 ? 0.55 : 1);
  v +=
    (target - v) *
    Math.min(
      1,
      dt * (drive ? (brake ? (data.brakes ? 18 : 9) : gas ? 1.55 : 2.4) : 12),
    );
  yaw +=
    turn *
    dt *
    (drive ? Math.min(2.1, Math.abs(v) * 0.52) * Math.sign(v) : 2.65);
  let x = P.x - sin(yaw) * dt * v,
    z = P.z - cos(yaw) * dt * v,
    r = drive ? 1.46 : 0.4;
  if (valid(x, P.z, r)) P.x = x;
  if (valid(P.x, z, r)) P.z = z;
  if (drive) {
    C.copy(P);
    car.rotation.y = yaw;
  }
  facing = T.MathUtils.damp(
    facing,
    Math.abs(v) < 0.1 && !turn ? PI : 0,
    10,
    dt,
  );
  player.rotation.y = yaw + facing;
  player.visible = !drive;
  heroes.forEach((g, i) => {
    g.visible = i === data.who;
    let stride = sin(time * 14) * Math.min(1, Math.abs(v) / 4);
    g.userData.body.position.y =
      Math.abs(stride) * 0.08 + sin(time * 3) * 0.018;
    g.userData.body.rotation.z = sin(time * 2) * 0.025;
    g.userData.eyes.forEach(
      (eye) => (eye.scale.y = time % 3.5 > 3.36 ? 0.1 : 1),
    );
    g.userData.arms.forEach(
      (arm, j) => (arm.rotation.x = stride * (j ? 0.78 : -0.78)),
    );
    g.userData.legs.forEach(
      (l, j) => (l.position.z = stride * (j ? 0.19 : -0.19)),
    );
  });
  for (let { m, s } of traffic) {
    m.position.z -= s * dt * 8;
    if (m.position.z < -230) m.position.z = 10;
    if (m.position.z > 10) m.position.z = -230;
    if (drive && time > hit && dist(m.position, P) < 2.35 && Math.abs(v) > 10) {
      hit = time + 4;
      v *= -0.24;
      if (!heat) wanted();
      toast("Collision • Patrol alerted");
    }
  }
  if (heat) {
    let a = cop.position,
      d = dist(a, P);
    cop.lookAt(P);
    cop.rotateY(PI);
    a.lerp(P, Math.min(1, (dt * 10) / Math.max(0.01, d)));
    heat = Math.max(0, heat - dt);
    if (d < 2) {
      data.cash = Math.max(0, data.cash - 75);
      toast("Caught • $75 fine");
      reset();
      save();
    } else if (!heat) {
      if (data.stage === 3) data.stage = 4;
      toast("Patrol lost");
      save();
    }
  }
  cop.visible = !!heat;
  if (time > until) el("notice").textContent = "";
  let back = drive ? 8.5 : 6.2;
  for (let i = 0.5; i < back; i += 0.3) {
    let cx = P.x + sin(yaw) * i,
      cz = P.z + cos(yaw) * i;
    if (
      walls.some(([a, b]) => Math.abs(cx - a) < 19 && Math.abs(cz - b) < 19)
    ) {
      back = i - 0.35;
      break;
    }
  }
  camera.position.set(
    P.x + sin(yaw) * back,
    drive ? 4.25 : 2.96,
    P.z + cos(yaw) * back,
  );
  camera.lookAt(P.x - sin(yaw) * 5, drive ? 1.33 : 1.12, P.z - cos(yaw) * 5);
  sky.position.copy(camera.position);
  mission();
  radar();
}
let last = performance.now();
function frame(now) {
  let dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!menu.open) {
    update(dt);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}
if (location.hash === "#test")
  window.sim = {
    data,
    P,
    C,
    update,
    interact,
    keys,
    get goal() {
      return goal;
    },
    get drive() {
      return drive;
    },
  };
frame(last);
