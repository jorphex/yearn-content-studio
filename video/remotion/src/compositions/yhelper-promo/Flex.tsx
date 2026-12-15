import {useCurrentFrame} from 'remotion';
import {C} from '../../shared/theme';
import {ease, line, mono, muted, Panel, Stage} from './Stage';
import data from './data.json';

const {market, healthDate, activeTroves, medianLtv, research} = data.flex;
const {wallet, capacity, redemption} = research;
const panel = {top:438,padding:'24px 30px 26px'};
const dateStyle = {fontFamily:mono,fontSize:17,color:muted};

export const YHelperFlex = () => {
  const frame = useCurrentFrame();
  const lookup = ease(frame, 7, 24);
  const searched = ease(frame, 24, 43);
  const filter = ease(frame, 185, 195);
  const highlight = ease(frame, 199, 216);
  const visibleAddress = wallet.addressLabel.slice(0, Math.ceil(wallet.addressLabel.length*lookup));

  return (
    <Stage route="flex" headlines={[
      {start:0,lines:['Look up','trove performance']},
      {start:64,lines:['Estimate','borrowing capacity']},
      {start:120,lines:['Inspect','trove health']},
      {start:175,lines:['Trace','redemptions']},
    ]}>
      <Panel from={2} to={21} style={{...panel,opacity:ease(frame,2,21)*(1-ease(frame,56,68))}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline'}}>
          <strong style={{fontSize:31}}>Performance</strong>
          <span style={dateStyle}>{wallet.periodLabel}</span>
        </div>
        <div style={{display:'flex',gap:11,marginTop:17,fontFamily:mono,fontSize:20}}>
          <div style={{display:'flex',alignItems:'center',flex:1,minHeight:48,padding:'0 13px',background:'#0e141b',border:`1px solid ${line}`,borderRadius:5}}>
            <span style={{color:muted,marginRight:15}}>Wallet address</span>
            {visibleAddress}
            <span style={{width:2,height:23,marginLeft:4,background:C.blue,opacity:1-searched}}/>
          </div>
          <div style={{display:'grid',placeItems:'center',padding:'0 15px',border:`1px solid ${line}`,borderRadius:5,color:'#a8cdff',background:`rgba(6,117,249,${.10+.17*searched})`}}>View P&amp;L</div>
        </div>
        <div style={{display:'flex',gap:12,alignItems:'center',marginTop:15,fontFamily:mono,fontSize:18,color:muted}}>
          <span style={{marginRight:6}}>Borrowing</span>
          {[7,30,90].map(days=><span key={days} style={{padding:'5px 10px',borderRadius:4,background:days===7?'#1b324f':'transparent',color:days===7?'#a8cdff':muted}}>{days}d</span>)}
        </div>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'end',marginTop:15,paddingTop:14,borderTop:`1px solid ${line}`,opacity:searched,transform:`translateY(${14*(1-searched)}px)`}}>
          <div>
            <strong style={{fontSize:59,letterSpacing:-1.8,color:'#a8cdff',lineHeight:1}}>{wallet.pnl}</strong>
            <div style={{fontSize:22,marginTop:5}}>7-day profit or loss</div>
          </div>
          <span style={{...dateStyle,paddingBottom:4}}>{wallet.covered} troves covered</span>
        </div>
      </Panel>

      <Panel from={65} to={83} style={{...panel,opacity:ease(frame,65,83)*(1-ease(frame,110,123))}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline'}}>
          <strong style={{fontSize:33}}>{market}</strong>
          <span style={dateStyle}>{capacity.observedAt}</span>
        </div>
        {capacity.rows.map(({rate,amount,ratio}, index)=>{
          const reveal = ease(frame, 70+13*index, 90+14*index);
          return (
            <div key={rate} style={{display:'grid',gridTemplateColumns:'112px 1fr 190px',gap:15,alignItems:'center',marginTop:18,paddingTop:13,borderTop:`1px solid ${line}`,opacity:reveal}}>
              <span style={{fontSize:29}}>{rate}</span>
              <div style={{height:10,background:'#263443',borderRadius:2}}><div style={{width:`${100*ratio*reveal}%`,height:'100%',background:'#6daaff',borderRadius:2}}/></div>
              <strong style={{fontSize:29,textAlign:'right',color:index?'#a8cdff':C.ink}}>{amount} USDC</strong>
            </div>
          );
        })}
        <div style={{fontSize:18,fontFamily:mono,color:muted,marginTop:19}}>Idle USDC + redeemable lower-rate debt</div>
      </Panel>

      <Panel from={121} to={140} style={{...panel,opacity:ease(frame,121,140)*(1-ease(frame,165,179))}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline'}}>
          <strong style={{fontSize:36}}>{market}</strong>
          <span style={dateStyle}>{healthDate}</span>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',marginTop:19,paddingTop:19,borderTop:`1px solid ${line}`}}>
          <div style={{opacity:ease(frame,129,147)}}>
            <strong style={{fontSize:65,color:'#a8cdff',lineHeight:1}}>{activeTroves}</strong>
            <div style={{fontSize:23,marginTop:6}}>Active borrowing positions</div>
          </div>
          <div style={{paddingLeft:25,borderLeft:`1px solid ${line}`,opacity:ease(frame,136,156)}}>
            <strong style={{fontSize:65,lineHeight:1}}>{medianLtv}</strong>
            <div style={{fontSize:23,marginTop:6}}>Median loan-to-value</div>
          </div>
        </div>
      </Panel>

      <Panel from={174} to={195} style={panel}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <strong style={{fontSize:31}}>Market activity</strong>
          <span style={{...dateStyle,padding:'8px 11px',borderRadius:5,border:`1px solid ${line}`,background:'#14243a',color:'#a8cdff'}}>Event · {frame < 189 ? 'All events' : 'Redemptions'} ⌄</span>
        </div>
        <div style={{opacity:filter,transform:`translateY(${18*(1-filter)}px)`}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,borderTop:`1px solid ${line}`,marginTop:20,paddingTop:17}}>
            <div>
              <strong style={{fontSize:33}}>{redemption.market}</strong>
              <div style={{fontSize:22,color:muted,marginTop:6}}>{redemption.troves} trove · up to {redemption.rate}</div>
            </div>
            <div style={{textAlign:'right'}}>
              <strong style={{fontSize:48,letterSpacing:-1,color:'#a8cdff'}}>{redemption.amount}</strong>
              <div style={{color:muted,fontSize:19}}>USDC redeemed</div>
            </div>
          </div>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',borderTop:`1px solid ${line}`,marginTop:18,paddingTop:14}}>
            <span style={dateStyle}>{redemption.date}</span>
            <span style={{color:'#a8cdff',fontSize:23,fontWeight:700,lineHeight:'30px',opacity:.58+.42*highlight}}>View transaction ↗</span>
          </div>
        </div>
      </Panel>
    </Stage>
  );
};
