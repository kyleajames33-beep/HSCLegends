import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

// Frequency sweep, duration, delay. Short, quiet cues only after opting in.
const notes={
  step:[[228,82,.14,0],[82,51,.17,.19]],
  wait:[[215,215,.12,0],[215,215,.12,.15]],
  rescue:[[392,392,.25,0],[494,494,.26,.1],[587,587,.4,.22]],
  sabre:[[1047,196,.24,.12],[1320,220,.29,.37],[165,49,.22,.54]],
  bow:[[315,880,.3,0],[1568,392,.24,.28],[1175,294,.24,.38],[90,44,.47,.55]],
  hammer:[[180,72,.28,.1],[125,32,.54,.41],[78,41,.42,.52],[495,147,.33,.51]],
  slash:[[660,128,.22,.12],[170,52,.24,.4]],
  volley:[[720,195,.19,0],[810,240,.19,.12],[910,280,.21,.24]],
  nova:[[65,352,.55,0],[180,43,.48,.44],[720,180,.29,.5]],
  guard:[[352,330,.3,0],[523,494,.45,.04]],
  evade:[[242,584,.2,0]],
  hit:[[135,38,.34,0],[104,46,.22,.065]],
};

export function useCues(label='Campaign sounds'){
  const audio=useRef<AudioContext|null>(null);
  const [enabled,setEnabled]=useState(false);
  const [failed,setFailed]=useState(false);
  useEffect(()=>()=>{void audio.current?.close();},[]);

  function play(event:keyof typeof notes){
    const ctx=audio.current;
    if(!ctx||!enabled||ctx.state!=='running')return;
    for(const [from,to,length,delay] of notes[event]){
      const osc=ctx.createOscillator();
      const gain=ctx.createGain();
      const when=ctx.currentTime+delay;
      osc.type=event==='rescue'||event==='guard'?'sine':'triangle';
      osc.frequency.setValueAtTime(from,when);
      osc.frequency.exponentialRampToValueAtTime(to,when+length);
      gain.gain.setValueAtTime(0,when);
      gain.gain.linearRampToValueAtTime(.06,when+.012);
      gain.gain.exponentialRampToValueAtTime(.0001,when+length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(when);
      osc.stop(when+length+.01);
    }
  }

  async function toggle(){
    try {
      if(enabled){
        void audio.current?.close();
        audio.current=null;
        setEnabled(false);
      }else{
        const ctx=audio.current??=new AudioContext();
        await ctx.resume();
        setEnabled(ctx.state==='running');
      }
    } catch { setFailed(true); }
  }

  const control=<button type="button" onClick={toggle} disabled={failed}
    aria-label={failed?'Sound unavailable':label} aria-pressed={enabled}>
    {enabled?<Volume2 size={19} color="#83ffdb"/>:<VolumeX size={19}/>}
  </button>;
  return {control,play};
}
export type Cues=ReturnType<typeof useCues>;
