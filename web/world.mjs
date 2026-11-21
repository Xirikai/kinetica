export const W=1600,H=1000,MAX_BODIES=200,MAX_LINKS=300;
export const MATERIALS={wood:{label:'Дерево',density:.0016,friction:.5,restitution:.12,color:'#e7bd81'},rubber:{label:'Резина',density:.001,friction:.65,restitution:.82,color:'#83d6b7'},metal:{label:'Металл',density:.008,friction:.3,restitution:.08,color:'#aab8cd'}};
const finite=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const point=(p)=>p&&finite(p.x,-10000,10000)&&finite(p.y,-10000,10000);
export function validateScene(s){
 if(!s||s.format!=='kinetica-scene'||s.version!==1||!s.settings||!finite(s.settings.gravityX,-2,2)||!finite(s.settings.gravityY,-2,2)||typeof s.settings.walls!=='boolean'||!Array.isArray(s.bodies)||s.bodies.length>MAX_BODIES||!Array.isArray(s.links)||s.links.length>MAX_LINKS)return false;
 const ids=new Set();for(const b of s.bodies){if(!b||typeof b.uid!=='string'||!b.uid||b.uid.length>100||ids.has(b.uid)||!['box','ball','plank','triangle','platform'].includes(b.shape)||!Object.hasOwn(MATERIALS,b.material)||!finite(b.x,-2000,4000)||!finite(b.y,-3000,4000)||!finite(b.angle,-100000,100000)||!finite(b.w,10,1600)||!finite(b.h,10,800)||!finite(b.r,5,400)||typeof b.static!=='boolean'||!/^#[a-fA-F0-9]{6}$/.test(b.color)||!point(b.velocity)||Math.abs(b.velocity.x)>150||Math.abs(b.velocity.y)>150||!finite(b.angularVelocity,-5,5))return false;ids.add(b.uid);}
 const links=new Set();return s.links.every(l=>l&&typeof l.uid==='string'&&l.uid.length>0&&l.uid.length<=100&&!links.has(l.uid)&&!!links.add(l.uid)&&['spring','rope'].includes(l.type)&&(l.a===null||ids.has(l.a))&&(l.b===null||ids.has(l.b))&&!(l.a===null&&l.b===null)&&!(l.a!==null&&l.a===l.b)&&point(l.pointA)&&point(l.pointB)&&finite(l.length,0,5000)&&finite(l.stiffness,.001,1)&&finite(l.damping,0,1));
}
export class Playground{
 constructor(M){this.M=M;this.engine=M.Engine.create({enableSleeping:true,positionIterations:8,velocityIterations:8,constraintIterations:4});this.settings={gravityX:0,gravityY:1,walls:true};this.boundaries=[];this.setWalls(true);this.drag=null;}
 get bodies(){return this.M.Composite.allBodies(this.engine.world).filter(b=>b.plugin?.toy);}
 get links(){return this.M.Composite.allConstraints(this.engine.world).filter(c=>c.plugin?.toy);}
 setWalls(enabled){const {Composite,Bodies}=this.M;for(const b of this.boundaries)Composite.remove(this.engine.world,b);this.boundaries=[];this.settings.walls=enabled;if(enabled){this.boundaries=[Bodies.rectangle(W/2,H+20,W+200,80,{isStatic:true}),Bodies.rectangle(-30,H/2,80,H*4,{isStatic:true}),Bodies.rectangle(W+30,H/2,80,H*4,{isStatic:true})];Composite.add(this.engine.world,this.boundaries);}}
 gravity(x,y){this.settings.gravityX=x;this.settings.gravityY=y;this.engine.gravity.x=x;this.engine.gravity.y=y;for(const b of this.bodies)this.M.Sleeping.set(b,false);}
 create(shape,x,y,options={}){
  if(this.bodies.length>=MAX_BODIES)throw Error('На сцене уже 200 объектов. Удали лишние или начни новую сцену.');
  const {Bodies,Body,Composite}=this.M,material=options.material??'wood',m=MATERIALS[material];if(!m)throw Error('Неизвестный материал.');
  const size=options.size??64,w=options.w??(shape==='platform'?250:shape==='plank'?180:size),h=options.h??(shape==='platform'?22:shape==='plank'?24:size),r=options.r??size/2;
  const config={...m,frictionAir:.006,frictionStatic:.7,isStatic:options.static??shape==='platform',angle:options.angle??0,sleepThreshold:90};
  let b;if(shape==='ball')b=Bodies.circle(x,y,r,config);else if(shape==='triangle')b=Bodies.polygon(x,y,3,r,config);else b=Bodies.rectangle(x,y,w,h,{...config,chamfer:{radius:Math.min(5,h/5)}});
  b.plugin.toy={uid:options.uid??crypto.randomUUID(),shape,material,w,h,r,color:options.color??(shape==='platform'?'#5e8ba2':m.color)};
  Composite.add(this.engine.world,b);if(options.velocity)Body.setVelocity(b,options.velocity);if(options.angularVelocity)Body.setAngularVelocity(b,options.angularVelocity);return b;
 }
 find(uid){return this.bodies.find(b=>b.plugin.toy.uid===uid);}
 pick(p){return this.M.Query.point(this.bodies,p).at(-1)??null;}
 connect(a,b,pa,pb,type='spring',opts={}){
  if(this.links.length>=MAX_LINKS)throw Error('Достигнут предел соединений.');if(!a&&!b||a&&a===b)throw Error('Выбери два разных объекта или объект и свободную точку.');
  const local=(body,p)=>body?{x:p.x-body.position.x,y:p.y-body.position.y}:{...p};
  const c=this.M.Constraint.create({bodyA:a??undefined,bodyB:b??undefined,pointA:local(a,pa),pointB:local(b,pb),length:opts.length??Math.hypot(pb.x-pa.x,pb.y-pa.y),stiffness:opts.stiffness??(type==='rope'?.85:.025),damping:opts.damping??(type==='rope'?.08:.035)});
  c.plugin={toy:{uid:opts.uid??crypto.randomUUID(),type}};this.M.Composite.add(this.engine.world,c);return c;
 }
 delete(body){if(!body)return;this.endDrag();for(const c of this.links)if(c.bodyA===body||c.bodyB===body)this.M.Composite.remove(this.engine.world,c);this.M.Composite.remove(this.engine.world,body);}
 freeze(body,value){this.M.Body.setStatic(body,value);this.M.Sleeping.set(body,false);}
 material(body,key){const m=MATERIALS[key];if(!m)return;body.plugin.toy.material=key;body.plugin.toy.color=m.color;body.friction=m.friction;body.restitution=m.restitution;if(!body.isStatic)this.M.Body.setDensity(body,m.density);this.M.Sleeping.set(body,false);}
 push(p){for(const b of this.bodies){if(b.isStatic)continue;const dx=b.position.x-p.x,dy=b.position.y-p.y,d=Math.hypot(dx,dy);if(d>280)continue;const scale=(1-d/280)*b.mass*.025;this.M.Sleeping.set(b,false);this.M.Body.applyForce(b,b.position,{x:(d?dx/d:0)*scale,y:(d?dy/d:-1)*scale});}}
 startDrag(body,p){this.endDrag();this.M.Sleeping.set(body,false);this.drag=this.M.Constraint.create({pointA:{...p},bodyB:body,pointB:{x:p.x-body.position.x,y:p.y-body.position.y},stiffness:.13,damping:.12,length:0});this.M.Composite.add(this.engine.world,this.drag);}
 moveDrag(p){if(this.drag)this.drag.pointA={...p};}
 endDrag(){if(this.drag)this.M.Composite.remove(this.engine.world,this.drag);this.drag=null;}
 step(ms=1000/120){this.M.Engine.update(this.engine,ms);for(const b of this.bodies){if(!Number.isFinite(b.position.x)||!Number.isFinite(b.position.y)){this.delete(b);continue;}const speed=Math.hypot(b.velocity.x,b.velocity.y);if(speed>100)this.M.Body.setVelocity(b,{x:b.velocity.x*100/speed,y:b.velocity.y*100/speed});if(Math.abs(b.angularVelocity)>2)this.M.Body.setAngularVelocity(b,Math.sign(b.angularVelocity)*2);if(b.position.y>3500||b.position.y< -2800||b.position.x< -1800||b.position.x>3800)this.delete(b);}}
 snapshot(){return {format:'kinetica-scene',version:1,settings:{...this.settings},bodies:this.bodies.map(b=>({...b.plugin.toy,x:b.position.x,y:b.position.y,angle:b.angle,static:b.isStatic,velocity:{x:Math.max(-150,Math.min(150,b.velocity.x)),y:Math.max(-150,Math.min(150,b.velocity.y))},angularVelocity:b.angularVelocity})),links:this.links.map(c=>({...c.plugin.toy,a:c.bodyA?.plugin?.toy?.uid??null,b:c.bodyB?.plugin?.toy?.uid??null,pointA:{...c.pointA},pointB:{...c.pointB},length:c.length,stiffness:c.stiffness,damping:c.damping}))};}
 restore(scene){if(!validateScene(scene))throw Error('Сцена повреждена или не поддерживается. Текущая сцена сохранена.');this.endDrag();this.M.Composite.clear(this.engine.world,false);this.M.Engine.clear(this.engine);this.boundaries=[];this.settings={...scene.settings};this.setWalls(scene.settings.walls);this.gravity(scene.settings.gravityX,scene.settings.gravityY);for(const b of scene.bodies)this.create(b.shape,b.x,b.y,b);for(const l of scene.links){const a=this.find(l.a),b=this.find(l.b),c=this.M.Constraint.create({bodyA:a,bodyB:b,pointA:{...l.pointA},pointB:{...l.pointB},length:l.length,stiffness:l.stiffness,damping:l.damping});c.plugin={toy:{uid:l.uid,type:l.type}};this.M.Composite.add(this.engine.world,c);}}
 clear(){this.restore({format:'kinetica-scene',version:1,settings:{...this.settings},bodies:[],links:[]});}
 preset(name){this.clear();this.gravity(0,1);this.setWalls(true);if(name==='empty')return;
  if(name==='domino'){this.create('platform',760,895,{w:1250});for(let i=0;i<17;i++)this.create('plank',300+i*57,836,{w:20,h:95,material:i%3?'wood':'rubber',angle:0});this.create('ball',178,795,{r:42,velocity:{x:9,y:0},material:'metal'});}
  else if(name==='bridge'){const left=this.create('platform',220,650,{w:280}),right=this.create('platform',1380,650,{w:280});let previous=left,prevPoint={x:350,y:650};for(let i=0;i<11;i++){const b=this.create('plank',405+i*79,650,{w:77,h:24,material:'wood'});this.connect(previous,b,prevPoint,{x:b.position.x-38,y:650},'rope',{length:3,stiffness:.8});previous=b;prevPoint={x:b.position.x+38,y:650};}this.connect(previous,right,prevPoint,{x:1240,y:650},'rope',{length:8,stiffness:.8});this.create('ball',780,240,{r:50,material:'rubber'});}
  else if(name==='pendulum'){this.create('platform',800,150,{w:1050});for(let i=0;i<5;i++){const b=this.create('ball',500+i*125,570,{r:46,material:i%2?'rubber':'metal'});this.connect(null,b,{x:500+i*125,y:160},{x:b.position.x,y:b.position.y},'rope',{length:410,stiffness:.9});}this.create('box',1170,870,{size:95,material:'wood'});}
  else{this.create('platform',350,300,{w:430,angle:.22});this.create('platform',1110,505,{w:480,angle:-.17});for(let i=0;i<4;i++)this.create('ball',180+i*60,120,{r:22+i*4,material:i%2?'rubber':'metal'});for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)this.create('box',700+(i+j*.5)*82,910-j*78,{size:72});const a=this.create('plank',1130,800,{w:180,h:30});this.connect(null,a,{x:1130,y:620},{x:1130,y:800},'spring',{length:150});this.create('triangle',1400,800,{r:65,material:'rubber'});}
 }
}


