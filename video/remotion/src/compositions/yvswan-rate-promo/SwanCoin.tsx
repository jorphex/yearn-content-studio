import {useEffect, useState} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {cancelRender, continueRender, delayRender, Easing, interpolate, staticFile} from 'remotion';
import {CanvasTexture, RepeatWrapping, SRGBColorSpace} from 'three';

const SVG = staticFile('tokens/swan-token-official.svg');
const DEPTH = 0.36;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = {...clamp, easing: Easing.inOut(Easing.sin)};

function useMaterials() {
  const [materials, setMaterials] = useState<{face: CanvasTexture; reeds: CanvasTexture} | null>(null);
  const [handle] = useState(() => delayRender('SWAN coin artwork'));

  useEffect(() => {
    const image = new Image();
    let loaded: typeof materials = null;
    image.onload = () => {
      try {
        const face = document.createElement('canvas');
        face.width = face.height = 768;
        const faceContext = face.getContext('2d');
        const reedPattern = document.createElement('canvas');
        reedPattern.width = 32;
        reedPattern.height = 8;
        const reedContext = reedPattern.getContext('2d');
        if (!faceContext || !reedContext) throw new Error('Unable to initialize coin textures');

        faceContext.drawImage(image, 0, 0, face.width, face.height);
        const faceTexture = new CanvasTexture(face);
        faceTexture.colorSpace = SRGBColorSpace;
        faceTexture.anisotropy = 8;

        const groove = reedContext.createLinearGradient(0, 0, reedPattern.width, 0);
        groove.addColorStop(0, '#303030');
        groove.addColorStop(0.22, '#c4c4c4');
        groove.addColorStop(0.74, '#c4c4c4');
        groove.addColorStop(1, '#303030');
        reedContext.fillStyle = groove;
        reedContext.fillRect(0, 0, reedPattern.width, reedPattern.height);
        const reeds = new CanvasTexture(reedPattern);
        reeds.wrapS = RepeatWrapping;
        reeds.repeat.set(56, 1);

        loaded = {face: faceTexture, reeds};
        setMaterials(loaded);
        continueRender(handle);
      } catch (error) {
        cancelRender(error);
      }
    };
    image.onerror = () => cancelRender(new Error('Unable to load the official SWAN mark'));
    image.src = SVG;
    return () => {
      image.onload = null;
      image.onerror = null;
      loaded?.face.dispose();
      loaded?.reeds.dispose();
    };
  }, [handle]);

  return materials;
}

export const SwanCoin = ({frame}: {frame: number}) => {
  const textures = useMaterials();
  const x = interpolate(frame, [0, 27, 47, 98], [-1.55, 0.17, -0.12, 0], ease);
  const y = interpolate(frame, [0, 27, 52, 98], [-0.62, 0.12, -0.035, 0], ease);
  const z = interpolate(frame, [0, 26, 46, 98], [-2.15, 0.48, -0.22, 0.08], ease);
  const yaw = interpolate(frame, [0, 16, 37, 60, 98], [-1.2, -0.8, 0.69, -0.45, -0.28], ease);
  const pitch = interpolate(frame, [0, 37, 65, 98], [0.43, -0.22, 0.15, 0.1], ease);
  if (!textures) return null;

  return (
    <>
      <div style={{
        position: 'absolute', left: 353, top: 881, width: 374, height: 66,
        background: 'radial-gradient(ellipse closest-side, rgba(0, 0, 0, .75), transparent)',
        transform: `translateX(${x * 124}px) scale(${1 - y * 0.3})`, opacity: 0.75,
      }}/>
      <div style={{position: 'absolute', left: 280, top: 562, width: 520, height: 428}}>
        <ThreeCanvas width={520} height={428} camera={{position: [0, 0, 5], fov: 35}} gl={{antialias: true, alpha: true}}>
          <ambientLight intensity={0.65}/>
          <directionalLight position={[-3, 4, 3]} intensity={2.5} color="#edf3ff"/>
          <directionalLight position={[3, 1, -2]} intensity={3.4} color="#5a9aff"/>
          <directionalLight position={[0, -3, 2]} intensity={1.2} color="#c7d8ef"/>
          <group position={[x, y, z]} rotation={[pitch, yaw, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[1, 1, DEPTH, 96]}/>
              <meshStandardMaterial attach="material-0" color="#8b98a8" metalness={0.52} roughness={0.31} bumpMap={textures.reeds} bumpScale={0.032}/>
              <meshStandardMaterial attach="material-1" color="#363d49" metalness={0.62} roughness={0.35}/>
              <meshStandardMaterial attach="material-2" color="#363d49" metalness={0.62} roughness={0.35}/>
            </mesh>
            {[-1, 1].map(side => (
              <group key={side} position={[0, 0, side * DEPTH / 2]} rotation={[0, side < 0 ? Math.PI : 0, 0]}>
                <mesh>
                  <torusGeometry args={[0.973, 0.025, 12, 96]}/>
                  <meshStandardMaterial color="#a5b2c4" metalness={0.6} roughness={0.29}/>
                </mesh>
                <mesh position={[0, 0, 0.006]}>
                  <circleGeometry args={[0.951, 96]}/>
                  <meshBasicMaterial map={textures.face} toneMapped={false} transparent/>
                </mesh>
              </group>
            ))}
          </group>
        </ThreeCanvas>
      </div>
    </>
  );
};
