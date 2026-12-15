import {useEffect, useState} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {cancelRender, continueRender, delayRender, Easing, interpolate, staticFile} from 'remotion';
import {CanvasTexture, SRGBColorSpace} from 'three';

const SVG = staticFile('tokens/yyb-token-official.svg');
const DEPTH = 0.29;
const swing = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)} as const;

function useFace() {
  const [face, setFace] = useState<CanvasTexture | null>(null);
  const [handle] = useState(() => delayRender('Official yYB coin artwork'));

  useEffect(() => {
    const image = new Image();
    let texture: CanvasTexture | undefined;
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 768;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Unable to initialize yYB face texture');
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        texture = new CanvasTexture(canvas);
        texture.colorSpace = SRGBColorSpace;
        texture.anisotropy = 8;
        setFace(texture);
        continueRender(handle);
      } catch (error) {
        cancelRender(error);
      }
    };
    image.onerror = () => cancelRender(new Error('Unable to load the official yYB mark'));
    image.src = SVG;
    return () => {
      image.onload = null;
      image.onerror = null;
      texture?.dispose();
    };
  }, [handle]);

  return face;
}

export const YybCoin = ({frame}: {frame: number}) => {
  const face = useFace();
  const x = interpolate(frame, [0, 29, 57, 98], [1.59, 0.15, -0.24, 0], swing);
  const y = interpolate(frame, [0, 30, 58, 98], [-0.49, 0.18, -0.07, 0], swing);
  const z = interpolate(frame, [0, 32, 65, 98], [-2.12, 0.54, -0.13, 0.16], swing);
  const yaw = interpolate(frame, [0, 29, 55, 98], [2.64, 0.5, -0.62, -0.23], swing);
  const pitch = interpolate(frame, [0, 25, 61, 98], [-0.38, 0.4, -0.12, 0.09], swing);
  if (!face) return null;

  return (
    <>
      <div style={{position: 'absolute', left: 357, top: 877, width: 366, height: 72, background: 'radial-gradient(ellipse closest-side, #000b, transparent)', transform: `translateX(${x * 122}px) scale(${1 - y * 0.26})`}}/>
      <div style={{position: 'absolute', left: 280, top: 557, width: 520, height: 428}}>
        <ThreeCanvas width={520} height={428} camera={{position: [0, 0, 5], fov: 35}} gl={{antialias: true, alpha: true}}>
          <ambientLight intensity={0.65}/>
          <directionalLight position={[-3, 4, 4]} intensity={2.8} color="#eef7ff"/>
          <directionalLight position={[4, 1, -2]} intensity={3.8} color="#56d3d9"/>
          <directionalLight position={[0, -3, 2]} intensity={1.2} color="#b3c7f5"/>
          <group position={[x, y, z]} rotation={[pitch, yaw, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[1, 1, DEPTH, 96]}/>
              <meshStandardMaterial color="#72858c" metalness={0.55} roughness={0.28}/>
            </mesh>
            {[-0.073, 0.073].map(rim => (
              <mesh key={rim} position={[0, 0, rim]}>
                <torusGeometry args={[0.999, 0.011, 8, 96]}/>
                <meshStandardMaterial color="#a6bcc3" metalness={0.55} roughness={0.23}/>
              </mesh>
            ))}
            {[-1, 1].map(side => (
              <group key={side} position={[0, 0, side * DEPTH / 2]} rotation={[0, side < 0 ? Math.PI : 0, 0]}>
                <mesh>
                  <torusGeometry args={[0.98, 0.024, 12, 96]}/>
                  <meshStandardMaterial color="#9baeb7" metalness={0.56} roughness={0.24}/>
                </mesh>
                <mesh position={[0, 0, 0.006]}>
                  <circleGeometry args={[0.956, 96]}/>
                  <meshBasicMaterial map={face} toneMapped={false} transparent/>
                </mesh>
              </group>
            ))}
          </group>
        </ThreeCanvas>
      </div>
    </>
  );
};
