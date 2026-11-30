// The loop is filtered locally. Its level follows the waves sampled at the raft.
export function attachSurf(button) {
  if (!button || !window.AudioContext) return () => {};
  let context, source, filter, level, enabled = false;
  function prepare() {
    context = new AudioContext();
    const buffer = context.createBuffer(2,context.sampleRate*5,context.sampleRate);
    let seed=18945;
    for (let side=0;side<2;side++) {
      const data=buffer.getChannelData(side);
      for(let i=0;i<data.length;i++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        data[i]=seed/2147483648-1;
      }
    }
    source=context.createBufferSource();
    source.buffer=buffer;
    source.loop=true;
    filter=context.createBiquadFilter();
    filter.type='lowpass';
    filter.Q.value=.42;
    level=context.createGain();
    level.gain.value=0;
    source.connect(filter).connect(level).connect(context.destination);
    source.start();
  }
  button.addEventListener('click',async()=>{
    if(!context) prepare();
    await context.resume();
    enabled=!enabled;
    button.setAttribute('aria-pressed',String(enabled));
    button.textContent=enabled?'关闭海浪声':'开启海浪声';
    if(!enabled) level.gain.setTargetAtTime(0,context.currentTime,.08);
  });
  return (time,height,wind)=>{
    if(!enabled) return;
    const swell=.5+.5*Math.sin(time*1.13);
    filter.frequency.setTargetAtTime(520+wind*42+swell*670,context.currentTime,.13);
    level.gain.setTargetAtTime(.046+(.045+height*.12)*swell,context.currentTime,.12);
  };
}
