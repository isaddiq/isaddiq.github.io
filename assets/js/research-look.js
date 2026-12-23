/**
 * How the research simulations look, apart from what they show: the sky that
 * glass and metal reflect, rooms behind the windows, and leafy crowns for the
 * trees. Used by research-viewer.js.
 */
import * as THREE from '../vendor/three.module.min.js';

// ---- Patches ---------------------------------------------------------------------

/**
 * Add a change to a material's shader. Patches add up, and are part of the
 * key by which three.js shares programs, so that two materials with different
 * patches never end up with the same program.
 */
export function patch(material, key, change) {
    const patches = material.userData.patches || (material.userData.patches = []);
    if (patches.some(p => p.key === key)) return material;
    patches.push({ key, change });
    material.onBeforeCompile = shader => patches.forEach(p => p.change(shader));
    material.customProgramCacheKey = () => patches.map(p => p.key).join('|');
    material.needsUpdate = true;
    return material;
}

/** Insert code after an #include of a shader stage: insert(shader, 'vertexShader', 'common', code). */
export function insert(shader, stage, chunk, code) {
    shader[stage] = shader[stage].replace(`#include <${chunk}>`, `#include <${chunk}>\n${code}`);
}

// ---- The sky: seen only in reflections, and as the light from all around ---------

const SKY = {
    day: { zenith: [0.42, 0.62, 0.95], horizon: [1.05, 1.03, 0.98], ground: [0.52, 0.48, 0.42], disc: [9, 8.2, 6.8], size: 0.985 },
    night: { zenith: [0.035, 0.05, 0.11], horizon: [0.2, 0.22, 0.34], ground: [0.06, 0.055, 0.06], disc: [3.2, 3.6, 4.6], size: 0.985 }
};

/** The environment map of a theme: a graded sky with its sun or moon. */
export function skyEnvironment(renderer, night) {
    const sky = night ? SKY.night : SKY.day;
    const vector = v => ({ value: new THREE.Vector3(...v) });
    const material = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
            uZenith: vector(sky.zenith), uHorizon: vector(sky.horizon), uGround: vector(sky.ground), uDisc: vector(sky.disc),
            uSize: { value: sky.size }, uAt: { value: new THREE.Vector3(-0.35, 0.6, 0.72).normalize() }
        },
        vertexShader: `
            varying vec3 vDir;
            void main() {
                vDir = position;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }`,
        fragmentShader: `
            uniform vec3 uZenith, uHorizon, uGround, uDisc, uAt;
            uniform float uSize;
            varying vec3 vDir;
            void main() {
                vec3 d = normalize(vDir);
                vec3 c = d.y > 0.0 ? mix(uHorizon, uZenith, pow(d.y, 0.55)) : mix(uHorizon * 0.8, uGround, smoothstep(0.0, 0.25, -d.y));
                // Two banks of cloud, so that glass has something to reflect
                float bank = smoothstep(0.35, 0.8, sin(d.x * 5.0 + d.y * 3.0) * sin(d.z * 4.0 - d.y * 6.0)) * smoothstep(0.05, 0.3, d.y);
                c += uHorizon * 0.35 * bank;
                c += uDisc * smoothstep(uSize, 1.0, dot(d, uAt));
                gl_FragColor = vec4(c, 1.0);
            }`
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), material);
    const scene = new THREE.Scene();
    scene.add(mesh);
    const generator = new THREE.PMREMGenerator(renderer);
    const target = generator.fromScene(scene, 0.02, 0.1, 50);
    generator.dispose();
    mesh.geometry.dispose();
    material.dispose();
    return target;
}

// ---- Rooms behind the windows ----------------------------------------------------

/**
 * Interior mapping: the front and back of a glass box show a room behind it,
 * found by following the line of sight into the pane. It costs no geometry,
 * and shifts with the view as a real room does. The box carries aSeed, which
 * picks the room's paint, furniture and blinds. For the unit box that stands
 * on its base.
 */
export function windowPatch(shader) {
    insert(shader, 'vertexShader', 'common', `
        attribute float aSeed;
        varying vec3 vPane, vPaneRay, vPaneNormal, vPaneSize;
        varying float vSeed;`);
    insert(shader, 'vertexShader', 'begin_vertex', `
        vPaneSize = max(vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz)), vec3(1e-4));
        vPane = (position - vec3(0.0, 0.5, 0.0)) * vPaneSize;
        vPaneRay = vPane - ((inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz - vec3(0.0, 0.5, 0.0)) * vPaneSize;
        vPaneNormal = normal;
        vSeed = aSeed;`);
    insert(shader, 'fragmentShader', 'common', `
        varying vec3 vPane, vPaneRay, vPaneNormal, vPaneSize;
        varying float vSeed;
        float roomHash(float n) { return fract(sin(vSeed * 91.7 + n * 47.3) * 4375.85); }
        /** The room at this pixel: rgb is its colour in its own light; a is 0 where the box is not a pane. */
        vec4 paneRoom() {
            bool alongX = abs(vPaneNormal.z) > 0.5;
            bool isPane = alongX ? vPaneSize.x > vPaneSize.z : (abs(vPaneNormal.x) > 0.5 && vPaneSize.z > vPaneSize.x);
            if (!isPane) return vec4(0.0);
            float side = alongX ? sign(vPaneNormal.z) : sign(vPaneNormal.x);
            vec2 p = alongX ? vec2(vPane.x * side, vPane.y) : vec2(-vPane.z * side, vPane.y);
            vec3 r = alongX ? vec3(vPaneRay.x * side, vPaneRay.y, -vPaneRay.z * side) : vec3(-vPaneRay.z * side, vPaneRay.y, -vPaneRay.x * side);
            r = normalize(vec3(r.xy, max(r.z, 1e-3)));
            float w = alongX ? vPaneSize.x : vPaneSize.z, h = vPaneSize.y;
            float tall = 1.22 * max(h, 0.7 * w);
            float top = h * 0.5 + 0.06 * tall, bottom = top - tall, halfWide = 0.5 * w + 0.12 * tall, deep = 1.15 * tall;
            float tx = ((r.x > 0.0 ? halfWide : -halfWide) - p.x) / (abs(r.x) < 1e-4 ? 1e-4 : r.x);
            float ty = ((r.y > 0.0 ? top : bottom) - p.y) / (abs(r.y) < 1e-4 ? 1e-4 : r.y);
            float tz = deep / r.z, far = min(tz, min(tx, ty));
            vec3 at = vec3(p, 0.0) + r * far;
            vec2 q = vec2(at.x / halfWide, (at.y - bottom) / tall);          // -1..1 across, 0..1 up
            float paint = roomHash(1.0);
            vec3 wallPaint = paint < 0.4 ? vec3(0.8, 0.72, 0.6) : paint < 0.7 ? vec3(0.62, 0.7, 0.72) : vec3(0.78, 0.6, 0.48);
            vec3 c;
            if (far == ty) c = r.y > 0.0 ? vec3(0.9, 0.87, 0.8) : vec3(0.34, 0.22, 0.14);
            else c = wallPaint * (far == tz ? 1.0 : 0.72);
            if (far == tz) {
                // The back wall: a picture, or shelves of books
                if (roomHash(2.0) > 0.45) {
                    vec2 f = abs(q - vec2(0.3 * (roomHash(3.0) - 0.5), 0.62));
                    if (f.x < 0.3 && f.y < 0.14) c = f.x > 0.26 || f.y > 0.12 ? vec3(0.12, 0.1, 0.09) : mix(vec3(0.2, 0.34, 0.45), vec3(0.75, 0.42, 0.22), roomHash(4.0));
                } else if (abs(q.x) < 0.62 && q.y < 0.74) {
                    vec2 cell = vec2(q.x * 9.0, q.y * 5.4);
                    float book = fract(sin(dot(floor(cell), vec2(12.99, 78.23)) + vSeed) * 43758.5);
                    c = fract(cell.y) < 0.14 ? vec3(0.3, 0.2, 0.12) : mix(vec3(0.42, 0.16, 0.12), vec3(0.2, 0.3, 0.36), book) * (0.5 + book);
                }
            }
            // Light falls off from a panel in the ceiling
            vec3 lamp = vec3(0.0, top - 0.04 * tall, deep * 0.5), toLamp = (at - lamp) / tall;
            float light = 1.45 / (1.0 + 3.4 * dot(toLamp, toLamp));
            if (far == ty && r.y > 0.0 && abs(at.x) < halfWide * 0.36 && abs(at.z - deep * 0.5) < deep * 0.16) c = vec3(1.9, 1.7, 1.35);
            // Half way in: a table with a lamp or a screen on it, against the light
            float th = deep * 0.5 / r.z;
            if (th < far) {
                vec3 m = vec3(p, 0.0) + r * th;
                vec2 u = vec2(m.x / halfWide - (roomHash(5.0) - 0.5) * 0.8, (m.y - bottom) / tall);
                bool table = abs(u.x) < 0.46 && u.y > 0.26 && u.y < 0.31;
                bool legs = abs(abs(u.x) - 0.42) < 0.025 && u.y < 0.28;
                bool screen = roomHash(6.0) > 0.5 && abs(u.x) < 0.17 && u.y > 0.35 && u.y < 0.52;
                bool person = roomHash(7.0) > 0.62 && (length((u - vec2(0.36, 0.6)) * vec2(1.0, 1.3)) < 0.085 || (abs(u.x - 0.36) < 0.14 && u.y > 0.12 && u.y < 0.5));
                if (table || legs) c = vec3(0.16, 0.1, 0.07);
                if (screen) c = vec3(0.08, 0.1, 0.13);
                if (person) c = vec3(0.1, 0.1, 0.14);
            }
            c *= light;
            // Curtains at the sides, or a blind part of the way down
            float dress = roomHash(8.0), x = abs(p.x) / (0.5 * w), y = p.y / h + 0.5;
            vec3 cloth = mix(vec3(0.85, 0.74, 0.56), vec3(0.66, 0.62, 0.6), roomHash(9.0));
            if (dress > 0.72 && y > 0.5 + 0.35 * roomHash(10.0)) c = cloth * (0.62 + 0.12 * step(0.5, fract(p.y / tall * 16.0)));
            else if (dress < 0.3 && x > 0.68) c = cloth * (0.42 + 0.22 * sin(p.x / tall * 70.0));
            return vec4(c, 1.0);
        }`);
    insert(shader, 'fragmentShader', 'color_fragment', `
        vec4 room = paneRoom();
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.62 + room.rgb * 0.2, room.a * 0.85);`);
    insert(shader, 'fragmentShader', 'emissivemap_fragment', `
        totalEmissiveRadiance *= mix(vec3(1.0), room.rgb * 1.7 + 0.1, room.a);`);
}

// ---- Trees -----------------------------------------------------------------------

/**
 * A crown of leaves: small folded leaves over the surfaces of a few round
 * masses [x, y, z, radius], lit as the masses are, darker inside and below.
 */
export function crownGeometry(masses, perMass, leaf) {
    let seed = 9973;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const position = [], normal = [], color = [];
    const n = new THREE.Vector3(), c = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), corner = new THREE.Vector3();
    const lowest = Math.min(...masses.map(m => m[1] - m[3])), highest = Math.max(...masses.map(m => m[1] + m[3]));
    masses.forEach(([x, y, z, r]) => {
        const count = Math.round(perMass * r * r);
        for (let i = 0; i < count; i++) {
            const h = 1 - (2 * (i + 0.5)) / count, a = i * 2.39996 + rnd(), s = Math.sqrt(1 - h * h);
            n.set(s * Math.cos(a), h, s * Math.sin(a));
            const out = r * (0.78 + 0.27 * rnd());
            c.set(x, y, z).addScaledVector(n, out);
            // A leaf buried in another mass is never seen
            if (masses.some(m => (m[0] !== x || m[1] !== y) && Math.hypot(c.x - m[0], c.y - m[1], c.z - m[2]) < m[3] * 0.72)) continue;
            u.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).cross(n).normalize();
            v.crossVectors(n, u).addScaledVector(n, 0.7 * (rnd() - 0.3)).normalize();
            const size = leaf * (0.7 + 0.6 * rnd());
            const up = (c.y - lowest) / (highest - lowest);
            const shade = (0.42 + 0.72 * up) * (0.82 + 0.36 * rnd()), warm = 0.92 + 0.22 * rnd();
            const points = [[-1, 0], [0, -0.62], [1, 0], [-1, 0], [1, 0], [0, 0.62]];
            points.forEach(([a1, b1]) => {
                corner.copy(c).addScaledVector(u, a1 * size).addScaledVector(v, b1 * size);
                position.push(corner.x, corner.y, corner.z);
                normal.push(n.x, n.y * 0.85 + 0.15, n.z);
                color.push(shade * warm, shade, shade * 0.8);
            });
        }
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
    return geometry;
}

/** Leaves move in the wind; wind is { value: seconds }, shared by every tree. */
export const foliagePatch = wind => shader => {
    shader.uniforms.uWind = wind;
    insert(shader, 'vertexShader', 'common', 'uniform float uWind;');
    insert(shader, 'vertexShader', 'begin_vertex', `
        vec3 rooted = modelMatrix[3].xyz;
        float gust = sin(uWind * 1.1 + rooted.x * 0.7 + rooted.z) + 0.5 * sin(uWind * 2.3 + rooted.x);
        transformed.xz += position.y * 0.014 * gust;
        transformed += 0.02 * sin(uWind * 3.1 + position.yzx * 9.0);`);
    // Both sides of a leaf take the light of the crown it belongs to
    shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
};
