"use client";

import { useEffect, useRef, useMemo } from "react";
import * as THREE from "three";

interface Viewer3DProps {
  imageUrl: string;
  rotation: number;
  zoom: number;
}

const Viewer3D: React.FC<Viewer3DProps> = ({ imageUrl, rotation, zoom }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const meshRef = useRef<THREE.Mesh | null>(null);

  // Memoize the texture loader to avoid creating it on every render.
  const textureLoader = useMemo(() => new THREE.TextureLoader(), []);

  useEffect(() => {
    if (!mountRef.current) return;

    const currentMount = mountRef.current;

    // Initialize Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf1f5f9); // A light gray, matching the background
    sceneRef.current = scene;

    // Initialize Camera
    const camera = new THREE.PerspectiveCamera(
      50,
      currentMount.clientWidth / currentMount.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 5;
    cameraRef.current = camera;

    // Initialize Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(
      currentMount.clientWidth,
      currentMount.clientHeight
    );
    currentMount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Add Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 10, 7.5);
    scene.add(directionalLight);

    // Animation loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    // Handle resize
    const handleResize = () => {
      if (mountRef.current && rendererRef.current && cameraRef.current) {
        const { clientWidth, clientHeight } = mountRef.current;
        rendererRef.current.setSize(clientWidth, clientHeight);
        cameraRef.current.aspect = clientWidth / clientHeight;
        cameraRef.current.updateProjectionMatrix();
      }
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(currentMount);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      if (currentMount && renderer.domElement.parentElement === currentMount) {
        currentMount.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    if (!sceneRef.current || !imageUrl) return;

    // Remove old mesh if it exists
    if (meshRef.current) {
      sceneRef.current.remove(meshRef.current);
      meshRef.current.geometry.dispose();
      if ((meshRef.current.material as THREE.MeshStandardMaterial).map) {
         (meshRef.current.material as THREE.MeshStandardMaterial).map?.dispose();
      }
      (meshRef.current.material as THREE.MeshStandardMaterial).dispose();
    }
    
    // Load texture and create new mesh
    textureLoader.load(imageUrl, (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      const imageAspect = texture.image.width / texture.image.height;
      
      // We'll create a "card" that stands up, simulating a person.
      const height = 4; // Taller than it is wide
      const width = height * imageAspect;
      
      const geometry = new THREE.PlaneGeometry(width, height);
      const material = new THREE.MeshStandardMaterial({
        map: texture,
        side: THREE.DoubleSide,
        transparent: true,
      });

      const newMesh = new THREE.Mesh(geometry, material);
      meshRef.current = newMesh;
      sceneRef.current?.add(newMesh);
    },
    undefined, // onProgress callback
    (error) => {
      console.error("An error happened while loading the texture.", error);
    });

  }, [imageUrl, textureLoader]);

  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y = THREE.MathUtils.degToRad(rotation);
    }
  }, [rotation]);

  useEffect(() => {
    if (cameraRef.current) {
        const baseZ = 5;
        cameraRef.current.position.z = baseZ / zoom;
        cameraRef.current.updateProjectionMatrix();
    }
  }, [zoom]);

  return <div ref={mountRef} className="w-full h-full" />;
};

export default Viewer3D;
