/**
 * The picture a research simulation is finished with (research-viewer.js):
 * the scene is drawn in high dynamic range, darkened where surfaces meet
 * (ambient occlusion, which also grounds the models on the transparent
 * floor), given a glow round what is bright, tone mapped, and written to the
 * canvas with its transparency intact. A scan line lights a scene as it is
 * revealed from the ground up.
 */
import * as THREE from '../vendor/three.module.min.js';

const LEVELS = 5;                    // halvings of the picture that the glow is spread over

const VERTEX = `
    varying vec2 vUv;
    void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
    }`;

const OCCLUSION = `
    #define SAMPLES 11
    uniform sampler2D tDepth;
    uniform mat4 uProjection, uUnproject;
    uniform vec2 uTexel;
    uniform float uRadius, uStrength;
    varying vec2 vUv;
    vec3 seen(vec2 uv) {
        // The middle of a pixel of the full picture: these passes are at half its size
        uv = (floor(uv / uTexel) + 0.5) * uTexel;
        vec4 p = uUnproject * vec4(vec3(uv, textureLod(tDepth, uv, 0.0).x) * 2.0 - 1.0, 1.0);
        return p.xyz / p.w;
    }
    void main() {
        float depth = texture2D(tDepth, vUv).x;
        if (depth >= 1.0) { gl_FragColor = vec4(1.0, 1.0, 0.0, 1.0); return; }
        vec3 p = seen(vUv);
        vec3 r = seen(vUv + vec2(uTexel.x, 0.0)) - p, l = p - seen(vUv - vec2(uTexel.x, 0.0));
        vec3 t = seen(vUv + vec2(0.0, uTexel.y)) - p, b = p - seen(vUv - vec2(0.0, uTexel.y));
        vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(t.z) < abs(b.z) ? t : b));
        // Sixteen rotations, one for each pixel of a 4 x 4 tile, which the smoothing averages out again
        vec2 tile = mod(floor(gl_FragCoord.xy), 4.0);
        float spin = 6.2832 / 16.0 * mod(tile.x * 5.0 + tile.y * 7.0 + tile.x * tile.y * 2.0, 16.0);
        float reach = uRadius * uProjection[1][1] / -p.z * 0.5;
        float sum = 0.0, r2 = uRadius * uRadius;
        for (int i = 0; i < SAMPLES; i++) {
            float k = (float(i) + 0.5) / float(SAMPLES), a = spin + float(i) * 2.39996;
            vec2 away = vec2(cos(a), sin(a)) * reach * k * vec2(uTexel.x / uTexel.y, 1.0);
            vec2 there = vUv + away;
            if (there.x < 0.0 || there.y < 0.0 || there.x > 1.0 || there.y > 1.0) continue;
            vec3 v = seen(there) - p;
            float vv = dot(v, v), f = max(r2 - vv, 0.0);
            sum += f * f * f * max((dot(v, n) - 0.012 * -p.z * 0.1) / (0.01 + vv), 0.0);
        }
        float open = max(0.0, 1.0 - sum * 5.0 * uStrength / (r2 * r2 * r2 * float(SAMPLES)));
        gl_FragColor = vec4(open, clamp((-p.z - 10.0) / 100.0, 0.0, 1.0), 0.0, 1.0);
    }`;

const SMOOTH = `
    uniform sampler2D tSource;
    uniform vec2 uTexel;
    varying vec2 vUv;
    void main() {
        vec2 here = textureLod(tSource, vUv, 0.0).xy;
        float sum = 0.0, weights = 0.0;
        for (int y = -2; y < 2; y++) {
            for (int x = -2; x < 2; x++) {
                vec2 s = textureLod(tSource, vUv + (vec2(float(x), float(y)) + 0.5) * uTexel, 0.0).xy;
                float w = max(0.0, 1.0 - abs(s.y - here.y) * 260.0) + 0.0001;
                sum += s.x * w;
                weights += w;
            }
        }
        gl_FragColor = vec4(sum / weights, here.y, 0.0, 1.0);
    }`;

const DOWN = `
    uniform sampler2D tSource;
    uniform vec2 uTexel;
    uniform float uThreshold;
    varying vec2 vUv;
    vec3 at(float x, float y) {
        vec3 c = min(texture2D(tSource, vUv + vec2(x, y) * uTexel).rgb, vec3(12.0));
        if (uThreshold <= 0.0) return c;
        float bright = max(c.r, max(c.g, c.b));
        return c * smoothstep(uThreshold, uThreshold * 2.2, bright);
    }
    void main() {
        vec3 c = at(0.0, 0.0) * 4.0 + at(-1.0, -1.0) + at(1.0, -1.0) + at(-1.0, 1.0) + at(1.0, 1.0);
        gl_FragColor = vec4(c / 8.0, 1.0);
    }`;

const UP = `
    uniform sampler2D tSource, tBase;
    uniform vec2 uTexel;
    varying vec2 vUv;
    vec3 at(float x, float y) { return texture2D(tSource, vUv + vec2(x, y) * uTexel).rgb; }
    void main() {
        vec3 c = at(-1.0, 0.0) + at(1.0, 0.0) + at(0.0, -1.0) + at(0.0, 1.0);
        c = c * 2.0 + at(-1.0, -1.0) + at(1.0, -1.0) + at(-1.0, 1.0) + at(1.0, 1.0);
        gl_FragColor = vec4(texture2D(tBase, vUv).rgb + 0.85 * c / 12.0, 1.0);
    }`;

const FINISH = `
    uniform sampler2D tScene, tDepth, tOpen, tGlow;
    uniform mat4 uToWorld;
    uniform vec3 uScanColor;
    uniform float uOpen, uGlow, uExposure, uScan, uScanAt, uGround, uEdge;
    varying vec2 vUv;
    // Khronos PBR neutral: colours stay as they were chosen, only highlights are compressed
    vec3 neutral(vec3 c) {
        float x = min(c.r, min(c.g, c.b)), offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
        c -= offset;
        float peak = max(c.r, max(c.g, c.b));
        if (peak < 0.76) return c;
        float d = 0.24, fresh = 1.0 - d * d / (peak + d - 0.76);
        c *= fresh / peak;
        return mix(c, vec3(fresh), 1.0 - 1.0 / (0.15 * (peak - fresh) + 1.0));
    }
    vec3 encode(vec3 c) {
        c = clamp(c, 0.0, 1.0);
        return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
    }
    void main() {
        vec4 s = texture2D(tScene, vUv);
        float depth = texture2D(tDepth, vUv).x;
        if (uOpen > 0.0) {
            float open = mix(1.0, texture2D(tOpen, vUv).x, uOpen);
            s.rgb *= mix(vec3(open), vec3(1.0), 0.25 * open * clamp(s.rgb, 0.0, 1.0));
            // On the bare floor the occlusion is a shadow of its own
            s.a += (1.0 - s.a) * (1.0 - open) * uGround;
        }
        vec3 c = s.a > 0.0001 ? s.rgb / s.a : vec3(0.0);
        if (uScan > 0.0 && depth < 1.0) {
            vec4 w = uToWorld * vec4(vec3(vUv, depth) * 2.0 - 1.0, 1.0);
            float below = uScanAt - w.y / w.w;
            c += uScanColor * uScan * s.a * (2.4 * exp(-pow(below * 5.0, 2.0)) + 0.55 * exp(-max(below, 0.0) * 1.1) * step(0.0, below));
        }
        vec4 result = vec4(encode(neutral(c * uExposure)) * s.a, s.a);
        // The glow lies over the page too, as light does
        vec3 glow = encode(texture2D(tGlow, vUv).rgb * uGlow) ;
        glow *= smoothstep(0.0, 0.09, max(glow.r, max(glow.g, glow.b)));
        result.rgb = result.rgb + glow * (1.0 - result.rgb);
        result.a = max(result.a + (1.0 - result.a) * max(glow.r, max(glow.g, glow.b)), max(result.r, max(result.g, result.b)));
        // Close up the subject is larger than the stage: it melts into the page, and is not cut off
        vec2 margin = min(vUv, 1.0 - vUv);
        result *= smoothstep(0.0, uEdge, margin.x) * smoothstep(0.0, uEdge, margin.y);
        float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5;
        gl_FragColor = vec4(clamp(result.rgb + noise / 255.0 * result.a, 0.0, 1.0), result.a);
    }`;

/** The finishing passes over one renderer. */
export function createPost(renderer) {
    const hdr = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
    const type = hdr ? THREE.HalfFloatType : THREE.UnsignedByteType;
    const look = { open: 1, ground: 0.5, glow: 0.6, threshold: 0.8, exposure: 1, radius: 0.85, edge: 0.02, scan: 0, scanAt: 0, scanColor: new THREE.Color() };
    let quality = { occlusion: true, samples: 4 };
    let main = null, open = [], down = [], up = [], width = 0, height = 0;

    const quad = new THREE.Mesh(new THREE.BufferGeometry());
    quad.geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    quad.geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    quad.frustumCulled = false;
    const stage = new THREE.Scene(), nothing = new THREE.Scene(), lens = new THREE.Camera();
    stage.add(quad);

    const pass = (fragmentShader, uniforms) => new THREE.ShaderMaterial({
        vertexShader: VERTEX, fragmentShader, depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false,
        uniforms: Object.fromEntries(Object.entries(uniforms).map(([name, value]) => [name, { value }]))
    });
    const occlusion = pass(OCCLUSION, { tDepth: null, uProjection: new THREE.Matrix4(), uUnproject: new THREE.Matrix4(), uTexel: new THREE.Vector2(), uRadius: 1, uStrength: 1 });
    const smoothing = pass(SMOOTH, { tSource: null, uTexel: new THREE.Vector2() });
    const downward = pass(DOWN, { tSource: null, uTexel: new THREE.Vector2(), uThreshold: 0 });
    const upward = pass(UP, { tSource: null, tBase: null, uTexel: new THREE.Vector2() });
    const finish = pass(FINISH, {
        tScene: null, tDepth: null, tOpen: null, tGlow: null, uToWorld: new THREE.Matrix4(), uScanColor: look.scanColor,
        uOpen: 1, uGlow: 1, uExposure: 1, uScan: 0, uScanAt: 0, uGround: 0.5, uEdge: 0.02
    });

    const target = (w, h, options = {}) => new THREE.WebGLRenderTarget(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), { type, depthBuffer: false, ...options });
    const run = (material, to) => {
        quad.material = material;
        renderer.setRenderTarget(to);
        renderer.render(stage, lens);
    };

    function release() {
        if (main) main.depthTexture.dispose();
        [main, ...open, ...down, ...up].forEach(t => t && t.dispose());
        main = null;
        open = []; down = []; up = [];
    }

    function allocate() {
        release();
        if (!width || !height) return;
        main = target(width, height, { depthBuffer: true, samples: quality.samples, depthTexture: new THREE.DepthTexture(width, height, THREE.UnsignedIntType) });
        if (quality.occlusion) open = [0, 1].map(() => target(width / 2, height / 2));
        for (let n = 1; n <= LEVELS; n++) {
            down.push(target(width / 2 ** n, height / 2 ** n));
            if (n < LEVELS) up.push(target(width / 2 ** n, height / 2 ** n));
        }
    }

    return {
        look,
        setSize(w, h) {
            if (w === width && h === height) return;
            width = w;
            height = h;
            allocate();
        },
        setQuality(next) {
            quality = next;
            allocate();
        },
        /** Compile what a scene and these passes need; the promise settles when it can be drawn at once. */
        compile(scene, camera) {
            renderer.setRenderTarget(main);
            // Drawing nothing sets the number of clipping planes, which is part of every program
            renderer.render(nothing, lens);
            const waiting = [renderer.compileAsync(scene, camera)];
            const clipping = renderer.clippingPlanes;
            renderer.clippingPlanes = [];
            [occlusion, smoothing, downward, upward].forEach(material => {
                quad.material = material;
                waiting.push(renderer.compileAsync(stage, lens));
            });
            renderer.setRenderTarget(null);
            quad.material = finish;
            waiting.push(renderer.compileAsync(stage, lens));
            renderer.clippingPlanes = clipping;
            return Promise.all(waiting);
        },
        render(scene, camera) {
            if (!main) return;
            renderer.setRenderTarget(main);
            renderer.render(scene, camera);
            // The passes below draw a bare triangle: no shadows to update, nothing to clip
            const clipping = renderer.clippingPlanes, autoUpdate = renderer.shadowMap.autoUpdate;
            renderer.clippingPlanes = [];
            renderer.shadowMap.autoUpdate = false;

            if (quality.occlusion) {
                const u = occlusion.uniforms;
                u.tDepth.value = main.depthTexture;
                u.uProjection.value.copy(camera.projectionMatrix);
                u.uUnproject.value.copy(camera.projectionMatrixInverse);
                u.uTexel.value.set(1 / width, 1 / height);
                u.uRadius.value = look.radius;
                u.uStrength.value = look.open;
                run(occlusion, open[0]);
                smoothing.uniforms.tSource.value = open[0].texture;
                smoothing.uniforms.uTexel.value.set(1 / open[0].width, 1 / open[0].height);
                run(smoothing, open[1]);
            }

            let source = main;
            down.forEach((to, n) => {
                downward.uniforms.tSource.value = source.texture;
                downward.uniforms.uTexel.value.set(1 / source.width, 1 / source.height);
                downward.uniforms.uThreshold.value = n ? 0 : look.threshold;
                run(downward, to);
                source = to;
            });
            for (let n = up.length - 1; n >= 0; n--) {
                upward.uniforms.tSource.value = source.texture;
                upward.uniforms.tBase.value = down[n].texture;
                upward.uniforms.uTexel.value.set(1 / source.width, 1 / source.height);
                run(upward, up[n]);
                source = up[n];
            }

            const u = finish.uniforms;
            u.tScene.value = main.texture;
            u.tDepth.value = main.depthTexture;
            u.tOpen.value = quality.occlusion ? open[1].texture : null;
            u.tGlow.value = source.texture;
            u.uToWorld.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
            u.uOpen.value = quality.occlusion ? 1 : 0;
            u.uGround.value = look.ground;
            u.uGlow.value = look.glow;
            u.uExposure.value = look.exposure;
            u.uEdge.value = look.edge;
            u.uScan.value = look.scan;
            u.uScanAt.value = look.scanAt;
            run(finish, null);

            renderer.clippingPlanes = clipping;
            renderer.shadowMap.autoUpdate = autoUpdate;
        },
        dispose() {
            release();
            quad.geometry.dispose();
            [occlusion, smoothing, downward, upward, finish].forEach(m => m.dispose());
        }
    };
}
