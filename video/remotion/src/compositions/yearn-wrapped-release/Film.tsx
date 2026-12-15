import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {useAssets} from '../../shared/assets';
import {C, FPS} from '../../shared/theme';
import {WrappedMark} from './WrappedMark';

export const FRAMES = FPS * 8.5;

const assets = {
  lockup: staticFile('yearn-wrapped/yearn-wrapped-lockup.svg'),
  sky: staticFile('yearn-wrapped/opening-sky.png'),
  recap: staticFile('yearn-wrapped/recap-background.png'),
  ledger: staticFile('yearn-wrapped/ledger.png'),
  streak: staticFile('yearn-wrapped/streak.png'),
};
const coast = Easing.out(Easing.cubic);
const clamp = {extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const ease = (frame: number, start: number, end: number, easing = Easing.inOut(Easing.cubic)) =>
  interpolate(frame,[start,end],[0,1],{...clamp,easing});
const softBlue = '#78b4ff';

export const YearnWrappedRelease = () => {
  const frame = useCurrentFrame();
  const loaded = useAssets();
  const opening = 1-ease(frame,53,70);
  const recap = ease(frame,56,71)*(1-ease(frame,158,174));
  const closing = ease(frame,174,195,coast);
  const corner = 1-ease(frame,162,175);
  const ledger = ease(frame,64,87,coast);
  const swap = ease(frame,105,127);
  const ledgerTitle = 1-ease(frame,103,117);
  const shareTitle = ease(frame,117,132,coast);
  const streak = ease(frame,112,133,coast);
  const cardExit = ease(frame,165,183);
  if (!loaded) return null;

  return (
    <AbsoluteFill style={{backgroundColor:C.bg,color:C.ink,fontFamily:'Aeonik',overflow:'hidden'}}>
      <Img src={assets.recap} style={{position:'absolute',inset:0,width:'100%',height:'100%',opacity:.83}}/>
      <Img src={assets.sky} style={{position:'absolute',inset:0,width:'100%',height:'100%',opacity:opening+.72*closing}}/>
      {frame<70 && (
        <AbsoluteFill style={{opacity:opening}}>
          <WrappedMark frame={frame}/>
        </AbsoluteFill>
      )}

      <Img src={assets.lockup} style={{position:'absolute',top:69,left:74,width:322,opacity:.85*corner}}/>

      <div style={{position:'absolute',top:292,left:74,right:56,opacity:opening,transform:`translateX(${-26*(1-opening)}px)`,fontSize:119,fontWeight:700,lineHeight:.97,letterSpacing:-5.6}}>
        <div>Your year</div>
        <div style={{color:C.blue,filter:'drop-shadow(0 6px 18px #071323)'}}>in yVaults</div>
      </div>

      <div style={{position:'absolute',top:163,left:76,right:76,opacity:recap,transform:`translateY(${18*(1-recap)}px)`,fontSize:93,fontWeight:700,lineHeight:.98,letterSpacing:-4.4}}>
        <div style={{position:'absolute',opacity:ledgerTitle,transform:`translateX(${-24*(1-ledgerTitle)}px)`}}>
          Replay your<div style={{color:softBlue}}>vault activity</div>
        </div>
        <div style={{position:'absolute',opacity:shareTitle,transform:`translateX(${30*(1-shareTitle)}px)`}}>
          Share your<div style={{color:softBlue}}>highlights</div>
        </div>
      </div>
      <AbsoluteFill style={{opacity:recap}}>
        <div style={{position:'absolute',top:418,left:75,width:930,height:367,overflow:'hidden',borderRadius:16,border:'1px solid #8bbcff3b',background:'#111820',
          boxShadow:'0 32px 80px #000a',opacity:ledger*(1-swap),
          transform:`perspective(1500px) translate3d(${-115*swap}px,${55*(1-ledger)-29*swap}px,${-115*(1-ledger)-225*swap}px) rotateY(${9*(1-ledger)+15*swap}deg)`}}>
          <Img src={assets.ledger} style={{position:'absolute',top:-70,left:0,width:'100%'}}/>
        </div>
        <div style={{position:'absolute',top:451,left:75,width:930,height:239,overflow:'hidden',borderRadius:16,border:'1px solid #e5c66e55',background:'#17150f',
          boxShadow:'0 32px 80px #000a',opacity:streak*(1-cardExit),
          transform:`perspective(1500px) translate3d(${171*(1-streak)-42*cardExit}px,${36*(1-streak)-20*cardExit}px,${-195*(1-streak)-170*cardExit}px) rotateY(${-23*(1-streak)+13*cardExit}deg)`}}>
          <Img src={assets.streak} style={{position:'absolute',top:-70,left:0,width:'100%'}}/>
        </div>
      </AbsoluteFill>

      <Img src={assets.lockup} style={{position:'absolute',top:493,left:181,width:718,opacity:closing,
        transform:`translateY(${25*(1-closing)}px) scale(${.94+.06*closing})`}}/>
    </AbsoluteFill>
  );
};
