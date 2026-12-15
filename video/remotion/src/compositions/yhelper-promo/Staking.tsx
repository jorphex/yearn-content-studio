import {useCurrentFrame} from 'remotion';
import {C} from '../../shared/theme';
import {ease, line, mono, muted, Panel, Stage} from './Stage';
import data from './data.json';

const categories = [
  {name:'Staking',color:'#60a5fa'},
  {name:'Vote Boost',color:'#387df0'},
  {name:'Migrated veYFI',color:'#ab92f3'},
  {name:'Liquid lockers',color:'#75e6ba'},
];
const {activity, activityDate, epochs, participation, trend} = data.styfi;
const columns = '1fr .85fr 1fr 1.15fr';
const right = {textAlign:'right'} as const;
const dateStyle = {fontFamily:mono,fontSize:17,color:muted};
const panel = {top:438,padding:'22px 30px 25px'};
const x = (position: number) => 68 + 793 * position;
const y = (value: number) => 128 - (value-2916)*13;
const trendPath = trend.points.map(({position,value}, i)=>`${i?'L':'M'}${x(position)} ${y(value)}`).join(' ');
const trendLast = trend.points[trend.points.length-1];
const componentColors = ['#60a5fa','#ab92f3','#75e6ba'];

export const YHelperStaking = () => {
  const frame = useCurrentFrame();
  const draw = ease(frame, 9, 49);
  const change = ease(frame, 27, 48);
  const table = ease(frame, 60, 77);
  const epochEntry = ease(frame, 118, 138);
  const keys = ease(frame, 131, 153);
  const share = ease(frame, 185, 214);

  return (
    <Stage route="styfi" headlines={[
      {start:0,lines:['Track','YFI participation']},
      {start:61,lines:['Watch','stYFI activity']},
      {start:117,lines:['Compare','reward epochs']},
      {start:174,lines:['Break down','participation']},
    ]}>
      <Panel from={2} to={21} style={{...panel,opacity:ease(frame,2,21)*(1-ease(frame,53,64))}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <div>
            <strong style={{fontSize:30}}>Participation trend</strong>
            <div style={{...dateStyle,marginTop:4}}>Total tracked YFI</div>
          </div>
          <div style={{...right,opacity:change,transform:`translateY(${14*(1-change)}px)`}}>
            <strong style={{fontSize:46,color:'#a8cdff',lineHeight:1}}>{trend.net7d} YFI</strong>
            <div style={{...dateStyle,marginTop:5}}>7-day change</div>
          </div>
        </div>
        <svg width="100%" height="155" viewBox="0 0 868 155" style={{marginTop:8}} aria-label="Total tracked YFI from November 21 to 28">
          {[2916,2920,2924].map(value=>(
            <g key={value}>
              <line x1={x(0)} x2={x(1)} y1={y(value)} y2={y(value)} stroke={line}/>
              <text x={0} y={y(value)+5} fill={muted} fontFamily={mono} fontSize={15}>{value.toLocaleString('en-US')}</text>
            </g>
          ))}
          <path d={trendPath} pathLength={1} fill="none" stroke="#6daaff" strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1-draw}/>
          <circle cx={x(trendLast.position)} cy={y(trendLast.value)} r={4.5} fill="#a8cdff" opacity={ease(frame,44,51)}/>
          <text x={x(0)} y={152} fill={muted} fontFamily={mono} fontSize={15}>{trend.firstDate}</text>
          <text x={x(1)} y={152} fill={muted} textAnchor="end" fontFamily={mono} fontSize={15}>{trend.lastDate} · UTC</text>
        </svg>
      </Panel>

      <Panel from={60} to={77} style={{...panel,opacity:table*(1-ease(frame,110,122))}}>
        <div style={{display:'grid',gridTemplateColumns:columns,padding:'0 4px 13px',...dateStyle}}>
          <span>{activityDate}</span><span>Product</span><span>Action</span><span style={right}>Amount</span>
        </div>
        {activity.map(({time,product,action}, i)=>{
          const reveal = ease(frame, 62+4*i, 76+4*i);
          return (
            <div key={time} style={{display:'grid',gridTemplateColumns:columns,alignItems:'center',padding:'12px 4px',borderTop:`1px solid ${line}`,opacity:reveal,transform:`translateX(${16*(1-reveal)}px)`}}>
              <span style={{...dateStyle,fontSize:20}}>{time}</span>
              <span style={{fontSize:24}}>{product}</span>
              <strong style={{fontSize:25,color:i===0?'#a8cdff':C.ink}}>{action}</strong>
              <span style={{...right,fontSize:20}}>{trend.activityAmounts[i]}</span>
            </div>
          );
        })}
      </Panel>

      <Panel from={118} to={138} style={{...panel,opacity:epochEntry*(1-ease(frame,165,178))}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',marginBottom:19}}>
          <strong style={{fontSize:30}}>Finalized epochs</strong>
          <div style={{...dateStyle,color:'#a8cdff'}}>Vote Boost share</div>
        </div>
        {epochs.map(({epoch,shares,voteBoost}, i)=>{
          const reveal = ease(frame, 121+7*i, 146+7*i);
          return (
            <div key={epoch} style={{display:'grid',gridTemplateColumns:'123px 1fr 108px',alignItems:'center',gap:16,padding:'12px 0',borderTop:`1px solid ${line}`}}>
              <span style={{fontSize:25,fontWeight:700,whiteSpace:'nowrap'}}>Epoch {epoch}</span>
              <div style={{height:19,display:'flex',borderRadius:3,overflow:'hidden',background:'#283241'}}>
                {shares.map((piece, j)=>(
                  <div key={categories[j].name} style={{width:`${piece*reveal*100}%`,background:categories[j].color,borderRight:j<3?'2px solid #121a23':undefined}}/>
                ))}
              </div>
              <strong style={{...right,fontSize:28,color:'#a8cdff',opacity:reveal}}>{voteBoost}</strong>
            </div>
          );
        })}
        <div style={{display:'flex',alignItems:'center',columnGap:19,marginTop:13,opacity:keys}}>
          {categories.map(({name,color})=>(
            <div key={name} style={{display:'flex',alignItems:'center',gap:7,...dateStyle}}>
              <span style={{width:8,height:8,background:color}}/>{name}
            </div>
          ))}
        </div>
      </Panel>

      <Panel from={174} to={195} style={panel}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline'}}>
          <strong style={{fontSize:31}}>Tracked participation</strong>
          <span style={dateStyle}>{trend.observedAt}</span>
        </div>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:16}}>
          <div><strong style={{fontSize:55,lineHeight:1,letterSpacing:-1.8}}>{trend.tracked}</strong><span style={{marginLeft:8,fontSize:25,color:muted}}>YFI</span></div>
          <span style={{fontSize:24,color:'#a8cdff'}}>{participation.share} of supply</span>
        </div>
        <div style={{display:'flex',height:12,marginTop:17,borderRadius:3,overflow:'hidden',background:'#29323e'}}>
          {trend.components.map(({name,ratio},i)=><div key={name} style={{width:`${100*ratio*share}%`,height:'100%',background:componentColors[i]}}/>)}
        </div>
        <div style={{display:'flex',justifyContent:'space-between',marginTop:14,opacity:share}}>
          {trend.components.map(({name,amount},i)=>(
            <div key={name} style={{display:'flex',gap:8,alignItems:'center',...dateStyle}}>
              <span style={{width:8,height:8,background:componentColors[i]}}/>{name} <strong style={{color:C.ink}}>{amount}</strong>
            </div>
          ))}
        </div>
      </Panel>
    </Stage>
  );
};
