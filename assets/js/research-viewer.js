/**
 * Research scene viewer (Home, Research Interests).
 *
 * One WebGL renderer draws one small simulation at a time, beside the list of
 * research interests. The canvas is transparent, so the page shows through:
 * the only ground is a grid that fades out towards its edges, and a plane
 * that catches shadows. Every simulation shares the same camera, lights, grid
 * and materials (the kit below); the simulations themselves are in scenes/,
 * listed by research-scenes.js. What the picture is finished with is in
 * research-post.js, and the sky, the rooms behind the windows and the trees
 * are in research-look.js.
 *
 * - A scene is built when its interest is selected and disposed of when the
 *   next one replaces it; the outgoing frame is cross-faded from a snapshot,
 *   and the new scene is revealed from the ground up behind a scan line.
 * - Daylight in the light theme, moonlight and lit windows in the dark one.
 * - The camera moves in on what each beat of a scene is about (def.views).
 * - Dragging with the left mouse button (or sideways with a finger) turns the
 *   stage like a turntable and tilts the view; a double click puts it back.
 * - Under the stage: a pause button, and a button for each beat.
 * - If frames take too long the picture is simplified, a step at a time.
 * - The loop stops when the stage is off screen or the tab is hidden, and
 *   under prefers-reduced-motion a single still frame is drawn instead.
 */
import * as THREE from '../vendor/three.module.min.js';
import { SCENES } from './research-scenes.js';
import { createPost } from './research-post.js';
import { patch, insert, skyEnvironment, windowPatch, foliagePatch, crownGeometry } from './research-look.js';

const ISO_AZIMUTH = Math.PI / 4;
const ISO_ELEVATION = Math.atan(Math.SQRT1_2);   // true isometric, 35.26 degrees
const VIEW = 9.4;                                // half the height in view, metres
const HOME_AT = [0, 4.3, 0];                     // the middle of the picture, unless a scene says otherwise
const CAMERA_DISTANCE = 46;                      // a long lens: about 23 degrees from top to bottom
const REVEAL = 1.5;                              // a new scene is scanned up from the ground, s
const CAMERA_PACE = 2.4;                         // how fast the camera settles on a view, 1/s
const DRIFT = 0.07;                              // how far the camera sways while nobody turns it, radians
const FADE = 450;                                // cross-fade between scenes, ms
const HOVER_DELAY = 110;                         // dwell before a hovered interest loads, ms
const ORBIT_TURN = Math.PI;                      // a drag across the stage turns it this far
const ORBIT_TILT = 1.1;                          // and a drag down it tilts the view this far
const ELEVATION_MIN = 0.4, ELEVATION_MAX = 1.05; // limits of the tilt, radians
const SUN_AT = [-9, 20, 16], FILL_AT = [14, 6, 3];

const LIGHT = {
    day: {
        sky: '#ffffff', ground: '#d6d0c4', hemi: 0.75, sun: '#ffeccf', sunI: 2.65, fill: '#dbe6ff', fillI: 0.4, shadow: 0.24, grid: 0.9,
        around: 0.55, glow: 0.16, threshold: 1.6, occlusion: 0.95, contact: 0.3, exposure: 1
    },
    night: {
        sky: '#93a6d6', ground: '#4a3a30', hemi: 0.36, sun: '#b9ccff', sunI: 0.85, fill: '#ffb27a', fillI: 0.34, shadow: 0.5, grid: 0.9,
        around: 1, glow: 0.8, threshold: 0.62, occlusion: 1.25, contact: 0.6, exposure: 1.12
    }
};

// What the picture gives up when frames take too long, a step at a time
const QUALITY = [
    { ratio: 2, occlusion: true, samples: 4 },
    { ratio: 1.25, occlusion: true, samples: 4 },
    { ratio: 1, occlusion: false, samples: 2 }
];
const SLOW_FRAME = 30;                           // average that calls for a step down, ms

// The shared materials. c: colour, or [day, night]; e / ei: emissive colour
// and intensity, as [day, night]; r: roughness; m: metalness; room: a room is
// seen behind it; leaves: a crown of leaves, which moves in the wind.
const LIBRARY = {
    wall: { c: '#f4f1ea', r: 0.9 },
    wallAlt: { c: '#e2e6eb', r: 0.85 },
    stone: { c: '#cbc2b3', r: 0.95 },
    brick: { c: '#b4735a', r: 0.95 },
    asphalt: { c: '#565b63', r: 1 },
    gravel: { c: '#c3b9a7', r: 1 },
    vest: { c: '#dbe64a', r: 0.8 },
    concrete: { c: '#c9c6bf', r: 0.95 },
    coping: { c: '#fcfbf8', r: 0.8 },
    roof: { c: '#a4a9b0', r: 0.9 },
    paving: { c: '#dcd8d0', r: 0.95 },
    metal: { c: '#cdd3d9', r: 0.5, m: 0.2 },
    steel: { c: '#8c96a3', r: 0.55, m: 0.25 },
    dark: { c: '#2f3946', r: 0.6 },
    rubber: { c: '#1f242c', r: 0.9 },
    glass: { c: ['#86c0ea', '#1c2b4b'], r: 0.08, m: 0.5, room: true },
    glassLit: { c: ['#86c0ea', '#8a7350'], e: ['#000000', '#ffb866'], ei: [0, 1], r: 0.08, m: 0.5, room: true },
    timber: { c: '#c89f72', r: 0.8 },
    yellow: { c: '#f0b429', r: 0.6 },
    white: { c: '#ffffff', r: 0.6 },
    sand: { c: '#d9c79c', r: 1 },
    leaf: { c: '#6aa84f', r: 0.95 },
    leafDark: { c: '#3f7f3c', r: 0.95 },
    foliage: { c: ['#78b356', '#5f9450'], r: 0.9, leaves: true },
    foliageDark: { c: ['#4d8f45', '#3d7540'], r: 0.9, leaves: true },
    trunk: { c: '#7b5638', r: 0.95 },
    solar: { c: '#1d3a63', r: 0.3, m: 0.3 },
    accent: { c: 'accent', r: 0.6 },
    signal: { c: 'signal', r: 0.6 }
};

const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x);

/** Thin boxes between pairs of points, merged into one geometry. */
function barsGeometry(segments, thickness) {
    const base = new THREE.BoxGeometry(1, 1, 1);
    const bp = base.attributes.position, bn = base.attributes.normal, bi = base.index;
    const count = segments.length;
    const position = new Float32Array(count * 72), normal = new Float32Array(count * 72);
    const index = new (count * 24 > 65535 ? Uint32Array : Uint16Array)(count * 36);
    const a = new THREE.Vector3(), b = new THREE.Vector3(), dir = new THREE.Vector3(), v = new THREE.Vector3();
    const q = new THREE.Quaternion(), m = new THREE.Matrix4(), scale = new THREE.Vector3();
    const Z = new THREE.Vector3(0, 0, 1);
    segments.forEach((s, i) => {
        a.set(s[0], s[1], s[2]);
        b.set(s[3], s[4], s[5]);
        dir.subVectors(b, a);
        const length = dir.length() || 1e-6;
        q.setFromUnitVectors(Z, dir.divideScalar(length));
        const t = s[6] || thickness;
        m.compose(a.add(b).multiplyScalar(0.5), q, scale.set(t, t, length));
        for (let j = 0; j < 24; j++) {
            v.fromBufferAttribute(bp, j).applyMatrix4(m).toArray(position, i * 72 + j * 3);
            v.fromBufferAttribute(bn, j).applyQuaternion(q).toArray(normal, i * 72 + j * 3);
        }
        for (let j = 0; j < 36; j++) index[i * 36 + j] = bi.getX(j) + i * 24;
    });
    base.dispose();
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
    geometry.setIndex(new THREE.BufferAttribute(index, 1));
    return geometry;
}

/**
 * @param {HTMLElement} stage - element the viewer fills
 * @param {{key: string, link: HTMLElement}[]} topics - one per interest; key names a scene
 * @returns {{select: Function, seek: Function, orbit: Function, destroy: Function}|null} null without WebGL
 */
export function createResearchViewer(stage, topics) {
    const canvas = document.createElement('canvas');
    canvas.className = 'model-canvas';
    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
    } catch (err) {
        return null;
    }

    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.debug.checkShaderErrors = false;        // asking for them holds up the page
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.localClippingEnabled = true;
    // Whatever is above this plane has not been revealed yet
    const reveal = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1000);
    renderer.clippingPlanes = [reveal];
    const post = createPost(renderer);

    // The outgoing scene's last frame, faded out over the incoming one
    const snapshot = document.createElement('canvas');
    snapshot.className = 'model-canvas model-snapshot';
    const snapshot2d = snapshot.getContext('2d');
    stage.append(canvas, snapshot);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(23, 1, 12, 130);

    const hemi = new THREE.HemisphereLight();
    const sun = new THREE.DirectionalLight();
    sun.position.fromArray(SUN_AT);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(coarse ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 70 });
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
    const fill = new THREE.DirectionalLight();
    fill.position.fromArray(FILL_AT);
    scene.add(hemi, sun, fill);

    // ---- Shared geometry ---------------------------------------------------
    const shared = g => ((g.userData.shared = true), g);
    const GEO = {
        box: shared(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)),          // origin at the base
        cyl: shared(new THREE.CylinderGeometry(1, 1, 1, 24).translate(0, 0.5, 0)),
        sphere: shared(new THREE.SphereGeometry(1, 20, 14)),
        disc: shared(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2)),
        blob: shared(new THREE.IcosahedronGeometry(1, 1)),
        dome: shared(new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2)),
        capsule: shared(new THREE.CapsuleGeometry(0.2, 0.75, 4, 12).translate(0, 0.575, 0))
    };
    // Panes of glass: the same box, with a number that furnishes the room behind it
    const PANES = Array.from({ length: 9 }, (_, n) => {
        const pane = GEO.box.clone();
        pane.userData = { shared: true, box: true };
        pane.setAttribute('aSeed', new THREE.BufferAttribute(new Float32Array(24).fill((n + 1) / 10), 1));
        return pane;
    });
    GEO.box.userData.box = true;
    // A tree's leaves (about 3.4 m tall, on its trunk), and a round bush of radius 1
    GEO.crown = shared(crownGeometry([[0, 2.1, 0, 1.0], [0.55, 1.75, 0.3, 0.74], [-0.5, 1.7, -0.25, 0.78], [0.1, 2.75, -0.1, 0.68]], 300, 0.13));
    GEO.bush = shared(crownGeometry([[0, 0, 0, 1]], 170, 0.2));
    GEO.edges = shared(new THREE.EdgesGeometry(GEO.box));
    GEO.wire = shared(new THREE.WireframeGeometry(GEO.box));

    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = glowCanvas.height = 64;
    const g2d = glowCanvas.getContext('2d');
    const gradient = g2d.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.18, 'rgba(255,255,255,0.42)');
    gradient.addColorStop(0.45, 'rgba(255,255,255,0.1)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    g2d.fillStyle = gradient;
    g2d.fillRect(0, 0, 64, 64);
    const glowTexture = new THREE.CanvasTexture(glowCanvas);
    glowTexture.colorSpace = THREE.SRGBColorSpace;

    // ---- Ground: a grid that fades out, and a plane that only shows shadows -
    const gridMaterial = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
            uColor: { value: new THREE.Vector3(0.8, 0.8, 0.8) },
            uOpacity: { value: 1 },
            uCell: { value: 1.5 },
            uWidth: { value: 1 },
            uAccent: { value: new THREE.Color() },
            uRipple: { value: 0 },
            uRippleAlpha: { value: 0 }
        },
        vertexShader: `
            varying vec2 vGround;
            void main() {
                vec4 world = modelMatrix * vec4(position, 1.0);
                vGround = world.xz;
                gl_Position = projectionMatrix * viewMatrix * world;
            }`,
        fragmentShader: `
            uniform vec3 uColor;
            uniform float uOpacity;
            uniform float uCell;
            uniform float uWidth;
            uniform vec3 uAccent;
            uniform float uRipple;
            uniform float uRippleAlpha;
            varying vec2 vGround;
            void main() {
                vec2 cell = vGround / uCell;
                vec2 nearest = abs(fract(cell - 0.5) - 0.5) / (fwidth(cell) * uWidth);
                float line = 1.0 - smoothstep(0.35, 1.15, min(nearest.x, nearest.y));
                float far = length(vGround), fade = 1.0 - smoothstep(4.5, 9.8, far);
                // A ripple of the interest's colour runs out along the lines when a beat begins
                float ripple = uRippleAlpha * exp(-pow((far - uRipple) * 0.9, 2.0));
                gl_FragColor = vec4(mix(uColor, uAccent, min(ripple, 1.0)), line * fade * (fade * uOpacity + ripple));
            }`
    });
    const gridMesh = new THREE.Mesh(new THREE.PlaneGeometry(26, 26).rotateX(-Math.PI / 2), gridMaterial);
    gridMesh.renderOrder = -2;

    const shadowMaterial = new THREE.ShadowMaterial({ opacity: 0.2 });
    shadowMaterial.onBeforeCompile = shader => {
        shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\nvarying vec2 vGround;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGround = (modelMatrix * vec4(transformed, 1.0)).xz;');
        shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', '#include <common>\nvarying vec2 vGround;')
            .replace('#include <tonemapping_fragment>', 'gl_FragColor.a *= 1.0 - smoothstep(6.5, 10.0, length(vGround));\n#include <tonemapping_fragment>');
    };
    const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(26, 26).rotateX(-Math.PI / 2), shadowMaterial);
    shadowMesh.position.y = 0.004;
    shadowMesh.receiveShadow = true;
    shadowMesh.renderOrder = -1;
    scene.add(gridMesh, shadowMesh);

    // ---- Theme ---------------------------------------------------------------
    let night = false;
    const vars = { accent: '#2148c0', signal: '#e8590c', ok: '#0b7a5f', ink: '#101b2b', grid: '#c5ccd5' };
    const tmpColor = new THREE.Color();

    function readTheme() {
        night = document.documentElement.getAttribute('data-theme') === 'dark';
        const css = getComputedStyle(stage);
        const read = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
        vars.signal = read('--signal', vars.signal);
        vars.ok = read('--success-color', vars.ok);
        vars.ink = read('--text-primary', vars.ink);
        vars.grid = read('--model-grid', vars.grid);
        const link = current && topics[current.index].link;
        if (link) vars.accent = getComputedStyle(link).getPropertyValue('--accent').trim() || vars.accent;
    }

    const resolve = spec => {
        const value = Array.isArray(spec) ? spec[night ? 1 : 0] : spec;
        return vars[value] || value;
    };

    function paint(material) {
        const theme = material.userData.theme;
        if (theme.c) material.color.set(resolve(theme.c));
        if (theme.e) material.emissive.set(resolve(theme.e));
        if (theme.ei) material.emissiveIntensity = theme.ei[night ? 1 : 0];
        if (theme.o) material.opacity = theme.o[night ? 1 : 0];
        if (theme.nightOnly) material.visible = night;
        if (theme.glow) material.blending = night ? THREE.AdditiveBlending : THREE.NormalBlending;
    }

    const wind = { value: 0 };
    const sway = foliagePatch(wind);
    /** What a theme asks of a material besides its colours. */
    function dress(material) {
        const theme = material.userData.theme;
        if (theme.room) patch(material, 'room', windowPatch);
        if (theme.leaves) {
            material.vertexColors = true;
            material.side = THREE.DoubleSide;
            patch(material, 'leaves', sway);
        }
        return material;
    }

    const library = {};
    function libraryMaterial(name) {
        if (!library[name]) {
            const def = LIBRARY[name];
            if (!def) throw new Error(`Unknown material: ${name}`);
            library[name] = new THREE.MeshStandardMaterial({ roughness: def.r ?? 0.8, metalness: def.m ?? 0 });
            library[name].userData.theme = def;
            paint(dress(library[name]));
        }
        return library[name];
    }

    const skies = {};
    function applyTheme() {
        readTheme();
        const light = night ? LIGHT.night : LIGHT.day;
        hemi.color.set(light.sky);
        hemi.groundColor.set(light.ground);
        hemi.intensity = light.hemi;
        sun.color.set(light.sun);
        sun.intensity = light.sunI;
        fill.color.set(light.fill);
        fill.intensity = light.fillI;
        shadowMaterial.opacity = light.shadow;
        const sky = night ? 'night' : 'day';
        if (!skies[sky]) skies[sky] = skyEnvironment(renderer, night);
        scene.environment = skies[sky].texture;
        scene.environmentIntensity = light.around;
        Object.assign(post.look, { glow: light.glow, threshold: light.threshold, open: light.occlusion, ground: light.contact, exposure: light.exposure });
        tmpColor.set(vars.grid);
        gridMaterial.uniforms.uColor.value.set(tmpColor.r, tmpColor.g, tmpColor.b);
        gridMaterial.uniforms.uOpacity.value = light.grid;
        Object.values(library).forEach(paint);
        if (current) {
            current.themed.forEach(paint);
            current.themeListeners.forEach(fn => fn(night));
        }
    }

    /**
     * Make a material fade out towards the edge of the stage, as the grid
     * does: what drives in along a road appears from nothing, not from the
     * edge of the canvas.
     */
    function fadeAtEdge(material) {
        material.transparent = true;
        material.userData.edge = true;
        return patch(material, 'edge', shader => {
            insert(shader, 'vertexShader', 'common', 'varying vec2 vStage;');
            insert(shader, 'vertexShader', 'begin_vertex', 'vStage = (modelMatrix * vec4(transformed, 1.0)).xz;');
            insert(shader, 'fragmentShader', 'common', 'varying vec2 vStage;');
            insert(shader, 'fragmentShader', 'opaque_fragment', 'gl_FragColor.a *= 1.0 - smoothstep(7.8, 9.4, length(vStage));\nif (gl_FragColor.a < 0.004) discard;');
        });
    }

    // ---- The kit a scene is built with -------------------------------------
    function createKit(state) {
        const { root } = state;
        const own = resource => (state.owned.push(resource), resource);
        const themed = (material, theme) => {
            material.userData.theme = theme;
            paint(dress(material));
            state.themed.push(material);
            return own(material);
        };
        const mat = (name, extra) => {
            if (name.isMaterial) return name;
            if (!extra) return libraryMaterial(name);
            const def = LIBRARY[name];
            return themed(new THREE.MeshStandardMaterial({ roughness: def.r ?? 0.8, metalness: def.m ?? 0, ...extra }), def);
        };
        const place = (parent, object, x, y, z) => {
            object.position.set(x, y, z);
            (parent || root).add(object);
            return object;
        };
        const mesh = (parent, geometry, material, x, y, z) => {
            const m = new THREE.Mesh(geometry, mat(material));
            m.castShadow = m.receiveShadow = !!m.material.isMeshStandardMaterial && (!m.material.transparent || !!m.material.userData.edge);
            return place(parent, m, x, y, z);
        };
        const glowMaterials = {};
        const edgeMaterials = {};

        const kit = {
            THREE,
            root,
            GEO,
            mat,
            own,
            get night() { return night; },
            /** Colour of a spec ('accent', 'signal', '#hex' or [day, night]) in the current theme. */
            color: (spec, target = new THREE.Color()) => target.set(resolve(spec)),
            onTheme(fn) { state.themeListeners.push(fn); fn(night); },
            /** Where an object is, in the scene's own space (what label.at and lines expect). */
            local: (object, target = new THREE.Vector3()) => root.worldToLocal(object.getWorldPosition(target)),
            /** A shared material's twin that fades out at the edge of the stage. */
            edge: name => edgeMaterials[name] || (edgeMaterials[name] = fadeAtEdge(mat(name, {}))),
            /** The same fade, for a material of the scene's own. */
            fade: fadeAtEdge,
            /** Add a change to a material's shader: patch(material, key, change). */
            patch,
            /** Name the beats of the scene, [[from, to, 'Name · what it shows'], ...]: they become the buttons under the stage. */
            beats(list) { state.beats = list; },
            /** A material of the scene's own: spec is its colour, theme extras as in LIBRARY. */
            standard: (spec, props = {}, theme = {}) => themed(new THREE.MeshStandardMaterial({ roughness: 0.8, ...props }), { c: spec, ...theme }),
            /** Unlit, for overlays: paths, pulses, holograms. glow: additive at night. */
            basic: (spec, props = {}, theme = {}) => themed(new THREE.MeshBasicMaterial(props), { c: spec, ...theme }),
            lineMaterial: (spec, props = {}, theme = {}) => themed(new THREE.LineBasicMaterial(props), { c: spec, ...theme }),
            group: (parent, x = 0, y = 0, z = 0) => place(parent, new THREE.Group(), x, y, z),
            /** Box standing on (x, y, z): y is its base. */
            box(parent, material, w, h, d, x = 0, y = 0, z = 0) {
                const m = mesh(parent, GEO.box, material, x, y, z);
                if (m.material.userData.theme && m.material.userData.theme.room) m.geometry = PANES[state.panes++ % PANES.length];
                m.scale.set(w, h, d);
                return m;
            },
            /** Upright cylinder standing on (x, y, z). */
            cyl(parent, material, r, h, x = 0, y = 0, z = 0) {
                const m = mesh(parent, GEO.cyl, material, x, y, z);
                m.scale.set(r, h, r);
                return m;
            },
            sphere(parent, material, r, x = 0, y = 0, z = 0) {
                const m = mesh(parent, GEO.sphere, material, x, y, z);
                m.scale.setScalar(r);
                return m;
            },
            /** Mesh with a geometry of the scene's own. */
            mesh: (parent, geometry, material, x = 0, y = 0, z = 0) => mesh(parent, geometry, material, x, y, z),
            /** Struts between points, [ax, ay, az, bx, by, bz, thickness?], as one mesh. */
            bars: (parent, material, thickness, segments) => mesh(parent, barsGeometry(segments, thickness), material, 0, 0, 0),
            /** Line segments from a flat list of points, two per segment. */
            lines(parent, material, points) {
                const geometry = new THREE.BufferGeometry();
                geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
                const l = new THREE.LineSegments(geometry, material);
                (parent || root).add(l);
                return l;
            },
            /** Night only: a soft halo around a light. */
            glow(parent, x, y, z, size, spec = '#ffc56b', opacity = 0.9) {
                const key = `${spec}|${opacity}`;
                const material = glowMaterials[key] || (glowMaterials[key] = themed(new THREE.SpriteMaterial({
                    map: glowTexture, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity
                }), { c: spec, nightOnly: true }));
                const sprite = new THREE.Sprite(material);
                sprite.scale.set(size, size, 1);
                return place(parent, sprite, x, y, z);
            },
            /** Night only: a pool of light on the ground. */
            pool(parent, x, z, radius, spec = '#ffc56b', opacity = 0.5) {
                const key = `pool|${spec}|${opacity}`;
                const material = glowMaterials[key] || (glowMaterials[key] = themed(new THREE.MeshBasicMaterial({
                    map: glowTexture, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity
                }), { c: spec, nightOnly: true }));
                const m = new THREE.Mesh(GEO.disc, material);
                m.scale.setScalar(radius);
                return place(parent, m, x, 0.03, z);
            },
            /**
             * A tag pinned to a point of the scene. kind: '' (chip with a
             * leader), 'mini', 'query', or 'caption' (which the stylesheet
             * holds at the foot of the stage, wherever its point is).
             */
            label(title = '', text = '', kind = '') {
                const el = document.createElement('div');
                el.className = `scene-tag${kind ? ` scene-tag--${kind}` : ''}`;
                const head = document.createElement('b');
                const body = document.createElement('span');
                el.append(head, body);
                state.layer.appendChild(el);
                const label = {
                    el, position: new THREE.Vector3(), alpha: -1, title: null, text: null, x: NaN, y: NaN, half: 0, tall: 0, shift: 0,
                    set(newTitle, newText = '') {
                        if (newTitle !== label.title) {
                            // Width is measured again only when the text changes length
                            if (!label.title || newTitle.length !== label.title.length) label.half = 0;
                            head.textContent = label.title = newTitle;
                        }
                        if (newText !== label.text) {
                            if (label.text === null || newText.length !== label.text.length) label.half = 0;
                            body.textContent = label.text = newText;
                            body.hidden = !newText;
                        }
                        return label;
                    },
                    at(x, y, z) {
                        label.position.set(x, y, z);
                        return label;
                    },
                    show(alpha) {
                        const a = clamp01(alpha);
                        if (Math.abs(a - label.alpha) > 0.004) {
                            label.alpha = a;
                            el.style.opacity = a.toFixed(3);
                            el.style.visibility = a > 0.01 ? 'visible' : 'hidden';
                        }
                        return label;
                    },
                    tone(name) {
                        if (el.dataset.tone !== name) el.dataset.tone = name;
                        return label;
                    }
                };
                label.leader = !kind;
                state.labels.push(label);
                return label.set(title, text).show(0);
            }
        };
        return kit;
    }

    // ---- Scenes --------------------------------------------------------------
    let current = null;      // { index, def, root, update, start, layer, labels, owned, themed, themeListeners }
    let clock = 0;           // seconds of animation played
    let frozen = null;       // scene time held by seek()
    let fadeStarted = -Infinity;
    let pending = 0;
    let revealed = 1;        // how much of the current scene has been scanned in, 0 to 1
    let rippleAt = -10;      // when the last ripple set out

    function disposeScene(state) {
        scene.remove(state.root);
        state.root.traverse(object => {
            if (object.geometry && !object.geometry.userData.shared) object.geometry.dispose();
        });
        state.owned.forEach(resource => resource.dispose && resource.dispose());
        const layer = state.layer;
        layer.classList.add('is-leaving');
        window.setTimeout(() => layer.remove(), FADE + 80);
    }

    function swap(index) {
        const topic = topics[index];
        const def = SCENES[topic.key] || SCENES[Object.keys(SCENES)[0]];
        const fade = reduced.matches ? 0 : FADE;

        if (current) {
            if (fade && width && current.ready) {
                // Keep what is on screen: the current frame, plus what is
                // left of an earlier snapshot if a fade is still running
                const k = clamp01((performance.now() - fadeStarted) / FADE);
                draw();
                if (k < 1) {
                    snapshot2d.globalCompositeOperation = 'destination-in';
                    snapshot2d.fillStyle = `rgba(0,0,0,${1 - k})`;
                    snapshot2d.fillRect(0, 0, snapshot.width, snapshot.height);
                    snapshot2d.globalCompositeOperation = 'lighter';
                    snapshot2d.globalAlpha = k;
                } else {
                    snapshot.width = canvas.width;
                    snapshot.height = canvas.height;
                }
                snapshot2d.drawImage(canvas, 0, 0, snapshot.width, snapshot.height);
                snapshot2d.globalAlpha = 1;
                snapshot2d.globalCompositeOperation = 'source-over';
            }
            disposeScene(current);
            current = null;
        }

        const layer = document.createElement('div');
        layer.className = 'model-tags';
        layer.style.setProperty('--accent', topic.link.style.getPropertyValue('--accent'));
        stage.appendChild(layer);
        const state = {
            index, def, layer, root: new THREE.Group(), start: clock,
            labels: [], owned: [], themed: [], themeListeners: [], beats: [], beat: -1, panes: 0, held: null, update: null
        };
        current = state;
        // Each simulation opens in the view it is composed for
        orbit.yaw = orbit.toYaw = orbit.pitch = orbit.toPitch = 0;
        if (orbit.drag) Object.assign(orbit.drag, { yaw: 0, pitch: 0, x: orbit.drag.lastX, y: orbit.drag.lastY });
        readTheme();
        Object.values(library).forEach(paint);
        state.update = def.build(createKit(state));
        scene.add(state.root);
        listBeats(state);
        // The camera comes in from a little way off and to one side
        shot.jump(viewAt(state, 0));
        if (!reduced.matches && frozen === null) shot.offset(-0.26, 0.9);
        revealed = frozen === null && !reduced.matches ? 0 : 1;
        stage.setAttribute('aria-label', `3D simulation. ${def.alt}`);

        // The outgoing frame stays up while the new scene's shaders compile,
        // which most browsers do without holding up the page
        canvas.style.transition = snapshot.style.transition = 'none';
        canvas.style.opacity = '0';
        snapshot.style.opacity = '1';
        state.root.scale.setScalar(def.scale || 1);
        state.root.updateMatrixWorld(true);
        state.update(0);
        const begin = () => {
            if (current === state && !state.ready) present(state);
        };
        state.present = begin;
        if (frozen !== null) begin();
        else post.compile(scene, camera).then(begin, begin);
    }

    /** Show a scene that has been built. */
    function present(state) {
        const fade = reduced.matches ? 0 : FADE;
        state.ready = true;
        state.start = rippleAt = clock;
        canvas.style.opacity = fade ? '0' : '1';
        snapshot.style.opacity = fade ? '1' : '0';
        draw();
        if (fade) {
            fadeStarted = performance.now();
            void canvas.offsetWidth;
            canvas.style.transition = snapshot.style.transition = `opacity ${fade}ms linear`;
            canvas.style.opacity = '1';
            snapshot.style.opacity = '0';
        }
        wake();
    }

    /**
     * Show the simulation of one interest.
     * @param {number} index - position in topics
     * @param {boolean} [immediate] - skip the hover dwell
     */
    function select(index, immediate) {
        window.clearTimeout(pending);
        if (!topics[index] || (current && current.index === index)) return;
        if (immediate || !current) swap(index);
        else pending = window.setTimeout(() => swap(index), HOVER_DELAY);
    }

    // ---- Camera: isometric, with a little parallax from the pointer, and
    // turned about the middle of the stage by dragging ------------------------
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const orbit = { yaw: 0, pitch: 0, toYaw: 0, toPitch: 0, drag: null };
    const turned = (from, cos, sin, target) => target.set(from[0] * cos + from[2] * sin, from[1], -from[0] * sin + from[2] * cos);

    /**
     * The view a scene is seen in at a moment of its loop: the last entry of
     * def.views, [[from, { at, zoom, yaw, pitch }], ...], that has begun. at
     * is the point of the stage in the middle of the picture; yaw and pitch
     * are in degrees from the isometric view. A scene that somebody has
     * turned is shown whole, in its first view.
     */
    function viewAt(state, t) {
        const views = state.def.views || [[0, {}]];
        let view = views[0][1];
        const turnedByHand = Math.abs(orbit.toYaw) + Math.abs(orbit.toPitch) > 0.03;
        if (!turnedByHand) views.forEach(([from, v]) => { if (t >= from) view = v; });
        const [x, y, z] = view.at || HOME_AT, rad = Math.PI / 180;
        return [x, y, z, Math.log(view.zoom || 1), (view.yaw || 0) * rad, (view.pitch || 0) * rad];
    }

    /** The camera's own movement: a critically damped spring towards the view of the moment. */
    const shot = {
        now: [...HOME_AT, 0, 0, 0], speed: [0, 0, 0, 0, 0, 0],
        jump(view) {
            shot.now = view.slice();
            shot.speed.fill(0);
        },
        offset(yaw, zoom) {
            shot.now[4] += yaw;
            shot.now[3] += Math.log(zoom);
        },
        follow(view, dt) {
            const decay = Math.exp(-CAMERA_PACE * dt);
            let moving = 0;
            view.forEach((to, n) => {
                const away = shot.now[n] - to, push = (shot.speed[n] + CAMERA_PACE * away) * dt;
                shot.speed[n] = (shot.speed[n] - CAMERA_PACE * push) * decay;
                shot.now[n] = to + (away + push) * decay;
                moving += Math.abs(shot.now[n] - to);
            });
            return moving > 0.004;
        }
    };
    let drift = 0;                                   // 0 to 1: how much the camera sways
    const focus = new THREE.Vector3();

    function placeCamera() {
        const [x, y, z, zoomed, yaw, pitch] = shot.now;
        const azimuth = ISO_AZIMUTH + yaw + orbit.yaw + pointer.x * 0.12 + drift * DRIFT * Math.sin(clock * 0.32);
        const elevation = Math.max(ELEVATION_MIN, Math.min(ELEVATION_MAX, ISO_ELEVATION + pitch + orbit.pitch)) - pointer.y * 0.05 + drift * 0.02 * Math.sin(clock * 0.23);
        focus.set(x, y, z);
        camera.position.set(
            x + CAMERA_DISTANCE * Math.sin(azimuth) * Math.cos(elevation),
            y + CAMERA_DISTANCE * Math.sin(elevation),
            z + CAMERA_DISTANCE * Math.cos(azimuth) * Math.cos(elevation)
        );
        camera.lookAt(focus);
        camera.updateMatrixWorld();
        // The lights turn with the view, as over a model on a turntable: the
        // faces in view are always the lit ones
        const cos = Math.cos(orbit.yaw + yaw), sin = Math.sin(orbit.yaw + yaw);
        turned(SUN_AT, cos, sin, sun.position);
        turned(FILL_AT, cos, sin, fill.position);
        // A scene that stands off the middle of the stage swings away from
        // the camera as it turns: def.reach widens the view to keep it in
        const reach = (current && current.def.reach) || 0;
        const zoom = Math.exp(zoomed) / (1 + (reach * (1 - cos)) / 2);
        if (Math.abs(zoom - camera.zoom) > 1e-5) {
            camera.zoom = zoom;
            camera.updateProjectionMatrix();
        }
    }

    function onDragStart(event) {
        if (orbit.drag || (event.pointerType === 'mouse' && event.button !== 0)) return;
        orbit.drag = {
            id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY,
            yaw: orbit.toYaw, pitch: orbit.toPitch, touch: event.pointerType === 'touch'
        };
        stage.style.cursor = 'grabbing';
        // A finger may still scroll the page (touch-action: pan-y); a mouse must not select text
        if (!orbit.drag.touch) {
            event.preventDefault();
            stage.setPointerCapture(event.pointerId);
        }
    }
    function onDragMove(event) {
        const drag = orbit.drag;
        if (!drag || event.pointerId !== drag.id) return;
        drag.lastX = event.clientX;
        drag.lastY = event.clientY;
        orbit.toYaw = drag.yaw - ((event.clientX - drag.x) / (width || 1)) * ORBIT_TURN;
        if (!drag.touch) {
            const tilt = drag.pitch + ((event.clientY - drag.y) / (height || 1)) * ORBIT_TILT;
            orbit.toPitch = Math.max(ELEVATION_MIN - ISO_ELEVATION, Math.min(ELEVATION_MAX - ISO_ELEVATION, tilt));
        }
        wake();
    }
    function onDragEnd(event) {
        if (!orbit.drag || event.pointerId !== orbit.drag.id) return;
        orbit.drag = null;
        stage.style.cursor = 'grab';
    }
    function onDragReset() {
        // Back the short way round
        orbit.yaw = Math.atan2(Math.sin(orbit.yaw), Math.cos(orbit.yaw));
        orbit.toYaw = orbit.toPitch = 0;
        wake();
    }
    stage.style.cursor = 'grab';
    stage.style.touchAction = 'pan-y';
    stage.addEventListener('pointerdown', onDragStart);
    stage.addEventListener('pointermove', onDragMove);
    stage.addEventListener('pointerup', onDragEnd);
    stage.addEventListener('pointercancel', onDragEnd);
    stage.addEventListener('dblclick', onDragReset);

    const host = stage.closest('.interests-layout') || stage;
    function onPointerMove(event) {
        if (event.pointerType !== 'mouse' || reduced.matches || orbit.drag) return;
        const box = stage.getBoundingClientRect();
        pointer.tx = Math.max(-1, Math.min(1, (event.clientX - (box.left + box.width / 2)) / box.width));
        pointer.ty = Math.max(-1, Math.min(1, (event.clientY - (box.top + box.height / 2)) / box.height));
        wake();
    }
    function onPointerLeave() {
        pointer.tx = pointer.ty = 0;
    }
    host.addEventListener('pointermove', onPointerMove);
    host.addEventListener('pointerleave', onPointerLeave);

    // ---- Drawing ---------------------------------------------------------------
    let width = 0, height = 0;
    const projected = new THREE.Vector3();

    function draw() {
        if (!width || (current && !current.ready)) return;
        placeCamera();
        if (current) {
            const still = reduced.matches;
            const t = sceneTime();
            current.root.scale.setScalar(current.def.scale || 1);
            current.root.updateMatrixWorld(true);
            current.update(t);
            trackBeat(t, still);

            // The scan line that reveals a new scene, and the ripple a beat sends out
            const rise = revealed * revealed * (3 - 2 * revealed);
            reveal.constant = revealed < 1 ? -0.1 + rise * (current.def.height || 11) : 1000;
            Object.assign(post.look, { scan: revealed < 1 ? Math.min(1, (1 - revealed) * 5) : 0, scanAt: reveal.constant });
            post.look.edge = 0.03 + 0.09 * clamp01(shot.now[3] / 0.4);
            post.look.scanColor.set(vars.accent).multiplyScalar(night ? 1.5 : 1);
            shadowMaterial.opacity = (night ? LIGHT.night : LIGHT.day).shadow * rise;
            const running = (clock - rippleAt) / 1.7, ripples = gridMaterial.uniforms;
            ripples.uAccent.value.set(vars.accent);
            ripples.uRipple.value = 1.5 + 9 * running;
            ripples.uRippleAlpha.value = !still && frozen === null && running < 1 ? (night ? 0.8 : 0.7) * (1 - running) : 0;
            wind.value = still ? 0 : clock;

            current.labels.forEach(label => {
                if (label.alpha <= 0.01) return;
                projected.copy(label.position).applyMatrix4(current.root.matrixWorld).project(camera);
                const x = Math.round((projected.x * 0.5 + 0.5) * width * 2) / 2;
                // Keep the tag inside the stage; its leader stays on the point
                if (!label.half) {
                    label.half = label.el.offsetWidth / 2;
                    label.tall = label.el.offsetHeight + (label.leader ? 17 : 2);
                }
                const y = Math.max(label.tall, Math.min(height * 0.93, Math.round((-projected.y * 0.5 + 0.5) * height * 2) / 2));
                const shift = Math.round(Math.max(label.half + 2 - x, Math.min(0, width - label.half - 2 - x)));
                if (shift !== label.shift) {
                    label.shift = shift;
                    label.el.style.setProperty('--shift', `${shift}px`);
                }
                if (x !== label.x || y !== label.y) {
                    label.x = x;
                    label.y = y;
                    label.el.style.transform = `translate(${x}px, ${y}px)`;
                }
            });
        }
        post.render(scene, camera);
    }

    /** The moment of its loop the current scene is at. */
    function sceneTime() {
        const { def, held, start } = current;
        const t = frozen !== null ? frozen : reduced.matches ? held ?? def.poster : clock - start;
        return ((t % def.duration) + def.duration) % def.duration;
    }

    // ---- The beats, as buttons under the stage: the one that plays fills up,
    // and any of them can be gone to ----------------------------------------
    const bar = document.createElement('div');
    bar.className = 'model-beats';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Steps of this simulation');
    const playButton = document.createElement('button');
    playButton.type = 'button';
    playButton.className = 'model-play';
    let playing = true;
    function setPlaying(on) {
        playing = on;
        playButton.classList.toggle('is-paused', !on);
        playButton.setAttribute('aria-label', on ? 'Pause the simulation' : 'Play the simulation');
        playButton.title = on ? 'Pause' : 'Play';
        wake();
    }
    playButton.addEventListener('click', () => setPlaying(!playing));
    stage.after(bar);

    function listBeats(state) {
        state.buttons = state.beats.map(([from, to, text]) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'model-beat';
            button.append(Object.assign(document.createElement('i'), { ariaHidden: 'true' }), text.split(' · ')[0]);
            button.addEventListener('click', () => {
                state.start = clock - from - 0.02;
                state.held = from + (to - from) * 0.6;
                wake();
                if (!raf) draw();
            });
            return button;
        });
        bar.style.setProperty('--accent', topics[state.index].link.style.getPropertyValue('--accent'));
        bar.replaceChildren(playButton, ...state.buttons);
    }

    function trackBeat(t, still) {
        const at = current.beats.findIndex(([from, to]) => t >= from && t < to);
        if (at !== current.beat) {
            current.buttons.forEach((button, n) => {
                button.classList.toggle('is-current', n === at);
                if (n === at) button.setAttribute('aria-current', 'step');
                else button.removeAttribute('aria-current');
                button.style.removeProperty('--done');
            });
            if (at >= 0 && current.beat !== at) rippleAt = clock;
            current.beat = at;
            current.done = -1;
        }
        if (at < 0) return;
        const [from, to] = current.beats[at], done = still ? 100 : Math.round((100 * (t - from)) / (to - from));
        if (done !== current.done) current.buttons[at].style.setProperty('--done', `${(current.done = done)}%`);
    }

    function resize() {
        const w = stage.clientWidth, h = stage.clientHeight;
        if (!w || !h) return;
        width = w;
        height = h;
        const ratio = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2, QUALITY[level].ratio);
        renderer.setPixelRatio(ratio);
        renderer.setSize(w, h, false);
        post.setSize(canvas.width, canvas.height);
        gridMaterial.uniforms.uWidth.value = Math.max(1, ratio * 0.75);
        const aspect = w / h;
        const half = aspect >= 1 ? VIEW : VIEW / aspect;
        camera.fov = (2 * Math.atan(half / CAMERA_DISTANCE) * 180) / Math.PI;
        camera.aspect = aspect;
        camera.updateProjectionMatrix();
        if (!raf) draw();
    }

    // ---- Quality: frames that keep taking too long make the picture simpler --
    let level = coarse ? 1 : 0, slow = 0, counted = 0;
    if (level) post.setQuality(QUALITY[level]);
    function pace(ms) {
        // The first moments of a scene, when its shaders compile, do not count
        if (revealed < 1 || ms > 250 || level === QUALITY.length - 1) return;
        slow += ms;
        if (++counted < 60) return;
        if (slow / counted > SLOW_FRAME) {
            post.setQuality(QUALITY[++level]);
            resize();
        }
        slow = counted = 0;
    }

    // ---- The loop: runs only while the stage can be seen --------------------
    let raf = 0, last = 0, onScreen = false, destroyed = false;
    const canRun = () => onScreen && !document.hidden && !destroyed;

    function frame(now) {
        raf = 0;
        if (!canRun()) return;
        pace(now - last);
        const dt = Math.min((now - last) / 1000, 0.1);
        last = now;
        const still = reduced.matches || frozen !== null || !playing;
        if (!still) clock += dt;
        if (current && !current.ready) {
            // Nothing to draw yet: present() goes on from here
            return;
        }
        revealed = still ? 1 : Math.min(1, revealed + dt / REVEAL);
        let travelling = false;
        if (current) {
            const view = viewAt(current, sceneTime());
            if (reduced.matches || frozen !== null) shot.jump(view);
            else travelling = shot.follow(view, dt);
        }
        const sways = still || Math.abs(orbit.toYaw) + Math.abs(orbit.toPitch) > 0.03 ? 0 : 1;
        if (playing) drift += (sways - drift) * (1 - Math.exp(-dt * 1.2));
        const ease = 1 - Math.exp(-dt * 5);
        pointer.x += (pointer.tx - pointer.x) * ease;
        pointer.y += (pointer.ty - pointer.y) * ease;
        const follow = 1 - Math.exp(-dt * 16);
        orbit.yaw += (orbit.toYaw - orbit.yaw) * follow;
        orbit.pitch += (orbit.toPitch - orbit.pitch) * follow;
        draw();
        const settling = travelling || !!orbit.drag || Math.abs(pointer.tx - pointer.x) + Math.abs(pointer.ty - pointer.y) > 0.002
            || Math.abs(orbit.toYaw - orbit.yaw) + Math.abs(orbit.toPitch - orbit.pitch) > 0.0005;
        // A still frame needs no loop once the camera has come to rest
        if (!still || settling) raf = requestAnimationFrame(frame);
    }

    function wake() {
        if (raf || !canRun()) return;
        last = performance.now();
        raf = requestAnimationFrame(frame);
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);
    const visibilityObserver = new IntersectionObserver(entries => {
        onScreen = entries[entries.length - 1].isIntersecting;
        wake();
    }, { rootMargin: '80px' });
    visibilityObserver.observe(stage);
    const themeObserver = new MutationObserver(() => {
        applyTheme();
        if (!raf) draw();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const onVisibility = () => wake();
    const onMotionChange = () => {
        pointer.tx = pointer.ty = 0;
        if (!raf) draw();
        wake();
    };
    document.addEventListener('visibilitychange', onVisibility);
    reduced.addEventListener('change', onMotionChange);

    // A lost context comes back empty: build the scene again. Some graphics
    // drivers lose it under load, so it comes back with the simplest picture
    canvas.addEventListener('webglcontextlost', event => event.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => {
        // The skies were drawn on the graphics card, and went with it
        Object.keys(skies).forEach(name => {
            skies[name].dispose();
            delete skies[name];
        });
        level = QUALITY.length - 1;
        post.setQuality(QUALITY[level]);
        applyTheme();
        resize();
        if (!current) return;
        const index = current.index;
        disposeScene(current);
        current = null;
        swap(index);
    });

    setPlaying(true);
    applyTheme();
    resize();

    return {
        select,
        /** Hold the current scene at one moment of its loop (null resumes). */
        seek(t) {
            frozen = t;
            if (current && !current.ready) current.present();
            if (current && t !== null) {
                revealed = 1;
                drift = 0;
                shot.jump(viewAt(current, sceneTime()));
            }
            draw();
            wake();
        },
        /** Turn the stage and tilt the view, in degrees from the view a scene opens in. */
        orbit(yaw = 0, pitch = 0) {
            orbit.yaw = orbit.toYaw = (yaw * Math.PI) / 180;
            orbit.pitch = orbit.toPitch = Math.max(ELEVATION_MIN - ISO_ELEVATION, Math.min(ELEVATION_MAX - ISO_ELEVATION, (pitch * Math.PI) / 180));
            if (current && frozen !== null) shot.jump(viewAt(current, sceneTime()));
            draw();
            wake();
        },
        destroy() {
            destroyed = true;
            cancelAnimationFrame(raf);
            window.clearTimeout(pending);
            resizeObserver.disconnect();
            visibilityObserver.disconnect();
            themeObserver.disconnect();
            document.removeEventListener('visibilitychange', onVisibility);
            reduced.removeEventListener('change', onMotionChange);
            host.removeEventListener('pointermove', onPointerMove);
            host.removeEventListener('pointerleave', onPointerLeave);
            stage.removeEventListener('pointerdown', onDragStart);
            stage.removeEventListener('pointermove', onDragMove);
            stage.removeEventListener('pointerup', onDragEnd);
            stage.removeEventListener('pointercancel', onDragEnd);
            stage.removeEventListener('dblclick', onDragReset);
            stage.style.cursor = stage.style.touchAction = '';
            if (current) disposeScene(current);
            [...Object.values(GEO), ...PANES].forEach(g => g.dispose());
            Object.values(skies).forEach(sky => sky.dispose());
            post.dispose();
            bar.remove();
            Object.values(library).forEach(m => m.dispose());
            [gridMesh, shadowMesh].forEach(m => {
                m.geometry.dispose();
                m.material.dispose();
            });
            glowTexture.dispose();
            renderer.dispose();
            canvas.remove();
            snapshot.remove();
        }
    };
}
