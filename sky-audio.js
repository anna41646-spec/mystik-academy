// One context per visit. All envelopes have finite lifetimes.
class SkyAudio{
 constructor(){
   this.song=new Audio('./sky-cup.mp3')
   this.song.loop=true
   this.song.preload='none'
 }
 start(settings){
   try{
     if(!this.ctx){
       const c=this.ctx=new (window.AudioContext||window.webkitAudioContext)()
       this.bus=c.createGain();this.bus.connect(c.destination)
       const buffer=c.createBuffer(1,c.sampleRate*2,c.sampleRate)
       const data=buffer.getChannelData(0)
       for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
       const wind=this.noise=c.createBufferSource()
       wind.buffer=buffer;wind.loop=true
       this.band=c.createBiquadFilter();this.band.type='bandpass'
       this.air=c.createGain();this.air.gain.value=0
       wind.connect(this.band).connect(this.air).connect(this.bus);wind.start()
     }
     this.volume(settings)
     this.ctx.resume().catch(()=>{})
     if(settings.music)this.song.play().catch(()=>{})
   }catch{}
 }
 volume(settings){
   this.song.volume=settings.music/160
   if(this.bus)this.bus.gain.value=settings.fx/100
 }
 stop(){this.song.pause();this.ctx?.suspend().catch(()=>{})}
 dispose(){this.song.pause();this.song.removeAttribute('src');this.song.load();this.ctx?.close().catch(()=>{})}
 tick(p,final){
   if(!this.ctx)return
   const c=this.ctx,t=c.currentTime
   if(t-(this.last??-1)<.09)return
   this.last=t
   this.band.frequency.setTargetAtTime(190+p.v*3+(p.boost?480:0),t,.08)
   this.air.gain.setTargetAtTime(.00045*p.v+(p.drift?.07:0),t,.09)
   const rate=final?1.115:1
   if(this.song.playbackRate!==rate)this.song.playbackRate=rate
 }
 cue(type,id=0){
   if(!this.ctx||!this.bus.gain.value)return
   const c=this.ctx
   const spec={start:[540,1060,.3],falseStart:[210,70,.46],count:[400,404,.1],drift:[160,580,.32],collision:[120,38,.22],cast:[180+35*id,1100-39*id,.18+id%4*.06],deflect:[710,1460,.28],attack:[840,490,.25],damage:[230,65,.4],crystal:[1180,1660,.14],boost:[112,680,.52],ring:[310,1020,.38],shortcut:[510,1220,.38],loot:[560,1380,.35],lap:[400,810,.5],finish:[530,1060,.6],win:[660,1320,.86],loss:[410,210,.68],overheat:[480,52,.39],pass:[490,210,.18],danger:[480,380,.16]}[type]
   if(!spec)return
   const [f,end,d]=spec
   const hit=['collision','damage','overheat'].includes(type)
   const bloom=['loot','finish','win','loss','cast','crystal'].includes(type)
   for(let i=0;i<(bloom?3:1);i++){
     const v=c.createGain(),o=c.createOscillator(),t=c.currentTime+i*d*.25
     o.type=hit?'sawtooth':id%2?'triangle':'sine'
     o.frequency.setValueAtTime(f*(1+i*.25),t)
     o.frequency.exponentialRampToValueAtTime(end*(1+i*.25),t+d)
     v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.11/(1+i),t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+d)
     o.connect(v).connect(this.bus);o.start(t);o.stop(t+d+.02)
   }
   if(type==='finish'||type==='win'||hit){
     const n=c.createBufferSource(),g=c.createGain(),band=c.createBiquadFilter()
     n.buffer=this.noise.buffer;band.type='bandpass';band.frequency.value=hit?400:980
     n.connect(band).connect(g).connect(this.bus)
     const t=c.currentTime
     g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.29,t+(hit?.015:.3));g.gain.exponentialRampToValueAtTime(.001,t+(hit?.21:1.75))
     n.start();n.stop(t+1.8)
   }
 }
}
