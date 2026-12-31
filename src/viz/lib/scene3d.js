// Sets up a three.js scene inside a stage.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

export { THREE };

/** views: { start: { from: [x,y,z], at: [x,y,z], label? }, ... }. "start" is required. */
export function scene3d(stage, views, { fov = 32 } = {}) {
  const host = stage.scene;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const labels = new CSS2DRenderer();
  labels.domElement.className = 'labels';
  host.append(renderer.domElement, labels.domElement);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#ffffff', '#c4ccd4', 2.4));
  const sun = new THREE.DirectionalLight('#ffffff', 1.5);
  sun.position.set(4, 9, 6);
  scene.add(sun);

  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 200);
  camera.position.set(...views.start.from);
  const orbit = new OrbitControls(camera, renderer.domElement);
  orbit.target.set(...(views.start.at ?? [0, 0, 0]));
  orbit.enableZoom = orbit.enablePan = false; // the page scrolls, the drawing turns
  renderer.domElement.style.touchAction = 'pan-y';
  orbit.update();
  orbit.addEventListener('change', () => stage.redraw());

  new ResizeObserver(([e]) => {
    const { width: w, height: h } = e.contentRect;
    if (!w || !h) return;
    renderer.setSize(w, h);
    labels.setSize(w, h);
    camera.aspect = w / h;
    // Keep the same width in view on narrow screens.
    const k = Math.max(1, 1.7 / camera.aspect);
    camera.fov = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(fov / 2)) * k));
    camera.updateProjectionMatrix();
    stage.redraw();
  }).observe(host);

  let move = null;
  stage.camera = {
    views,
    get busy() { return !!move; },
    go(id) {
      const v = views[id];
      if (!v) return;
      move = {
        p0: camera.position.clone(), p1: new THREE.Vector3(...v.from),
        t0: orbit.target.clone(), t1: new THREE.Vector3(...(v.at ?? [0, 0, 0])), start: performance.now(),
      };
      stage.redraw();
    },
    step(now) {
      if (!move) return false;
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const k = still ? 1 : Math.min(1, Math.max(0, (now - move.start) / 1400)), e = k * k * (3 - 2 * k);
      // Swing round the target rather than cutting through the drawing.
      const a = new THREE.Spherical().setFromVector3(move.p0.clone().sub(move.t0));
      const b = new THREE.Spherical().setFromVector3(move.p1.clone().sub(move.t1));
      let turn = b.theta - a.theta;
      if (turn > Math.PI) turn -= 2 * Math.PI;
      if (turn < -Math.PI) turn += 2 * Math.PI;
      orbit.target.lerpVectors(move.t0, move.t1, e);
      camera.position.setFromSpherical(new THREE.Spherical(
        a.radius + (b.radius - a.radius) * e, a.phi + (b.phi - a.phi) * e, a.theta + turn * e,
      )).add(orbit.target);
      camera.lookAt(orbit.target);
      if (k === 1) { move = null; orbit.update(); }
      return true;
    },
  };
  stage.render = () => { stage.before?.(); renderer.render(scene, camera); labels.render(scene, camera); };

  return {
    scene, camera,

    /** Text that always faces the reader. Move it with .position. */
    label(text, x = 0, y = 0, z = 0, className = '') {
      const e = document.createElement('div');
      e.className = `label ${className}`;
      e.textContent = text;
      const o = new CSS2DObject(e);
      o.position.set(x, y, z);
      scene.add(o);
      return o;
    },

    /** A line with a real width in pixels. Call .set([[x,y,z], ...]) to shape it. */
    line(color, width = 3, opacity = 1) {
      const material = new LineMaterial({ color, linewidth: width, transparent: opacity < 1, opacity });
      const line = new Line2(new LineGeometry(), material);
      line.frustumCulled = false;
      line.visible = false;
      scene.add(line);
      let count = 0;
      line.set = (pts) => {
        line.visible = pts.length > 1;
        if (!line.visible) return;
        if (pts.length !== count) {
          count = pts.length;
          line.geometry.dispose();
          line.geometry = new LineGeometry();
          line.geometry.setPositions(pts.flat());
          return;
        }
        const buffer = line.geometry.attributes.instanceStart.data; // same size: update in place
        for (let i = 0; i + 1 < pts.length; i++) {
          buffer.array.set(pts[i], i * 6);
          buffer.array.set(pts[i + 1], i * 6 + 3);
        }
        buffer.needsUpdate = true;
      };
      return line;
    },

    mesh(geometry, color, { opacity = 1, side = THREE.FrontSide } = {}) {
      const m = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({
        color, transparent: opacity < 1, opacity, side, depthWrite: opacity === 1,
      }));
      scene.add(m);
      return m;
    },

    /** Many copies of one shape, for carriers and arrows. .put(i, x, y, z, scale) moves one. */
    many(geometry, color, count, opacity = 1) {
      const m = new THREE.InstancedMesh(geometry, new THREE.MeshLambertMaterial({ color, transparent: opacity < 1, opacity }), count);
      m.frustumCulled = false;
      const mat = new THREE.Matrix4();
      m.put = (i, x, y, z, s = 1) => { mat.makeScale(s, s, s).setPosition(x, y, z); m.setMatrixAt(i, mat); };
      m.done = () => { m.instanceMatrix.needsUpdate = true; };
      scene.add(m);
      return m;
    },

    /** Arrows that point anywhere. .put(i, from, vector) places one, .clear() hides the rest, then .done(). */
    arrows(color, count, size = 1) {
      const shafts = this.many(new THREE.CylinderGeometry(0.022, 0.022, 1, 8).translate(0, 0.5, 0), color, count);
      const tips = this.many(new THREE.ConeGeometry(0.07, 0.18, 12).translate(0, 0.09, 0), color, count);
      const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), pos = new THREE.Vector3(), scale = new THREE.Vector3(), mat = new THREE.Matrix4();
      const all = {
        put(i, from, v) {
          const L = Math.hypot(...v), k = L < 0.02 ? 1e-4 : size * Math.min(1, L / 0.3), shaft = Math.max(1e-4, L - 0.18 * k);
          dir.set(...v); if (L < 1e-9) dir.copy(up); else dir.divideScalar(L);
          q.setFromUnitVectors(up, dir); pos.set(...from);
          shafts.setMatrixAt(i, mat.compose(pos, q, scale.set(k, L < 0.02 ? 1e-4 : shaft, k)));
          tips.setMatrixAt(i, mat.compose(pos.addScaledVector(dir, shaft), q, scale.setScalar(k)));
        },
        clear(from = 0) { for (let i = from; i < count; i++) all.put(i, [0, 0, 0], [0, 0, 0]); all.done(); },
        done() { shafts.done(); tips.done(); },
      };
      return all;
    },
  };
}

/** A grid surface: f(i, j) returns [x, y, z] for 0 <= i <= n, 0 <= j <= m. */
export function gridSurface(n, m) {
  const geometry = new THREE.BufferGeometry();
  const pos = new Float32Array((n + 1) * (m + 1) * 3), index = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const a = i * (m + 1) + j, b = a + m + 1;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
  geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geometry.setIndex(index);
  geometry.shape = (f, color) => {
    let c = geometry.attributes.color;
    if (color && !c) geometry.setAttribute('color', c = new THREE.BufferAttribute(new Float32Array(pos.length), 3));
    for (let i = 0, k = 0; i <= n; i++)
      for (let j = 0; j <= m; j++, k += 3) {
        const v = f(i, j);
        pos[k] = v[0]; pos[k + 1] = v[1]; pos[k + 2] = v[2];
        if (color) c.array.set(color(v, i, j), k);
      }
    geometry.attributes.position.needsUpdate = true;
    if (c) c.needsUpdate = true;
    geometry.computeVertexNormals();
  };
  return geometry;
}

/** Light-to-dark blue for a value between 0 and 1. */
const LOW = new THREE.Color('#dfe7f7'), HIGH = new THREE.Color('#1c46b4'), MIX = new THREE.Color();
export const blues = (t) => MIX.lerpColors(LOW, HIGH, Math.max(0, Math.min(1, t))).toArray();
