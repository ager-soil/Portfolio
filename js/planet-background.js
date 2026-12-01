/* Interactive 3D Earth background — Three.js r128 (uses the existing CDN import). */
(() => {
  "use strict";
  const canvas = document.getElementById("bg-canvas");
  if (!canvas || !window.THREE) return;

  const THREE = window.THREE;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !coarsePointer,
      powerPreference: "low-power"
    });
  } catch (error) {
    console.warn("3D planet background could not initialize.", error);
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 8.2);

  const dprLimit = coarsePointer ? 1.25 : 1.65;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprLimit));
  renderer.setClearColor(0x000000, 0);

  const planetGroup = new THREE.Group();
  scene.add(planetGroup);

  // A small procedural map keeps the planet self-contained (no external image request).
  const mapCanvas = document.createElement("canvas");
  mapCanvas.width = 2048;
  mapCanvas.height = 1024;
  const map = mapCanvas.getContext("2d");
  const ocean = map.createLinearGradient(0, 0, 0, 1024);
  ocean.addColorStop(0, "#071c27");
  ocean.addColorStop(0.48, "#0b3440");
  ocean.addColorStop(1, "#061923");
  map.fillStyle = ocean;
  map.fillRect(0, 0, 2048, 1024);

  // Subtle ocean illumination and longitude texture.
  for (let i = 0; i < 24; i++) {
    const x = i * 88;
    map.strokeStyle = "rgba(80,220,211,0.055)";
    map.lineWidth = 2;
    map.beginPath(); map.moveTo(x, 0); map.lineTo(x, 1024); map.stroke();
  }

  const continents = [
    [[170,180],[230,105],[340,85],[430,145],[470,235],[420,300],[390,390],[315,430],[275,360],[220,330],[180,250]],
    [[390,440],[455,475],[485,570],[455,680],[420,790],[365,735],[345,630],[360,530]],
    [[820,150],[910,105],[1010,125],[1060,190],[1030,245],[950,255],[900,220]],
    [[900,270],[1010,260],[1080,340],[1050,455],[990,555],[920,520],[870,420],[850,330]],
    [[1070,175],[1180,125],[1320,150],[1400,230],[1350,310],[1240,325],[1150,275]],
    [[1210,365],[1300,350],[1370,430],[1340,560],[1270,650],[1210,565],[1180,465]],
    [[1370,185],[1470,150],[1580,190],[1640,270],[1580,330],[1480,300],[1410,260]],
    [[1510,430],[1600,410],[1670,480],[1630,600],[1550,650],[1490,560]],
    [[1740,650],[1800,620],[1840,680],[1800,730],[1750,710]]
  ];
  continents.forEach((points, index) => {
    map.beginPath();
    points.forEach(([x,y], i) => i ? map.lineTo(x,y) : map.moveTo(x,y));
    map.closePath();
    const land = map.createLinearGradient(0, 100, 0, 850);
    land.addColorStop(0, "#8bcf73");
    land.addColorStop(0.5, "#4e9c67");
    land.addColorStop(1, "#236b58");
    map.fillStyle = land;
    map.shadowColor = "rgba(102,255,174,0.34)";
    map.shadowBlur = 20;
    map.fill();
    map.shadowBlur = 0;
    map.strokeStyle = "rgba(178,255,190,0.42)";
    map.lineWidth = 4;
    map.stroke();
  });

  // Fine latitude lines on the map texture.
  map.strokeStyle = "rgba(128,235,230,0.13)";
  map.lineWidth = 2;
  for (let y = 80; y < 1024; y += 86) {
    map.beginPath(); map.moveTo(0,y); map.lineTo(2048,y); map.stroke();
  }

  const earthTexture = new THREE.CanvasTexture(mapCanvas);
  earthTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(1.72, 96, 72),
    new THREE.MeshPhongMaterial({
      map: earthTexture,
      shininess: 24,
      specular: new THREE.Color("#5ed9ce")
    })
  );
  planetGroup.add(earth);

  // Atmospheric rim.
  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.82, 64, 64),
    new THREE.MeshBasicMaterial({
      color: 0x45e7c2,
      transparent: true,
      opacity: 0.16,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending
    })
  );
  planetGroup.add(atmosphere);

  // Delicate longitude/latitude wireframe.
  const grid = new THREE.Mesh(
    new THREE.SphereGeometry(1.735, 28, 18),
    new THREE.MeshBasicMaterial({
      color: 0x8af8e4,
      wireframe: true,
      transparent: true,
      opacity: 0.105
    })
  );
  planetGroup.add(grid);

  // Network nodes and links placed over the globe surface.
  const nodePositions = [];
  const nodeCount = 46;
  for (let i = 0; i < nodeCount; i++) {
    const y = 1 - (i / (nodeCount - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const angle = Math.PI * (3 - Math.sqrt(5)) * i;
    nodePositions.push(new THREE.Vector3(
      Math.cos(angle) * radius * 1.748,
      y * 1.748,
      Math.sin(angle) * radius * 1.748
    ));
  }
  const nodeGeometry = new THREE.BufferGeometry().setFromPoints(nodePositions);
  const nodeCloud = new THREE.Points(
    nodeGeometry,
    new THREE.PointsMaterial({
      color: 0x9dffe9,
      size: 0.035,
      transparent: true,
      opacity: 0.9,
      sizeAttenuation: true
    })
  );
  planetGroup.add(nodeCloud);

  const linkVertices = [];
  nodePositions.forEach((point, index) => {
    let nearest = -1;
    let nearestDistance = Infinity;
    nodePositions.forEach((candidate, otherIndex) => {
      if (otherIndex === index) return;
      const distance = point.distanceTo(candidate);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = otherIndex;
      }
    });
    if (nearest > index) {
      linkVertices.push(point.x, point.y, point.z);
      linkVertices.push(nodePositions[nearest].x, nodePositions[nearest].y, nodePositions[nearest].z);
    }
  });
  const linksGeometry = new THREE.BufferGeometry();
  linksGeometry.setAttribute("position", new THREE.Float32BufferAttribute(linkVertices, 3));
  planetGroup.add(new THREE.LineSegments(
    linksGeometry,
    new THREE.LineBasicMaterial({
      color: 0x4be8d1,
      transparent: true,
      opacity: 0.22
    })
  ));

  // Deep-space starfield: deterministic point positions, low draw-call overhead.
  const starPositions = [];
  for (let i = 0; i < 520; i++) {
    starPositions.push(
      (Math.random() - 0.5) * 34,
      (Math.random() - 0.5) * 20,
      -4 - Math.random() * 24
    );
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute("position", new THREE.Float32BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({
    color: 0xb8e9dc, size: 0.025, transparent: true, opacity: 0.62,
    sizeAttenuation: true
  }));
  scene.add(stars);

  // Satellite in a tilted orbit, with small solar panels and tracking beacons.
  const satelliteOrbit = new THREE.Group();
  satelliteOrbit.rotation.set(1.08, 0.28, -0.32);
  planetGroup.add(satelliteOrbit);

  const satellite = new THREE.Group();
  satellite.position.set(2.45, 0, 0);
  satellite.rotation.z = 0.18;
  satelliteOrbit.add(satellite);

  const satelliteBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.18, 0.2),
    new THREE.MeshStandardMaterial({ color: 0xb8c9c1, metalness: 0.78, roughness: 0.28, emissive: 0x183d37 })
  );
  satellite.add(satelliteBody);
  const panelMaterial = new THREE.MeshBasicMaterial({ color: 0x4a9d9b, wireframe: true });
  [-1, 1].forEach(side => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.025, 0.19), panelMaterial);
    panel.position.x = side * 0.31;
    satellite.add(panel);
  });
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x9dffe9 })
  );
  beacon.position.set(0, 0.13, 0);
  satellite.add(beacon);

  const trackingBeacons = [];
  [0.25, 2.55, 4.55].forEach((angle, index) => {
    const marker = new THREE.Mesh(
      new THREE.SphereGeometry(index === 0 ? 0.045 : 0.028, 12, 12),
      new THREE.MeshBasicMaterial({
        color: index === 0 ? 0xc7f36b : 0x62e8d1,
        transparent: true,
        opacity: 0.9
      })
    );
    marker.position.set(Math.cos(angle) * 1.77, Math.sin(angle) * 1.77, 0.08);
    planetGroup.add(marker);
    trackingBeacons.push(marker);
  });

  const ambient = new THREE.AmbientLight(0x8dbbb0, 1.0);
  scene.add(ambient);
  const keyLight = new THREE.DirectionalLight(0xc8ffe7, 2.0);
  keyLight.position.set(-3, 2, 5);
  scene.add(keyLight);
  const rimLight = new THREE.PointLight(0x20d8c1, 1.8, 12);
  rimLight.position.set(3, -1, -3);
  scene.add(rimLight);

  // A thin orbital ellipse adds depth without competing with the page.
  const orbit = new THREE.Mesh(
    new THREE.TorusGeometry(2.08, 0.008, 8, 180),
    new THREE.MeshBasicMaterial({
      color: 0x6debd4,
      transparent: true,
      opacity: 0.42
    })
  );
  orbit.rotation.set(1.12, 0.18, -0.28);
  planetGroup.add(orbit);

  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const onPointerMove = event => {
    pointer.targetX = (event.clientX / window.innerWidth - 0.5) * 0.72;
    pointer.targetY = (event.clientY / window.innerHeight - 0.5) * 0.42;
  };
  if (!coarsePointer) window.addEventListener("pointermove", onPointerMove, { passive: true });

  let width = 1;
  let height = 1;
  const resize = () => {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = width < 700 ? 9.8 : 8.2;
    camera.updateProjectionMatrix();
    planetGroup.position.x = width < 700 ? 1.05 : Math.min(2.35, width * 0.0021);
    planetGroup.position.y = width < 700 ? 0.65 : 0.08;
    const scale = width < 700 ? 0.72 : Math.min(1, width / 1250);
    planetGroup.scale.setScalar(scale);
  };
  window.addEventListener("resize", resize, { passive: true });
  resize();

  let animationId = 0;
  let visible = !document.hidden;
  const clock = new THREE.Clock();

  const render = () => {
    if (!visible) return;
    const delta = Math.min(clock.getDelta(), 0.05);
    if (!reducedMotion) {
      planetGroup.rotation.y += delta * 0.075;
      planetGroup.rotation.x += (pointer.y * 0.12 - planetGroup.rotation.x) * 0.025;
      planetGroup.rotation.y += (pointer.x * 0.025) * 0.025;
      pointer.x += (pointer.targetX - pointer.x) * 0.035;
      pointer.y += (pointer.targetY - pointer.y) * 0.035;
      orbit.rotation.z += delta * 0.025;
      satelliteOrbit.rotation.y += delta * 0.19;
      satellite.rotation.y += delta * 0.35;
      stars.rotation.y += delta * 0.0008;
    }
    renderer.render(scene, camera);
    animationId = window.requestAnimationFrame(render);
  };

  const start = () => {
    if (animationId || !visible) return;
    clock.start();
    animationId = window.requestAnimationFrame(render);
  };
  const stop = () => {
    if (animationId) window.cancelAnimationFrame(animationId);
    animationId = 0;
  };
  document.addEventListener("visibilitychange", () => {
    visible = !document.hidden;
    if (visible) start();
    else stop();
  });
  start();
})();
