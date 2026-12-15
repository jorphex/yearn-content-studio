import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {useAssets} from '../../shared/assets';
import {C, FPS} from '../../shared/theme';
import rate from './rate.json';

export const FRAMES = 4 * FPS;

const token = staticFile('tokens/yvusd-token-official.png');
const coast = Easing.out(Easing.cubic);
const smooth = Easing.inOut(Easing.cubic);
const clamp = {extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const progress = (frame: number, start: number, end: number, easing = smooth) =>
  interpolate(frame,[start,end],[0,1],{...clamp,easing});
const rimLayers = [-16,-12,-8,-4];

function hookEntrance(frame: number, delay: number) {
  const age = frame-delay;
  const drop = progress(frame-delay/4,0,10,Easing.in(Easing.quad));
  const rebound = progress(age,10,16,Easing.out(Easing.quad));
  const rest = progress(age,16,25,Easing.inOut(Easing.sin));
  const squash = progress(age,7,10)*(1-progress(age,10,14,coast));
  const stretch = progress(age,12,16)*(1-progress(age,16,24));
  const y = -72 + 84*drop - 23*rebound + 11*rest;

  return {
    opacity:progress(age,0,8,coast),
    transform:`translateY(${y}px) scale(${1+.04*squash-.014*stretch}, ${1-.075*squash+.035*stretch})`,
  };
}

export const LockedYvUsdStables = () => {
  const frame = useCurrentFrame();
  const assets = useAssets();
  const lift = progress(frame,0,42,coast);
  const settle = progress(frame,42,86);
  const change = progress(frame,38,53);
  const reveal = progress(frame,49,66,coast);
  const detail = progress(frame,53,73,coast);
  const coinShift = progress(frame,46,74);
  const angleY = -32 + 42*lift - 10*settle;
  const angleX = 12 - 19*lift + 7*settle;
  const height = 36 - 51*lift + 15*settle;
  if (!assets) return null;

  return (
    <AbsoluteFill style={{backgroundColor:C.bg,color:C.ink,fontFamily:'Aeonik'}}>
      <AbsoluteFill style={{background:'radial-gradient(ellipse 405px 328px at 50% 70%, #152946 0%, #0e192b 49%, transparent 100%)'}}/>
      <Img src={assets.symbol} style={{position:'absolute',top:72,left:80,width:82,opacity:.85}}/>

      <div style={{position:'absolute',top:211,left:70,right:70,textAlign:'center',fontSize:126,fontWeight:700,lineHeight:.96,letterSpacing:-5,opacity:1-change,transform:`translateY(${-23*change}px)`}}>
        <div style={hookEntrance(frame,0)}>Comfortable</div>
        <div style={{color:C.blue,...hookEntrance(frame,4)}}>in stables</div>
      </div>
      <div style={{position:'absolute',top:217,left:65,right:65,textAlign:'center'}}>
        <div style={{fontSize:73,fontWeight:700,lineHeight:1,letterSpacing:-2.3,opacity:reveal,transform:`translateY(${18*(1-reveal)}px)`}}>
          Locked yvUSD
        </div>
        <div style={{marginTop:12,opacity:detail,transform:`translateY(${18*(1-detail)}px)`}}>
          <div style={{fontFamily:'AeonikFono',fontSize:208,fontWeight:700,letterSpacing:-7,lineHeight:.96,color:C.blue}}>{rate.display}</div>
          <div style={{marginTop:12,fontFamily:'AeonikMono',fontSize:38,color:C.ink}}>est APY</div>
        </div>
      </div>

      <div style={{position:'absolute',left:340,top:823,width:400,height:61,borderRadius:'50%',background:'#0009',filter:'blur(18px)',opacity:.78-.25*lift,transform:`translateY(${30*coinShift}px) scale(${1-.18*lift+.08*settle-.15*coinShift})`}}/>
      <div style={{position:'absolute',left:386,top:542,width:308,height:308,perspective:900,transform:`translateY(${height+48*coinShift}px) scale(${.91+.1*lift-.01*settle-.16*coinShift})`}}>
        <div style={{position:'absolute',inset:0,transformStyle:'preserve-3d',transform:`rotateX(${angleX}deg) rotateY(${angleY}deg) rotateZ(${-7*(1-settle)}deg)`}}>
          {rimLayers.map(depth=>(
            <div key={depth} style={{position:'absolute',inset:0,borderRadius:'50%',background:'linear-gradient(132deg,#293632,#738775 49%,#222c29 92%)',transform:`translateZ(${depth}px)`}}/>
          ))}
          <Img src={token} style={{position:'absolute',inset:0,width:'100%',height:'100%',borderRadius:'50%',display:'block',objectFit:'cover'}}/>
        </div>
      </div>
      <div style={{position:'absolute',top:943,left:0,right:0,textAlign:'center',color:C.ink,fontSize:34,fontWeight:700,opacity:detail}}>yearn.fi</div>
    </AbsoluteFill>
  );
};
