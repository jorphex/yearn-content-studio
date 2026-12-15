import {useEffect, useRef} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {Easing, interpolate} from 'remotion';
import {ACESFilmicToneMapping, BoxGeometry, Color, ExtrudeGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, PMREMGenerator, Scene, Shape} from 'three';
import type {WebGLRenderTarget, WebGLRenderer} from 'three';
import contour from './yearn-symbol-contour.json';

const depth = 0.30;
const air = 0.02;
const box = new BoxGeometry(1,1,1);
const chrome = new MeshStandardMaterial({color:0xf0f5ff,metalness:.9,roughness:.07,envMapIntensity:2.3});
const glide = {easing:Easing.out(Easing.cubic),extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const coast = {...glide,easing:Easing.inOut(Easing.sin)};

function outline(points: number[][]) {
  const shape = new Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (const [x,y] of points.slice(1)) shape.lineTo(x,y);
  shape.closePath();
  return shape;
}

// Keep the site's two ring slabs and their shared origin with the Y.
const pieces = contour.shapes.flatMap(({outer,holes})=>{
  const shape=outline(outer);
  for (const hole of holes) shape.holes.push(outline(hole));
  const ring=outer.length>=64;
  const geometry=new ExtrudeGeometry(shape,{
    depth:ring?depth-air:depth,bevelEnabled:true,bevelThickness:.045,bevelSize:.04,bevelSegments:6,curveSegments:24,
  });
  const back={geometry,z:-depth/2};
  return ring?[back,{geometry,z:depth/2-(depth-air)}]:[back];
});

function reflection(renderer: WebGLRenderer) {
  const environment=new Scene();
  environment.background=new Color(0x05070c);
  const surfaces = [
    {color:0x0657e9,intensity:4.2,position:[4.2,1.4,2.2],size:[7,7,.4]},
    {color:0x14f195,intensity:1.6,position:[-4.6,-.6,-2.2],size:[7,5,.4]},
    {color:0xffffff,intensity:1.4,position:[0,5.2,0],size:[9,.4,9]},
    {color:0x0a0a0a,intensity:1,position:[0,-5.2,0],size:[9,.4,9]},
  ];
  const panels=surfaces.map(surface=>{
    const material=new MeshBasicMaterial({color:new Color(surface.color).multiplyScalar(surface.intensity)});
    const panel=new Mesh(box,material);
    panel.position.fromArray(surface.position);
    panel.scale.fromArray(surface.size);
    environment.add(panel);
    return material;
  });
  const generator=new PMREMGenerator(renderer);
  try {
    return generator.fromScene(environment,.05);
  } finally {
    generator.dispose();
    panels.forEach(material=>material.dispose());
  }
}

export const WrappedMark = ({frame}: {frame:number}) => {
  const environment=useRef<WebGLRenderTarget | null>(null);
  useEffect(()=>()=>environment.current?.dispose(),[]);
  const x=interpolate(frame,[0,34,53],[2.8,-.03,.08],glide);
  const y=interpolate(frame,[0,35,58],[-.63,.10,0],glide);
  const z=interpolate(frame,[0,38,59],[-1.22,.18,0],coast);
  const yaw=interpolate(frame,[0,34,58],[1.38,-.14,.1],glide);
  const pitch=interpolate(frame,[0,47],[-.39,.10],coast);
  const roll=interpolate(frame,[0,46],[.29,-.08],glide);

  return (
    <div style={{position:'absolute',left:440,top:148,width:632,height:740}}>
      <ThreeCanvas width={632} height={740} camera={{position:[0,0,4.85],fov:42}} gl={{alpha:true,antialias:true,toneMapping:ACESFilmicToneMapping}} onCreated={({gl,scene})=>{
        gl.toneMappingExposure=1.14;
        environment.current=reflection(gl);
        scene.environment=environment.current.texture;
      }}>
        <directionalLight color="#ffffff" intensity={1.7} position={[2.5,3.4,4.5]}/>
        <directionalLight color="#0657e9" intensity={1.6} position={[-3.4,-1.2,-3]}/>
        <directionalLight color="#14f195" intensity={1.1} position={[3.6,-2.6,-2.4]}/>
        <pointLight color="#ffffff" intensity={3.2} distance={16} decay={1.6} position={[0,.1,3.2]}/>
        <group position={[x,y,z]} rotation={[pitch,yaw,roll]} scale={1.23} dispose={null}>
          {pieces.map((piece,i)=>(
            <mesh key={i} geometry={piece.geometry} material={chrome} position={[0,0,piece.z]}/>
          ))}
        </group>
      </ThreeCanvas>
    </div>
  );
};
