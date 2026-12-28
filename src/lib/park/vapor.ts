import { Color, DoubleSide, InstancedBufferAttribute, InstancedMesh, PlaneGeometry, ShaderMaterial, type Texture } from "three";
import { puffPicture } from "./surface";

/** Steam from a chimney: soft puffs that always face the camera, all in one drawing. */
export class Steam {
  readonly mesh: InstancedMesh;
  private place: InstancedBufferAttribute;
  private solid: InstancedBufferAttribute;
  constructor(private count: number, color: string) {
    const geometry = new PlaneGeometry(1, 1);
    // Where each puff is, and how big.
    this.place = new InstancedBufferAttribute(new Float32Array(count * 4), 4);
    this.solid = new InstancedBufferAttribute(new Float32Array(count), 1);
    geometry.setAttribute("place", this.place);
    geometry.setAttribute("solid", this.solid);
    this.mesh = new InstancedMesh(geometry, new ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { puff: { value: puffPicture() as Texture }, tone: { value: new Color(color) } },
      vertexShader: `attribute vec4 place; attribute float solid; varying vec2 at; varying float thick;
        void main() {
          // Each puff is turned its own way, but never far, so its lit side stays up.
          float turn = sin(place.w * 7.0 + float(gl_InstanceID)) * 0.5;
          vec2 corner = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * position.xy * place.w;
          vec4 view = modelViewMatrix * vec4(place.xyz, 1.0);
          at = uv; thick = solid * smoothstep(1.0, 4.0, -view.z);
          gl_Position = projectionMatrix * (view + vec4(corner, 0.0, 0.0));
        }`,
      fragmentShader: `uniform sampler2D puff; uniform vec3 tone; varying vec2 at; varying float thick;
        void main() {
          vec4 c = texture2D(puff, at);
          gl_FragColor = vec4(tone * (0.35 + c.rgb * 0.75), min(0.96, c.a * thick));
          #include <colorspace_fragment>
        }`,
    }), count);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 3;
  }
  run(puff: (index: number, count: number) => { at: [number, number, number]; size: number; solid: number }) {
    for (let i = 0; i < this.count; i++) {
      const { at, size, solid } = puff(i, this.count);
      this.place.setXYZW(i, ...at, size);
      this.solid.setX(i, solid);
    }
    this.place.needsUpdate = this.solid.needsUpdate = true;
  }
}

/** Soft shadows for things that move, one meter square and lying flat. */
export function shades(count: number, round = false) {
  const mesh = new InstancedMesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide,
    vertexShader: "varying vec2 at; void main() { at = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec2 at; void main() { ${round ? "float dark = smoothstep(1.0, 0.25, length(at));" : "vec2 edge = smoothstep(1.0, 0.45, abs(at)); float dark = edge.x * edge.y;"} gl_FragColor = vec4(0.03, 0.04, 0.06, dark * 0.6); }`,
  }), count);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  return mesh;
}
