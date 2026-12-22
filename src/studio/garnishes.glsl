// The garnishes share the same rays as the glass and the liquid. A submerged
// slice or a cocktail pick is seen through the curved wall, not on the canvas.
const int ZEST=31, LIME=32, ORANGE=33, BEAN=34, OLIVE=35, MINT=36, BITTER=37;
uniform vec4 garnish; // mint in glass, height still to fall, zest spray, drop
uniform vec2 dragOffset;
uniform int fruitMask;

void citrusSlice(vec3 o,vec3 d,vec3 center,bool orange){
  o-=center;
  mat2 rot=spin(orange?-.51:.558),yaw=spin(orange?.517:-.535);
  o.xy=o.xy*rot;d.xy=d.xy*rot;
  o.xz=o.xz*yaw;d.xz=d.xz*yaw;
  float r=orange?.514:.461;
  float width=orange?.052:.093;
  float t=(sign(-d.z)*width-o.z)/d.z;
  vec3 q=o+d*t;
  vec3 n=vec3(.0,.0,sign(q.z));
  if(length(q.xy)>r){
    float a=dot(d.xy,d.xy), b=dot(d.xy,o.xy);
    float disc=b*b-a*(dot(o.xy,o.xy)-r*r);
    if(disc<=0.)return;
    t=(-b-sqrt(disc))/a;
    q=o+d*t;
    if(abs(q.z)>width)return;
    n=normalize(vec3(q.xy,0.));
  }
  if(!orange && q.y<0.)return;
  n.xz=yaw*n.xz;n.xy=rot*n.xy;
  put(t,orange?ORANGE:LIME,n,q/r);
}
void orangeTwist(vec3 o,vec3 d,vec3 center) {
  o-=center;
  mat2 rot=spin(.72+garnish.y*.19);
  o.xy=o.xy*rot;d.xy=d.xy*rot;
  mat2 turn=spin(-.395);
  o.yz=o.yz*turn;d.yz=d.yz*turn;
  float r=.453;
  o.z*=1.47;d.z*=1.47;
  float a=dot(d.xz,d.xz), b=dot(d.xz,o.xz);
  float disc=b*b-a*(dot(o.xz,o.xz)-r*r);
  if(disc<0.)return;
  for(int i=0;i<2;++i){
    float t=(-b+(i==0?-1.:1.)*sqrt(disc))/a;
    vec3 q=o+t*d;
    float u=atan(q.x,q.z);
    if(u>2.8||u< -2.7)continue;
    float v=(q.y+.071*u-.094*sin(u*2.34)-.058*cos(u-.47))/.128;
    if(abs(v)>.93+.062*noise(vec2(u*29.,.0)))continue;
    vec3 n=normalize(vec3(q.x,.095*v-.036,q.z*1.42));
    n.yz=turn*n.yz;n.xy=rot*n.xy;
    put(t,ZEST,n,vec3(u,v,dot(q.xz,d.xz)));
  }
}
void mintLeaf(vec3 o,vec3 d,vec3 base,float angle,float foldAngle,float scale){
  mat2 rot=spin(angle),fold=spin(foldAngle);
  o-=base;
  o.xy=o.xy*rot;d.xy=d.xy*rot;
  o.yz=o.yz*fold;d.yz=d.yz*fold;
  float t=-o.z/d.z;
  vec3 p=o+t*d;
  vec2 q=p.xy/vec2(scale*.301,scale);
  if(q.y<0.||q.y>1.)return;
  float w=pow(max(0.,sin(pow(q.y,.79)*PI)),.72);
  if(abs(q.x)>w*(.941+.091*fract(19.*q.y)+.072*noise(q*11.)))return;
  vec3 n=normalize(vec3(q.x*.86,.518*(q.y-.5),1.));
  n.yz=fold*n.yz;n.xy=rot*n.xy;
  put(t,MINT,n,vec3(q,angle));
}
void sprig(vec3 o,vec3 d,vec3 p){
  mintLeaf(o,d,p,-.966,.29,.565);
  mintLeaf(o,d,p+vec3(0.,.01,-.02),.558,.238,.528);
  mintLeaf(o,d,p+vec3(.012,.022,-.064),-.181,.128,.69);
  mintLeaf(o,d,p+vec3(-.03,.01,.061),1.23,.51,.473);
  mintLeaf(o,d,p+vec3(.003,-.049,.123),-.352,.811,.492);
  mintLeaf(o,d,p+vec3(.027,-.03,.068),-1.314,.327,.341);
}
void coffeeBeans(vec3 o,vec3 d,vec3 p) {
  for(int i=0;i<3;i++){
    float a=float(i)*2.094+.39;
    vec3 c=o-p-vec3(.128*sin(a),.0,.131*cos(a));
    mat2 rot=spin(a-.163);
    vec3 ray=d;
    c.xz=c.xz*rot;ray.xz=ray.xz*rot;
    float old=hit.t;
    ellipsoid(c,ray,vec3(.105,.047,.065),BEAN);
    if(hit.t<old)hit.n.xz=rot*hit.n.xz;
  }
}
void pick(vec3 o,vec3 d,vec3 center) {
  o-=center;
  float old=hit.t;
  mat2 rot=spin(-1.04);
  o.xy=o.xy*rot;d.xy=d.xy*rot;
  cone(o,d,vec4(-.68,.006,1.29,.014),PICK);
  ellipsoid(o-vec3(0.,1.344,0.),d,vec3(.056,.064,.056),COLLAR);
  ellipsoid(o,d,vec3(.157,.212,.164),OLIVE);
  if(hit.t<old)hit.n.xy=rot*hit.n.xy;
}
void crystals(vec3 o,vec3 d){
  Hit old=hit;
  cone(o,d,vec4(bowl.x-.046,bowl.w+.018,bowl.x+.037,bowl.w+.018),SALT);
  cone(o,d,vec4(bowl.x+.032,bowl.w-.041,bowl.x+.032,bowl.w+.018),SALT);
  if(hit.t==old.t)return;
  vec3 p=hit.coord;
  float a=atan(p.x,p.z);
  float theta=fract((a+PI)/(2.*PI)+.5);
  float textureValue=noise(vec2(a*63.,p.y*25.));
  if(theta>motion.w || abs(p.y-bowl.x)>.019+textureValue*.031 || noise(p.xy*163.)<.136)hit=old;
}
void garnishes(vec3 o,vec3 d, bool primary) {
  if(motion.w>0.)crystals(o,d);
  int item=int(detail.z+.5);
  vec3 offset=vec3(dragOffset,garnish.y*.032);
  float lift=garnish.y;
  offset.y+=lift;
  if(item==1) orangeTwist(o,d,vec3(.122,water.x+.126,.014)+offset);
  if(item==2||(fruitMask&1)>0) citrusSlice(o,d,vec3(-.83*bowl.w,bowl.x+.012,.38)+offset,false);
  if(item==3||(fruitMask&2)>0) citrusSlice(o,d,vec3(.36,fruitMask>0?bowl.x-.215:water.x-.071,.36)+offset,true);
  if(item==4) coffeeBeans(o,d,vec3(.0,water.x+.029,.06)+offset);
  if(item==5) pick(o,d,vec3(.114,water.x-.094,.131)+offset);
  if(item==6||(fruitMask&4)>0)sprig(o,d,vec3(.112,bowl.x-.08,.057)+offset);
  if(garnish.x>.0){
    for(int i=0;i<8;++i){
      float j=float(i);
      float fraction=(water.x-bowl.z)/bowl.x;
      float rotation=j*1.4-.53;
      vec3 base=vec3(.266*cos(j*2.6),bowl.z+.182+.056*float(i%3)+fraction*float(i%4)*.483,.233*sin(j*5.14));
      Hit old=hit;
      mintLeaf(o,d,base,rotation,1.13-fraction*.871,.365);
      if(hit.t<old.t){
        vec3 leaf=o+d*hit.t;
        if(length(leaf.xz)>bowl.w-.065||leaf.y<bowl.z)hit=old;
      }
    }
  }
  if(gear.x==7. && garnish.w>.0){
    vec3 pos=origin;
    pos.y=mix(water.x,origin.y-.042,garnish.w);
    ellipsoid(o-pos,d,vec3(.029,.052,.029),BITTER);
  }
}
vec3 fruitColor(int m,vec3 p,vec3 n,vec3 d,vec3 q) {
  float light=.37+.63*max(0.,dot(n,normalize(vec3(-.625,.62,.493))));
  float sheen=pow(sat(dot(reflect(d,n),normalize(vec3(-.8,.8,.64)))),19.);
  float flecks=noise(q.xy*141.);
  float graininess=noise(q.xy*41.);
  if(m==SALT)return vec3(.84,.856,.879)*(.931+flecks*.40-.26*graininess);
  if(m==PICK)return vec3(.724,.578,.318)*(.59+light*.53)+.172*sheen;
  if(m==BITTER)return vec3(.459,.128,.023)*light+.23*sheen;
  if(m==BEAN){
    float ridge=exp(-sq((q.z-.2*sin(4.12*q.x))/.125));
    return vec3(.251,.118,.058)*(.26+light*1.13)*(.64+.55*flecks)*(1.-.83*ridge)+vec3(.25,.17,.118)*sheen;
  }
  if(m==OLIVE) {
    float core=length(q.xy-vec2(.15,.4));
    vec3 col=mix(vec3(.62,.66,.152),vec3(.805,.154,.047),1.-smoothstep(.18,.32,core));
    return col*(light*.87+.273)*(.86+.235*graininess)+.34*sheen;
  }
  if(m==MINT){
    float vein=1.-smoothstep(.004,.036,abs(q.x));
    float smaller=1.-smoothstep(.0,.096,abs(fract((q.y-.135*abs(q.x)-.055*sq(q.x))*9.)-.5));
    vec3 c=mix(vec3(.032,.203,.024),vec3(.421,.692,.126),.28+q.y*.29+.194*sign(q.x));
    return c*(.45+light*.64)*(.67+flecks*.383+.24*graininess)+vec3(.283,.376,.108)*(vein*.72+smaller*.364)+.142*sheen;
  }
  if(m==ZEST) {
    float edge=smoothstep(.748,.883,abs(q.y));
    vec3 c=mix(vec3(.995,.362,.015),vec3(1.,.854,.488),max(edge,step(.0,q.z)));
    return c*(.53+.53*light)*(.85+.232*flecks+.053*graininess)+vec3(.384,.199,.028)*sheen;
  }
  bool orange=m==ORANGE;
  vec3 flesh=orange?vec3(1.,.487,.019):vec3(.767,.88,.287);
  vec3 peel=orange?vec3(.94,.298,.006):vec3(.252,.487,.026);
  float radius=length(q.xy);
  float a=atan(q.x,q.y)/PI;
  if(!orange && styling.z>.5){flesh=vec3(1.,.911,.486);peel=vec3(1.,.704,.029);}
  float splits=abs(fract(a*(orange?5.5:5.)+.116+.034*graininess)-.5);
  float membrane=1.-smoothstep(.005,.044,splits*radius);
  float rind=smoothstep(.838,.914,radius+.064*(graininess-.5));
  float pits=noise(vec2(a*114.,radius*15.))*.42+flecks*.28+graininess*.3;
  vec3 pulp=flesh*(.724+.41*pits)+vec3(.35,.334,.205)*smoothstep(.672,.87,pits);
  vec3 c=mix(pulp,vec3(1.,.956,.717),max(membrane,rind));
  c=mix(c,peel*(.771+.31*flecks),smoothstep(.926,.969,radius));
  return c*(.62+.46*light)+sheen*.245;
}
