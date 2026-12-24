// Gets a scene ready before anyone sees it, so its first frame does not stall
// the scroll: shaders compile in the background, then textures go to the
// graphics card one per frame.

import * as THREE from "three";

/** Lets the page draw a frame before the next piece of work. */
export const nextFrame = () => new Promise<void>((done) => setTimeout(done, 20));

export async function warmUp(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, extra: THREE.Texture[] = []) {
  await renderer.compileAsync(scene, camera);
  const textures = new Set(extra);
  scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    for (const m of [o.material].flat() as (THREE.Material & { map?: THREE.Texture | null })[]) if (m.map) textures.add(m.map);
  });
  for (const t of textures) {
    renderer.initTexture(t);
    await nextFrame();
  }
}
