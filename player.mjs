// Browser wheel events do not expose a reliable finger-up/momentum flag.
// Accept a fresh burst, not each pixel; ignore its decaying tail.
export function createGestureLatch(){
 let last=-Infinity,accepted=-Infinity,sign=0,sum=0,fired=false,peak=0,previous=0,decays=0;
 function reset(){last=accepted=-Infinity;sign=0;sum=peak=previous=decays=0;fired=false;}
 function push(delta,now,{freshContact=false}={}){
  if(!Number.isFinite(delta)||!Number.isFinite(now)||!delta||now<last)return 0;
  const magnitude=Math.abs(delta),direction=Math.sign(delta),gap=now-last;last=now;
  if(magnitude<.5)return 0;
  const renewed=fired&&now-accepted>240&&decays>=4&&previous<peak*.4&&magnitude>=18&&magnitude>previous*2.8;
  const reverse=direction!==sign&&magnitude>=8;
  // A delayed, already decaying tail is still the same gesture. A stronger
  // renewed impulse or a genuinely quiet interval remains immediately usable.
  const tailGap=fired&&direction===sign&&gap<650&&decays>=2&&magnitude<peak*.4&&magnitude<=previous*1.25;
  if(freshContact||(gap>220&&!tailGap)||reverse||renewed){sum=0;fired=false;peak=0;decays=0;sign=direction;}
  if(direction!==sign)return 0;
  decays=magnitude<previous*.97?decays+1:(magnitude>previous*1.15?0:decays);peak=Math.max(peak,magnitude);previous=magnitude;
  if(fired)return 0;
  sum+=magnitude;
  if(sum<14)return 0;
  fired=true;accepted=now;return direction;
 }
 return {push,reset};
}

const smooth = x => (x=Math.min(1,Math.max(0,x)), x*x*(3-2*x));

// Scene 0 is the hero. Seconds are independent of input magnitude.
// Capture the displayed camera before changing destination, including on interrupt.
export function createPlayer(seconds, {fade=.9, travel=.85, capture=()=>null}={}) {
  if(seconds.length<2 || seconds[0]!==0 ||
     seconds.slice(1).some(x=>!Number.isFinite(x)||x<=0) ||
     [fade,travel].some(x=>!Number.isFinite(x)||x<0)) throw Error('Invalid scene durations');
  const latch=createGestureLatch(), last=seconds.length-1;
  let index=0, previous=0, time=0, lead=0, origin=null, version=0, initialShade=0;
  function frame(){
    const moving=time<lead, cut=moving && previous===0 && index===1;
    const u=moving?time/lead:1;
    const outgoing=cut && u<.5;
    const shade=cut ? (outgoing ? initialShade+(1-initialShade)*smooth(time/(lead/2-Math.min(.03,lead/8)))
      : smooth((lead-time)/(lead/2-Math.min(.03,lead/8)))) : initialShade*(1-smooth(u));
    const progress=time>=lead+seconds[index]&&index?1:index?Math.min(1,Math.max(0,(time-lead)/seconds[index])):0;
    return {index, visible:outgoing?previous:index, origin, shade, version,
      camera:cut?(outgoing?0:1):smooth(u), progress,
      phase:moving?'transition':index&&progress<1?'action':'settled'};
  }
  function select(next){
    if(!Number.isInteger(next)||next<0||next>last||next===index)return false;
    const old=frame();
    origin=structuredClone(capture());
    previous=index; index=next; version++; time=0;
    initialShade=old.shade;
    lead=previous===0&&index===1?fade:travel;
    return true;
  }
  function input(delta,stamp,options){
    if((index===last && delta>0 && frame().phase==='settled') || (index===0 && delta<0)){
      latch.reset();return false;
    }
    const step=latch.push(delta,stamp,options);
    if(!step)return true;
    if(!select(index+step)){latch.reset();return false;}
    return true;
  }
  function tick(dt,ready=true){
    if(ready && Number.isFinite(dt)) time=Math.min(lead+seconds[index],time+Math.min(.05,Math.max(0,dt)));
    return frame();
  }
  return {input,frame,tick,navigate(next){latch.reset();return select(next);}};
}
