import * as THREE from 'three';
import { GLTFLoader} from 'three/examples/jsm/Addons.js';
import { OrbitControls} from 'three/examples/jsm/Addons.js';

// Video element
const video = document.getElementById("bgVideo");

// List of your 4 videos
const videoList = [
  "/videos/video1.mp4",
  "/videos/video2.mp4",
  "/videos/video3.mp4",
  "/videos/video4.mp4"
];

let currentVideo = 0;

// Load the first video
video.src = videoList[currentVideo];
video.muted = true;
video.playsInline = true;
video.autoplay = true;

// Force playback even if browser tries to block it
video.addEventListener("loadeddata", () => {
  const playPromise = video.play();
  if (playPromise !== undefined) {
    playPromise.catch(() => {
      video.muted = true;
      video.play();
    });
  }
});

video.play();

// Create the video texture
const videoTexture = new THREE.VideoTexture(video);
videoTexture.colorSpace = THREE.SRGBColorSpace;
videoTexture.minFilter = THREE.LinearFilter;
videoTexture.magFilter = THREE.LinearFilter;
videoTexture.format = THREE.RGBAFormat;
videoTexture.flipY = false;

function nextVideo() {
  currentVideo = (currentVideo + 1) % videoList.length;
  video.src = videoList[currentVideo];
  video.play();
}
// Switch every 10 seconds (change this if you want)
video.onended = () => {
  nextVideo();
};



const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(8,4,0);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer( {antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
renderer.toneMappingExposure = 1.25;
renderer.outputColorSpace = THREE.SRGBColorSpace;




const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.minDistance = 1;
controls.maxDistance = 50;
controls.autoRotate = false;

// Cool ambient base (tech vibe)
const ambient = new THREE.AmbientLight(0x88aaff, 0.4);
scene.add(ambient);


// Soft sky/ground contrast
const hemi = new THREE.HemisphereLight(0x99ccff, 0x222233, 0.8);
hemi.position.set(0, 20, 0);
scene.add(hemi);


// Main futuristic key light
const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
keyLight.position.set(10, 15, 5);
scene.add(keyLight);


// Subtle cyberpunk rim light (blue)
const rimBlue = new THREE.PointLight(0x66aaff, 1.0, 20);
rimBlue.position.set(-5, 3, -3);
scene.add(rimBlue);


// Subtle cyberpunk rim light (magenta)
const rimMagenta = new THREE.PointLight(0xff66cc, 0.8, 20);
rimMagenta.position.set(5, 3, -3);
scene.add(rimMagenta);
// Gentle neon wash (barely noticeable but adds mood)
const neonWash = new THREE.RectAreaLight(0x3399ff, 1.0, 10, 10);
neonWash.position.set(0, 5, -5);
neonWash.lookAt(0, 0, 0);
scene.add(neonWash);


// Soft magenta accent from below (cyberpunk hint)
const underGlow = new THREE.PointLight(0xff33aa, 0.4, 15);
underGlow.position.set(0, -2, 0);
scene.add(underGlow);


// Slight volumetric haze (tech atmosphere)
scene.fog = new THREE.Fog(0x0a0a12, 20, 60);
renderer.toneMappingExposure = 1.15;
//emissive ring under platform
const ringGeo = new THREE.RingGeometry(1.2, 1.4, 64);
const ringMat = new THREE.MeshBasicMaterial({
  color: 0x33aaff,
  side: THREE.DoubleSide,
  transparent: true,
  opacity: 0.15
});
const glowRing = new THREE.Mesh(ringGeo, ringMat);
glowRing.rotation.x = -Math.PI / 2;
glowRing.position.y = 0.01;
scene.add(glowRing);







const loader = new GLTFLoader();
let ringMaterial = null;

loader.load('/Models/Studio.glb', (gltf) => {
  scene.add(gltf.scene);


  gltf.scene.traverse((child) => {
    if (child.isMesh && child.material && child.material.name === "WhiteGlow") {
      ringMaterial = child.material;
    }
  });
gltf.scene.traverse((child) => {
    if (child.isMesh && child.name === "Screen") {
      child.material = new THREE.MeshBasicMaterial({
        map: videoTexture,
        toneMapped: false,
        side: THREE.DoubleSide
      });
    }
  });
});
loader.load('/Models/TRUEHolograph.glb', (gltf) => {
  scene.add(gltf.scene);
//cleanup
  const pink = sceneObj.getObjectByName("Pink_Sparkle");
const blue = sceneObj.getObjectByName("Blue_Sparkle");
const holo = sceneObj.getObjectByName("Holograph");
if (pink) pink.parent.remove(pink);
if (blue) blue.parent.remove(blue);
if (holo) {
  holo.position.set(0, 0, 0);
  
}

})


function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
  controls.update();

  const t = performance.now() * 0.002;
  const pulse = (Math.sin(t) + 1) / 2;

  // Light sweep
  rimBlue.intensity = 0.8 + Math.sin(t * 0.5) * 0.2;
  rimMagenta.intensity = 0.6 + Math.cos(t * 0.5) * 0.2;

//ring light fade
if (ringMaterial) {
  const color = new THREE.Color();

  // white → blue
  const white = new THREE.Color(1, 1, 1);
  const blue  = new THREE.Color(0.3, 0.6, 1);

  // pulse = 0 → white, pulse = 1 → blue
  color.lerpColors(white, blue, pulse);

  ringMaterial.emissive.copy(color);
  ringMaterial.emissiveIntensity = 1.5;
}

}

animate();