import { Mesh, OrthographicCamera, WebGLRenderer } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export async function createView(canvas, url, signal) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) throw new Error('WebGL unavailable');

  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('Could not load Khustup');
  const { scene } = await new GLTFLoader().parseAsync(await response.arrayBuffer(), '');
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const camera = new OrthographicCamera(-1.5, 1.5, 15 / 14, -15 / 14, 0.1, 10);
  camera.position.set(0, 1.99, 4);
  camera.lookAt(0, 0.32, 0);

  // The model has baked lighting. Only draw on resize or user interaction.
  let frame = 0;
  const draw = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => renderer.render(scene, camera));
  };
  const fit = () => {
    const width = Math.min(1400, Math.round(canvas.clientWidth * window.devicePixelRatio));
    if (!width) return;
    renderer.setSize(width, Math.round(width * 5 / 7), false);
    renderer.render(scene, camera);
  };
  fit();
  const resize = new ResizeObserver(fit);
  resize.observe(canvas);
  return {
    rotate(delta) {
      scene.rotation.y += delta;
      draw();
    },
    reset() {
      scene.rotation.y = 0;
      draw();
    },
    dispose() {
      resize.disconnect();
      cancelAnimationFrame(frame);
      scene.traverse(object => {
        if (!(object instanceof Mesh)) return;
        object.geometry.dispose();
        object.material.map?.image?.close?.();
        object.material.map?.dispose();
        object.material.dispose();
      });
      renderer.dispose();
    },
  };
}
