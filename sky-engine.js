// Ignarion • All pilots share the same flight, contact and timing rules.
// s follows the course centreline in metres. x and y span [-1,1], y down.
class SkyRace {
  constructor(config={},emit=()=>{}){
    this.config=config
    this.emit=emit
    this.level=config.level||0
    this.mode=config.mode||0
    this.difficulty=config.difficulty||0
    this.seed=config.seed??(Math.random()*4294967296>>>0)
    this.t=-3
    this.accumulator=0
    this.tutorial=!this.level&&!this.mode&&!this.difficulty&&config.tutorial!==false?[
      [0.25,'Веди пальцем крізь золоте кільце'],
      [2.4,'Підбери мішечок і торкнися закляття'],
      [6,'Подвійний дотик — удар паличкою'],
      [10,'На повороті затисни дрифт'],
      [12,'Відпусти дрифт до перегріву!'],
      [16,'Іди за суперником і виривайся з потоку']
    ]:[]
    this.lap=[3180,3480,3760,4090,4360,4670,4890,5220,5530,5860][this.level]
    this.survival=this.mode===1||this.mode===2
    this.laps=this.survival?Math.ceil(42000/this.lap):[4,5].includes(this.mode)?2:3
    this.total=this.lap*this.laps
    this.nextCut=30
    this.dragon=this.mode===6?740:null
    this.done=false
    this.results=[]
    this.replay=[]
    this.rear=false
    this.dx=this.dy=0
    this.objects=[]
    this.contactsAt=new Float64Array(36)
    this.mirror=this.mode===7?-1:1
    this.skill=Math.min(.99,.16+this.difficulty*.14+this.level*.027)
    this.buildCourse()
    const stats=[[2,4,3,3],[3,5,4,2],[4,3,3,4],[5,2,5,2],[3,2,2,5],[5,4,3,3]]
    this.players=[config.name||'Ви','Арден','Еліра','Нокс','Селена','Кай'].slice(0,this.mode===4?1:6).map((name,id)=>{
      const broom=[config.broom||0,4,1,2,5,3][id]
      return {id,name,broom,stats:id?stats[broom]:config.stats||stats[broom],skill:this.skill,
        x:[0,-.76,.76,.29,-.52,.57][id],y:[0,.12,.12,-.96,-.43,-.43][id],s:[0,0,0,0,0,0][id],
        v:0,vx:0,vy:0,lean:0,boost:0,drift:0,combo:0,comboUntil:0,overheat:0,comboDrift:0,
        shake:0,shortcut:0,draft:0,ram:0,hp:5,gems:0,score:0,slots:[0,0],checkpoint:0,
        out:false,finished:false,finishTime:null,laps:0,think:0,avoidUntil:0,input:{},ty:0,tx:0,
        look:0,previous:0,place:id+1,charge:0,activeDrift:false,braking:false,
        stun:0,frozen:0,slow:0,frog:0,immune:0,invisible:0,bats:0}
    })
    this.me=this.players[0]
    this.magic=new SkyMagic(this)
    this.buckets=[]
    for(const o of this.objects){
      const index=Math.floor(o.s/200)
      ;(this.buckets[index]??=[]).push(o)
    }
    this.lastPlace=this.place()
  }
  random(){
    this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0
    return this.seed/4294967296
  }
  static bound(v,b=1){return Math.max(-b,Math.min(b,v))}
  // Keep the map, projected bends and steering cues on one periodic profile.
  buildCourse(){
    const L=this.level,turns=[2,3,4,3,5,4,6,5,6,7][L]
    const path=this.path=[]
    for(let i=0;i<256;i++){
      const a=i*Math.PI/128
      const r=.72+(.075+.013*L)*Math.cos(turns*a+L)+.068*Math.sin(3*a+L*.72)
      path.push({x:this.mirror*r*Math.sin(a),y:-r*Math.cos(a)*(.83+L%3*.08),
        width:1.04-.012*L+.09*Math.sin(3*a+L)+.04*Math.sin(5*a-L),
        height:.62*Math.sin((2+L%4)*a+L)+.32*Math.sin((5+L%5)*a)})
    }
    for(let i=0;i<256;i++){
      const a=path[(i+246)%256],b=path[i],c=path[(i+10)%256]
      const cross=(b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x)
      b.curve=SkyRace.bound(18*cross)
    }
    const themes=[
      ['books','cannon'],['hedge','flower'],['tree','spider','web'],['rock','shard'],
      ['tentacle','vortex'],['gear','pendulum','platform'],['dragon','fire'],
      ['ice','rock'],['lightning','platform'],['fire','hedge','ice','lightning']
    ][L]
    const warnings={books:'Зграя книг',cannon:'Постріл гармати',hedge:'Рухома огорожа',flower:'Хижа квітка',
      tree:'Падає дерево',spider:'Павук',web:'Павутиння',rock:'Обвал',shard:'Кристали',
      tentacle:'Щупальце',vortex:'Вир',gear:'Шестерня',pendulum:'Маятник',platform:'Платформа',
      dragon:'Дракон',fire:'Вогняний потік',ice:'Крижаний обвал',lightning:'Блискавка'}
    const cuts=[['window','arch','stairs'],['root','arch','wall'],['root','bridge','cave'],
      ['waterfall','cave','wall'],['bridge','waterfall','tower'],['stairs','tower','window'],
      ['cave','arch','bridge'],['wall','cave','waterfall'],['tower','bridge','window'],['stairs','wall','arch']][L]
    const labels={window:'Вікно академії',arch:'Вузька арка',stairs:'Рухомі сходи',root:'Під корінням',
      wall:'Зникаюча стіна',bridge:'Під мостом',waterfall:'За водоспадом',tower:'Покинута вежа',cave:'Печера'}
    for(let j=0;j<this.laps;j++){
      const start=this.lap*j,phase=Math.min(2,j)
      const add=(kind,d,x=0,y=0,rx=.28,ry=.42,type='',label='')=>{
        const o={kind,s:start+d,x:this.mirror*x,y,rx,ry,type,label,baseX:this.mirror*x,baseY:y,
          used:kind==='ring'?[]:false}
        this.objects.push(o)
        return o
      }
      const n=10+L
      for(let i=0;i<n;i++){
        const d=200+i*(this.lap-390)/(n-1)
        const a=i*(1.46+L*.071)+L*.94+phase*.81
        const x=i===0&&L===0?0:Math.sin(a)*.69
        const y=L===0?(i%4===2?-.52:0):Math.sin(a*.84)*.67
        add('ring',d,x,y)
        if((i+L)%4===2)add('ring',d+95,x*.88,y*.92)
        if(phase===2&&i%3===1)add('ring',d,-x,-y)
        if(i===0||((i+L)%3===1&&phase===0&&L<7))continue
        const type=themes[(i+phase)%themes.length]
        const wide=['tree','hedge','platform','fire'].includes(type)
        add('hazard',d+115,x>.2?-.42:.42,y>0?-.3:.3,wide?.46:.23,wide?.24:.38,type,warnings[type])
        if((phase>0||this.difficulty>=3||this.mode===9)&&i%3===0){
          const second=themes[(i+1)%themes.length]
          add('hazard',d-55,x<0?.55:-.55,.5,.24,.31,second,warnings[second])
        }
      }
      for(let i=0;i<2+Number(phase===2);i++){
        const type=cuts[i],high=['window','stairs','tower'].includes(type)
        const y=high?-.74:['root','bridge'].includes(type)?.74:(i%2?.54:-.54)
        const cut=add('shortcut',this.lap*[.168,.631,.402][i],(i+L)%2?.84:-.84,y,.19,.28,type,labels[type])
        cut.length=700
      }
      for(let i=1;i<=3;i++)add('checkpoint',this.lap*i/4)
      add('finish',this.lap)
    }
  }
  sample(s,key){
    const u=((s/this.lap%1)+1)%1*256,i=Math.floor(u)
    return this.path[i&255][key]*(1-u+i)+this.path[(i+1)&255][key]*(u-i)
  }
  map(s,p){
    if(p?.shortcut>0&&p.cut){
      const o=p.cut,a=this.map(o.s),b=this.map(o.s+o.length)
      const u=Math.min(1,Math.max(0,(s-o.s)/o.length))
      return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u}
    }
    return {x:this.sample(s,'x'),y:this.sample(s,'y')}
  }
  width(s){return this.sample(s,'width')}
  elevation(s){return this.sample(s,'height')}
  curve(s){return this.sample(s,'curve')}
  move(dx,dy=0){
    if(this.t<0||this.done)return
    this.dx=SkyRace.bound(this.dx+dx*3.1,2)
    this.dy=SkyRace.bound(this.dy+dy*3.3,2)
  }
  cast(){if(!this.done&&this.t>=0)this.magic.cast(this.me)}
  use(i=0){if(!this.done&&this.t>=0)return this.magic.use(this.me,i)}
  combine(){if(!this.done&&this.t>=0)return this.magic.combine(this.me)}
  message(text){this.emit('message',{text})}
  advance(o,time=this.t){
    if(o.kind!=='hazard'||o.tick===time)return
    o.tick=time
    const a=time*(1.35+.75*this.skill)+o.s*.041
    const fall=['tree','rock','ice','spider','tentacle','flower'].includes(o.type)
    o.x=SkyRace.bound(o.baseX+Math.sin(a)*(o.type==='pendulum'?.68:fall?.08:.35)*this.mirror)
    o.y=SkyRace.bound(o.baseY+(fall?.56:.19)*Math.cos(a*1.14))
  }
  // Each pilot samples the next section, then commits to a line until the next decision.
  decide(p){
    const skill=Math.min(.99,p.skill+(p.laps===this.laps-1?.07:0)),t=this.t,id=p.id
    p.think=t+.075+(1-skill)*.28+this.random()*.08
    let best=-9,goal=null,threat=null
    const bucket=Math.floor(p.s/200)
    for(let k=bucket;k<=bucket+2;k++){
      const list=this.buckets[k]
      if(!list)continue
      for(const o of list){
        const d=o.s-p.s
        if(d<5||d>310||o.used===true||o.used?.[id])continue
        if(o.kind==='hazard'){
          this.advance(o)
          if(d<150&&Math.abs(o.x-p.x)<o.rx+.16&&Math.abs(o.y-p.y)<o.ry+.12)threat=o
          continue
        }
        let value=0
        if(o.kind==='shortcut'&&(id===4||this.random()<skill*.46))value=4
        if(o.kind==='ring')value=1.6+(id===5?.5:0)
        if(o.kind==='bag'&&p.slots.includes(0))value=id===3?2.45:1.4
        if(o.kind==='crystal'&&(p.gems<10||this.mode===5))value=this.mode===5?3:1.15
        if(!value)continue
        value-=d*.004+Math.abs(o.x-p.x)*.18+Math.abs(o.y-p.y)*.14
        if(value>best){best=value;goal=o}
      }
    }
    const err=(1-skill)*(id===5?.93:.67)
    const miss=this.random()<err*.58
    let x=goal&&!miss?goal.x:.76*Math.sin(p.s*.007+id)
    let y=goal&&!miss?goal.y:.74*Math.cos(p.s*.011+id)
    if(id===1&&Math.abs(this.me.s-p.s)<64&&!this.me.invisible&&this.random()<.54+skill*.34){
      x=this.me.x+this.me.vx*.12;y=this.me.y
    }
    if(id!==1)for(const other of this.players){
      const d=other.s-p.s
      if(!other.out&&!other.finished&&d>0&&d<45&&Math.abs(other.x-p.x)<.38&&Math.abs(other.y-p.y)<.48){
        if(id===4)y=other.y>0?-.9:.9
        else x=other.x>0?-.85:.85
      }
    }
    if(threat&&!miss&&this.random()<.50+skill*.48){
      if(threat.rx>.35)y=threat.y>0?-.8:.8
      else x=threat.x>0?-.8:.8
    }
    p.tx=SkyRace.bound(x+(this.random()-.5)*err)
    p.ty=SkyRace.bound(y+(this.random()-.5)*err)
    if(p.drift>0)p.input.drift=p.drift<p.release
    else{
      p.input.drift=Math.abs(this.curve(p.s))>.18&&this.random()<(id===2?.7:.06)+skill*.27
      p.release=id===2?2.13:.52+skill*1.8+this.random()*(id===5?1.64:.38)
    }
    p.input.brake=miss&&this.random()<.12+.32*(1-skill)
    p.input.boost=true
  }
  fly(p,dt,controls){
    const bound=SkyRace.bound
    for(const k of ['boost','shake','ram','overheat'])p[k]=Math.max(0,p[k]-dt)
    if(this.t>p.comboUntil)p.combo=0
    if(p.id){
      if(p.think<=this.t)this.decide(p)
      controls=p.input
      controls.x=bound((p.tx-p.x)*2.8)
      controls.y=bound((p.ty-p.y)*2.8)
      if(p.avoidUntil>this.t)controls.x=p.avoid
    }
    const [speed,handling,accel,weight]=p.stats
    const turn=this.curve(p.s)
    const impaired=p.stun>0||p.frozen>0
    let steer=controls.x||0,lift=controls.y||0
    if(!p.id){
      const dx=bound(this.dx,dt*4),dy=bound(this.dy,dt*4)
      this.dx-=dx;this.dy-=dy
      steer+=dx/(dt*2);lift+=dy/(dt*2)
    }
    if(!controls.drift){
      if(p.drift>=.35&&!impaired){
        const grade=p.drift>=1.9?3:p.drift>=1.1?2:1
        this.boost(p,.34+grade*.37,'drift')
        this.emit('drift',{p,grade})
      }
      p.drift=0;p.activeDrift=false
    }else if(!p.overheat&&!impaired&&p.v>38&&(Math.abs(turn)>.115||Math.abs(steer)>.27||p.drift>0)){
      p.activeDrift=true
      p.drift+=dt
      if(p.drift>=3.2){
        p.drift=0;p.boost=0;p.overheat=1.45;p.combo=0;p.activeDrift=false
        this.emit('overheat',{p})
        if(!p.id)this.message('Перегрів мітли!')
      }
    }
    const wind=[7,8,9].includes(this.level)?Math.sin(p.s*.015)*(.23+.16*this.skill):0
    const slide=p.drift?Math.sign(turn||steer)*.38:0
    const response=dt*(p.drift?5:9+handling*1.9)
    const control=(1.68+handling*.14)*(p.frog?.52:1)
    p.vx+=((impaired?0:steer*control+slide+wind)-p.vx)*response
    p.vy+=((impaired?0:lift*control)-p.vy)*response
    p.x=bound(p.x+bound(p.vx,5)*dt)
    p.y=bound(p.y+bound(p.vy,5)*dt)
    p.lean+=(bound(.26*p.vx+.48*turn+slide)-p.lean)*dt*7
    let drafting=false
    for(const q of this.players){
      if(q.out||q.finished||q.invisible||q.cut!==p.cut&&(q.cut||p.cut))continue
      const gap=q.s-p.s
      if(gap>21&&gap<110&&Math.abs(q.x-p.x)<.32&&Math.abs(q.y-p.y)<.38){drafting=true;break}
    }
    p.draft=Math.max(0,Math.min(1.3,p.draft+dt*(drafting?1:-.65)))
    const gas=p.id||controls.boost||this.config.auto!==false
    p.braking=!!controls.brake
    const factor=p.frozen?.19:p.stun?.29:p.overheat?.47:p.frog?.53:p.slow?.58:p.ram?.71:1
    const cruise=(91+4*speed)*(1+.03*Math.ceil(p.gems/3))
    const target=(controls.brake?(gas?30:8):gas?cruise:15)*factor*(p.drift?.94:1)
      +(p.boost&&!controls.brake&&factor===1?52+Math.min(12,p.combo*2):0)
      +(p.draft>.55?14:0)
    p.v+=(target-p.v)*Math.min(1,dt*(target<p.v?controls.brake?5:2.6:p.boost?5:.8+accel*.32))
    p.previous=p.s
    // A cut is a shorter centreline over the same map interval, never a distance jump.
    const travel=p.v*dt
    if(p.cut){
      const left=Math.max(0,p.cut.s+p.cut.length-p.s)
      p.s+=travel+Math.min(travel,left/2)
      p.shortcut=Math.max(0,(left-2*travel)/(2*Math.max(1,p.v)))
      if(!p.shortcut)p.cut=null
    }else p.s+=travel
  }
  boost(p,duration,source){
    p.combo=Math.min(8,p.combo+1);p.comboUntil=this.t+3.45
    p.boost=Math.min(3.5,p.boost+duration+.08*(p.combo-1))
    this.emit('boost',{p,source})
  }
  contacts(){
    const pilots=this.players
    for(let n=0;n<8;n++){
      let moved=false
      for(let i=0;i<pilots.length;i++)for(let j=i+1;j<pilots.length;j++){
        const a=pilots[i],b=pilots[j]
        if(a.finished||a.out||b.finished||b.out||a.cut!==b.cut&&(a.cut||b.cut))continue
        const ds=a.s-b.s
        if(Math.abs(ds)>=22)continue
        const dx=a.x-b.x,dy=a.y-b.y
        if(Math.abs(dx)>=.32||Math.abs(dy)>=.43)continue
        moved=true
        const wa=3+a.stats[3],wb=3+b.stats[3]
        const side=Math.abs(dx)/.32,up=Math.abs(dy)/.43
        const key=Math.abs(ds)/22>=Math.max(side,up)?'s':side>up?'x':'y'
        const sign=a[key]>=b[key]?1:-1
        const rel=key==='s'?Math.abs(a.v-b.v):Math.abs(a['v'+key]-b['v'+key])*18
        const gap=key==='s'?22.0001:key==='x'?.32001:.43001
        if(key==='s'){
          const leader=sign>0?a:b,rear=sign>0?b:a
          rear.s=leader.s-gap
          if(rear.id){
            rear.avoidUntil=this.t+.39
            rear.avoid=leader.x>.5?-1:leader.x<-.5?1:rear.x>leader.x?1:-1
          }
        }else{
          const centre=SkyRace.bound((a[key]*wa+b[key]*wb)/(wa+wb)+sign*gap*(wb-wa)/(2*(wa+wb)),1-gap/2)
          a[key]=centre+sign*gap/2;b[key]=centre-sign*gap/2
        }
        const idx=i*6+j
        if(this.contactsAt[idx]>this.t)continue
        this.contactsAt[idx]=this.t+.59
        const power=Math.min(1,.17+rel/66)
        const axis=key==='y'?'vy':'vx'
        const kick=key==='s'?(dx>=0?1:-1):sign
        a[axis]+=kick*power*2.7*wb/wa;b[axis]-=kick*power*2.7*wa/wb
        a.shake=b.shake=.18
        if(power>.68){
          const victim=key==='s'?(sign>0?a:b):wa<wb?a:b
          if(this.magic.hit(victim,victim===a?b:a,0))victim.ram=.54
          const attacker=victim===a?b:a
          attacker.v*=.89
        }
        this.emit('collision',{p:a,q:b,power,x:(a.x+b.x)/2,y:(a.y+b.y)/2})
      }
      if(!moved)return
    }
  }
  traverse(p){
    const from=Math.floor(p.previous/200),to=Math.floor((p.s+(p.id?55:485))/200)
    for(let k=from;k<=to;k++){
      const list=this.buckets[k]
      if(!list)continue
      for(const o of list){
        if(o.s<=p.previous||o.used===true)continue
        if(o.kind==='hazard'){
          this.advance(o)
          if(!p.id&&!p.cut&&!o.warned&&o.s>p.s&&o.s<p.s+Math.max(115,p.v*1.65)){
            // Forecast where the moving hazard will be when reached.
            const nowX=o.x,nowY=o.y
            this.advance(o,this.t+(o.s-p.s)/Math.max(50,p.v))
            const threat=Math.abs(o.x-p.x)<o.rx+.26&&Math.abs(o.y-p.y)<o.ry+.21
            o.x=nowX;o.y=nowY;o.tick=this.t
            if(!threat)continue
            o.warned=true
            this.emit('danger',{o,p})
            this.message('Обережно! '+o.label)
          }
        }
        if(!o.rx||o.s>p.s)continue
        const distance=Math.hypot((p.x-o.x)/o.rx,(p.y-o.y)/o.ry)
        if(o.kind==='ring'&&!o.used[p.id]&&distance<1){
          o.used[p.id]=true;this.boost(p,1.24,'ring')
          this.emit('ring',{p,o})
        }else if(o.kind==='shortcut'&&distance<1.38){
          if(distance<=1){
            p.cut=o;p.shortcut=o.length/(2*Math.max(1,p.v))
            this.emit('shortcut',{p,o})
            if(!p.id)this.message(o.label+' · короткий шлях!')
          }else{
            p.ram=.83
            if(!p.id)this.message('Зачеплено край проходу')
          }
        }else if(o.kind==='hazard'&&distance<=1&&!p.shortcut){
          if(this.magic.hit(p,null,0)){
            p.stun=Math.max(.56,p.stun)
            p.shake=.24;p.boost=0
            this.emit('collision',{p,o,power:.72})
          }
        }else if(o.kind==='checkpoint'){
          p.checkpoint=Math.round(o.s/this.lap*4)
          if(!p.id)this.emit('checkpoint',{o,p})
        }
      }
    }
    const lap=Math.floor(p.s/this.lap)
    if(lap>p.laps){
      p.laps=lap
      if(!p.id&&lap<this.laps){
        this.emit('lap',{p,lap:lap+1})
        if(!this.survival)this.message(lap===this.laps-1?'Останнє коло!':'Коло '+(lap+1))
      }
    }
    if(!this.survival&&p.s>=this.total&&!p.finished){
      p.finished=true
      p.finishTime=this.t-(p.s-this.total)/Math.max(1,p.v*(p.shortcut?1.91:1))
      p.s=this.total
    }
  }
  compare(a,b){
    if(a.out!==b.out)return a.out?1:-1
    if(a.out&&a.outAt!==b.outAt)return b.outAt-a.outAt
    if(this.mode===5&&a.score!==b.score)return b.score-a.score
    if(this.mode===2&&a.hp!==b.hp)return b.hp-a.hp
    if(a.finished&&b.finished)return a.finishTime-b.finishTime||a.id-b.id
    return b.s-a.s||a.id-b.id
  }
  place(p=this.me){
    let rank=1
    for(const q of this.players)if(this.compare(q,p)<0)rank++
    return rank
  }
  eliminate(p){
    p.out=true;p.outAt=this.t
    this.emit('elimination',{p})
    this.message('Вибуття · '+p.name)
  }
  finish(){
    if(this.done)return
    this.done=true
    this.results=[...this.players].sort((a,b)=>this.compare(a,b)).map((p,i)=>({
      id:p.id,name:p.name,place:i+1,s:p.s,time:p.finishTime??(p.out?p.outAt:!p.id||this.survival||[5,6].includes(this.mode)?this.t:null),
      finished:p.finished,out:p.out,hp:p.hp,score:p.score
    }))
    this.emit('finish',{results:this.results})
  }
  step(dt,input={}){
    if(!Number.isFinite(dt)||this.done)return
    this.rear=!!input.rear
    this.accumulator+=Math.max(0,dt)
    while(this.accumulator>=.01-1e-10&&!this.done){
      this.tick(.01,input)
      this.accumulator-=.01
    }
  }
  tick(dt,input){
    const before=this.t
    this.t+=dt
    if(before<0){
      if(input.boost&&!this.startHeld&&!this.startAttempt){
        this.startAttempt=before<-.32?'early':'perfect'
        if(this.startAttempt==='early'){
          this.emit('falseStart',{p:this.me})
          this.message('Фальстарт!')
        }
      }
      this.startHeld=!!input.boost
      if(this.t<0)return
      this.emit('start',{p:this.me})
      if(this.startAttempt==='early')this.me.stun=.85
      if(this.startAttempt==='perfect'){
        this.boost(this.me,1.38,'start')
        this.message('Ідеальний старт!')
      }
    }
    if(this.tutorial.length&&this.t>=this.tutorial[0][0])this.message(this.tutorial.shift()[1])
    if(this.mode===6)this.dragon+=dt*(96+this.level*1.6+this.difficulty*2+Math.sin(this.t*.34)*6)
    this.magic.step(dt)
    for(const p of this.players)if(!p.out&&!p.finished)this.fly(p,dt,input)
    this.contacts()
    for(const p of this.players){
      if(p.out||p.finished)continue
      this.traverse(p)
      if(this.mode===2&&p.hp<=0)this.eliminate(p)
    }
    if(this.mode===1&&this.t>=this.nextCut){
      const last=this.players.filter(p=>!p.out).sort((a,b)=>this.compare(a,b)).pop()
      if(last)this.eliminate(last)
      this.nextCut+=30
    }
    if(!this.survival&&this.me.s>=this.total-550&&
       (this.me.finished||!this.replay.length||this.t-this.replay[this.replay.length-1].t>.049)){
      this.replay.push({t:this.t,players:this.players.map(({s,x,y,lean,v})=>({s,x,y,lean,v}))})
      if(this.replay.length>31)this.replay.shift()
    }
    const place=this.place()
    if(this.lastPlace!==place){
      this.emit('pass',{p:this.me,place,gained:this.lastPlace>place})
      this.lastPlace=place
    }
    if(this.survival){
      if(this.me.out||this.t>=150||this.players.filter(p=>!p.out).length<=1)this.finish()
    }else if(this.mode===6&&this.players.some(p=>p.s>=this.dragon)){
      this.caught=true
      this.finish()
    }else if(this.me.finished||this.mode===5&&this.players.some(p=>p.finished))this.finish()
  }
}
