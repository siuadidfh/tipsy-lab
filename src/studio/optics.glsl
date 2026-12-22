#version 300 es
precision highp float;
precision highp int;

uniform vec2 resolution;
uniform vec3 framing;        // origin in pixels, pixels per world unit
uniform float clockTime;
uniform vec4 bowl;           // height, foot radius, inner floor, upper radius
uniform int vessel;
uniform vec3 pose;           // x, y and roll of the vessel
uniform vec3 tint;
uniform vec4 water;          // level, opacity, foam thickness and effervescence
uniform vec4 motion;         // liquid tilt, swirl, impact, salt
uniform vec4 styling;      // ice cup lid, grenadine, lemon, canned drink
uniform vec4 gear;           // tool code, tilt, flow, progress
uniform vec3 origin;         // tool/pour pivot
uniform vec3 jet;
uniform vec4 detail;         // condensation, crushed ice, garnish type, drops
uniform vec4 profile[26];    // pairs of (height,radius)
uniform vec3 surface[26];    // surface type, vertex shading normals
uniform int segments;
uniform int cubeCount;
uniform vec4 cubes[14];
uniform mat3 axes[14];
uniform sampler2D grain;
out vec4 fragColor;

const float PI=3.14159265;
const int AIR=0, SHELL=1, DRINK=2, ICE=3, STEEL=4, GOLD=5, CAP=6, WOOD=7, SUGAR=8, BOTTLE=9;
const int LIP=11, WALL=12, INNER=13, STEM=14, BASE=15, FOAM=16, SPOON=17, SALT=18, SYRUP=19;
const float EPS=0.00035;
const vec3 white=vec3(1.);
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float box(float t,float lo,float hi,float softness){
  return smoothstep(lo-softness,lo+softness,t)*(1.-smoothstep(hi-softness,hi+softness,t));
}
mat2 spin(float t){return mat2(cos(t),sin(t),-sin(t),cos(t));}
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
vec4 tex(vec2 p){ return textureLod(grain,p,0.); }
float noise(vec2 p){return tex(p/256.).r;}
vec3 fbm(vec2 p){
  return .52*tex(p/256.).rgb+.28*tex(p/117.).rgb+.14*tex(p/60.).rgb+.06*tex(p/29.).rgb;
}

// Large diffuse panels, narrow reflectors and black flags around a daylight studio.
vec3 studio(vec3 d, float blur) {
  float u=atan(d.x,d.z)/PI;
  float v=d.y;
  float a=abs(u);
  float m=blur+.001;
  vec3 sky=mix(vec3(1.,1.,.99),vec3(.61,.73,.89),smoothstep(-.23,.78,v));
  vec3 wall=mix(vec3(.043,.056,.077),vec3(.22,.24,.28),sat(v*.55+.42));
  wall=mix(wall,vec3(.036,.046,.06),box(u,-.33,.07,.022+m));
  wall=mix(wall,vec3(.29,.32,.36),box(u,.04,.32,.03+m));
  wall=mix(wall,vec3(.043,.053,.063),box(u,.28,.58,.008+m));
  wall=mix(wall,vec3(.76,.85,.94),box(u,.513,.66,.007+m)*.81);
  wall=mix(wall,vec3(.035,.042,.054),box(u,-.75,-.53,.008+m));
  wall=mix(wall,vec3(1.4,1.43,1.45),box(u,-.54,-.31,.006+m)*box(v,-.14,.77,.012+m));
  wall+=vec3(2.3,2.35,2.4)*box(u,-.455,-.384,.006+m)*box(v,-.09,.72,m+.01);
  wall+=vec3(.92,.99,1.08)*box(u,-.278,-.249,.002+m)*box(v,-.21,.65,.01+m);
  wall+=vec3(1.6,1.75,2.)*box(u,.23,.269,.003+m)*box(v,-.04,.50,.02+m);
  wall+=vec3(1.15,1.22,1.3)*box(u,.48,.51,.001+m)*box(v,-.18,.65,m);
  wall+=vec3(.19,.32,.85)*box(u,.38,.44,.024+m)*box(v,-.28,.09,.03+m);
  wall=mix(wall,sky,smoothstep(.73-m,.76+m,a));
  wall+=vec3(2.,2.,1.95)*box(u,-.85,-.78,.025+m);
  wall=mix(wall,vec3(1.02,1.06,1.12),smoothstep(.58-m,.78+m,v));
  return mix(wall,vec3(.86,.876,.90),smoothstep(.38-m,.69+m,-v));
}

// A smooth cyclorama, with a long diagonal shadow and refracted light near the foot.
vec3 backdrop(vec2 uv, vec2 world) {
  float w=uv.x-.43*uv.y;
  float grainValue=hash(floor(gl_FragCoord.xy))-.5;
  float cool=smoothstep(-.16,.96,w);
  vec3 paper=mix(vec3(.951,.956,.943),vec3(.863,.889,.926),cool);
  paper+=.034*exp(-sq((w-.29)*5.));
  paper-=vec3(.059,.046,.025)*smoothstep(.55,.98,w);
  paper+=vec3(.024,.024,.021)*smoothstep(.42,.87,uv.y);
  paper-=vec3(.037,.029,.019)*smoothstep(.36,.54,uv.y)*smoothstep(.40,.96,uv.x);
  paper+=.011*grainValue;

  float rad=bowl.y;
  vec2 p=vec2(world.x,world.y*3.64);
  float foot=length(p)/rad;
  float contact=exp(-sq(foot*.94));
  vec2 streak=vec2(p.x*.61,p.y);
  float line=dot(streak,vec2(.812,-.584));
  float across=dot(streak,vec2(.584,.812));
  float lengthOfShadow=bowl.x*.96;
  float side=abs(across)/rad;
  float wid=.074+.087*abs(line);
  float band=box(line,-.24,lengthOfShadow,wid*2.)*(1.-smoothstep(.83-wid,1.04+wid,side));
  float density=exp(-.16*abs(line));
  bool metal=vessel==6;
  float lift=exp(-pose.y*3.);
  float shade=contact*.24+exp(-pow(foot*.99,9.))*.3;
  vec3 shadow=vec3(.47,.55,.69);
  float heat=sat(1.-max(tint.b,tint.g*.7));
  if (metal) shade+=band*.68*density;
  else {
    float streaks=.45+.46*cos(11.*across/rad+2.25*sin(line*.94))+ .23*sin(21.*side+line);
    shade+=band*(.4-.13*streaks)*density;
    float spot=exp(-sq((across+.1)/(.44*rad))-sq((line-.72)/.85));
    float gleam=exp(-sq((foot-1.26+sin(p.x*4.)*.035)*12.));
    vec3 glow=water.x>bowl.z ? mix(tint,white,.17) : vec3(1.,1.,.98);
    paper+=glow*(spot*.36+band*max(streaks-.68,0.)*.3+gleam*.17)*density*lift;
    paper-=band*(1.-glow)*heat*density*.36*lift;
  }
  paper=mix(paper,shadow,sat(shade*lift));
  paper-=vec3(.095,.085,.074)*exp(-sq((foot-.984)*31.))*lift;
  return paper;
}

struct Hit {float t; int material; vec3 n; vec3 coord;};
Hit hit;
void put(float t,int mat,vec3 normal,vec3 coord){
  if (t>EPS && t<hit.t) hit=Hit(t,mat,normal,coord);
}

// Analytic intersection with a surface of revolution. Besides cones and
// cylinders, a pair with equal heights describes a horizontal annulus.
void lathe(vec3 o,vec3 d,vec4 seg,int mat,vec2 smoothN){
  float y0=seg.x,r0=seg.y,y1=seg.z,r1=seg.w;
  if (abs(y1-y0)<.00001) {
    float dist=(y0-o.y)/d.y;
    if(dist<=EPS || dist>=hit.t)return;
    vec3 p=o+dist*d;
    float r2=dot(p.xz,p.xz);
    if(r2>=sq(min(r0,r1)) && r2<=sq(max(r0,r1)))
      put(dist,mat,vec3(0,1,0),p);
    return;
  }
  float k=(r1-r0)/(y1-y0);
  float radius=r0+(o.y-y0)*k;
  float aa=dot(d.xz,d.xz)-sq(k*d.y);
  float bb=dot(o.xz,d.xz)-radius*k*d.y;
  float cc=dot(o.xz,o.xz)-sq(radius);
  float delta=bb*bb-aa*cc;
  if (delta<=0.) return;
  float a=sqrt(delta)*sign(aa);
  float farRoot=(-bb+a)/aa;
  float t=(-bb-a)/aa;
  float y=o.y+t*d.y;
  if(t<EPS || y<y0 || y>y1) {t=farRoot;y=o.y+t*d.y;}
  if(t<=EPS || t>=hit.t || y<y0 || y>y1)return;
  vec3 p=o+d*t;
  vec2 xz=normalize(p.xz);
  float slope=mix(smoothN.x,smoothN.y,sat((y-y0)/(y1-y0)));
  put(t,mat,normalize(vec3(xz.x,slope,xz.y)),p);
}
void cone(vec3 o,vec3 d,vec4 seg,int mat){
  float slope=(seg.y-seg.w)/max(.0001,seg.z-seg.x);
  lathe(o,d,seg,mat,vec2(slope));
}

void ellipsoid(vec3 o,vec3 d,vec3 radius,int mat){
  vec3 p=o/radius, v=d/radius;
  float a=dot(v,v),b=dot(p,v),c=dot(p,p)-1.,disc=b*b-a*c;
  if(disc<=0.)return;
  float t=(-b-sqrt(disc))/a;
  if (t<EPS) t=(-b+sqrt(disc))/a;
  vec3 q=(p+t*v);
  put(t,mat,normalize(q/radius),q);
}

float interiorRadius(float y){
  if(vessel==1 || vessel==2 || vessel==5 || vessel==6) {
    float low=bowl.y+(vessel==6?.008:-.023);
    return mix(low,bowl.w-.036,sat((y-bowl.z)/(bowl.x-bowl.z)));
  }
  if(vessel==3) return .035+(bowl.w-.07)*sat((y-bowl.z)/(bowl.x-bowl.z));
  if(vessel==4) return min(.932,sqrt(max(0.,1.-sq((y-1.92)/.842)))*.936);
  return y<1.90 ? .09+.40*(y-bowl.z)/.62 : min(1.24,.49+1.24*sqrt(max(0.,(y-1.90)*.88)));
}

void drinkPlane(vec3 o,vec3 d) {
  if(water.x<=bowl.z || vessel==6)return;
  float t=(water.x-o.y+motion.x*o.x)/(d.y-motion.x*d.x);
  if(t<=EPS || t>=hit.t)return;
  vec3 p=o+t*d;
  float r=length(p.xz);
  float rMax=interiorRadius(water.x);
  if(r>rMax+.008)return;
  float swirl=motion.y;
  float wave=length(p.xz-vec2(origin.x-.105,.02));
  vec2 ripples=normalize(p.xz-vec2(origin.x-.105,.02))*motion.z*.085*sin(42.*wave-clockTime*14.)*exp(-1.4*wave);
  vec2 slope=vec2(motion.x,0.)+p.xz*swirl*.095+ripples;
  slope+=normalize(p.xz)*.57*exp(-abs(r-rMax)*75.);
  put(t,water.z>0.?FOAM:DRINK,normalize(vec3(-slope.x,1.,-slope.y)),p);
}

// Bevels, tiny air pockets and curved faces on clear, hand-cut ice.
void ice(vec3 o,vec3 d,int i){
  mat3 basis=axes[i];
  vec4 block=cubes[i];
  float h=block.w;
  vec3 c=o-block.xyz;
  vec3 shortest=c-d*dot(c,d);
  if(dot(shortest,shortest)>3.01*h*h)return;
  vec3 local=c*basis, v=d*basis;
  vec3 one=1./v;
  vec3 t1=(-vec3(h)-local)*one, t2=(vec3(h)-local)*one;
  vec3 a=min(t1,t2), b=max(t1,t2);
  float entry=max(a.x,max(a.y,a.z));
  float end=min(b.x,min(b.y,b.z));
  if(entry>end || end<EPS || entry>=hit.t)return;
  float t=entry>EPS?entry:end;
  vec3 p=(local+t*v)/h;
  vec3 edges=max(abs(p)-.825,0.);
  if(dot(edges,edges)>.047)return;
  vec3 n=normalize(edges*sign(p));
  vec2 uv=vec2(p.x+p.z*.745,p.y+p.z*.52)+float(i)*7.;
  vec3 frost=fbm(uv*8.)-.5;
  n=normalize(n+.04*p+(.095+.25*length(cross(n,p)))*frost);
  put(t,ICE,basis*n,p);
}

// TOOL_CODE
// FRUIT_CODE
void objects(vec3 o,vec3 d,bool primary) {
  for(int i=0;i<26;i++) {
    if(i>=segments) break;
    lathe(o,d,profile[i],int(surface[i].x+.5),surface[i].yz);
  }
  drinkPlane(o,d);
  barTools(o,d,primary);
  garnishes(o,d,primary);
  for(int i=0;i<14;i++){
    if(i>=cubeCount)break;
    ice(o,d,i);
  }
}

vec3 steel(vec3 p,vec3 n,vec3 d,int material){
  float phi=atan(p.x,p.z);
  vec3 brush=tex(vec2(phi*.45,p.y*3.1)).rgb-.5;
  vec3 fine=tex(vec2(phi*8.,p.y*4.)).rgb-.5;
  float worn=noise(vec2(phi*11.,p.y*4.))-.5;
  n=normalize(n+vec3(.004*brush.x,.028*brush.y,.003*brush.z)+fine*.007);
  vec3 r=reflect(d,n);
  vec3 c=studio(r,.047+.022*abs(n.y));
  c=c*.85+.046;
  float hl=(1.-smoothstep(.01,.38,abs(n.x+.175)));
  c+=vec3(.035,.046,.065)*hl;
  if (material==STEEL||material==MIRROR) {
    float sf=atan(r.x,r.z)/PI;
    float panel=box(sf,-.493,-.27,.076)*box(r.y,-.52,.52,.14);
    c+=vec3(.984,.993,1.)*panel+vec3(.136,.156,.182)*exp(-sq(2.95*(sf+.195)));
    c+=vec3(.048,.083,.17)*exp(-sq(12.*(sf-.33)));
  }
  c+=.047*brush.x+.016*fine.y+.014*worn;
  if(material==GOLD||material==COLLAR)c*=vec3(1.,.762,.454);
  if(material==COLLAR)c+=.14*vec3(1.,.762,.454);
  if(material==MIRROR && gear.x==1.){
    float stroke=1.-smoothstep(.001,.003,abs(fract(p.y*7.+.443)-.5)*.142);
    float label=box(p.y,-.534,-.08,.004)*step(.725,cos(phi))*stroke;
    c=mix(c,vec3(.12,.13,.15),label*.92);
  }
  if(material==CAP)c*=vec3(.6,.64,.69);
  if(material==STEEL && vessel==6 && gear.x!=3. && abs(p.y-bowl.x)>.012 && p.y<bowl.x){
    float inner=step(0.,dot(n.xz,p.xz));
    c*=mix(.36+.2*n.y,.70+.30*smoothstep(-.35,.58,p.y),inner);
  }
  return max(vec3(.018),c);
}

vec3 attenuation(float distance, vec3 pigment) {
  vec3 depth=pow(max(pigment,vec3(.018)),vec3(distance*1.52));
  return depth*exp(-distance*water.y);
}

// TEXTURE_CODE
vec3 trace(vec3 o,vec3 d,vec3 base){
  vec3 result=vec3(0.), throughput=vec3(1.);
  vec3 front=vec3(0.);
  int medium=AIR;
  float ior=1.;
  for(int bounce=0;bounce<9;bounce++){
    hit.t=1e4;
    hit.material=AIR;
    objects(o,d,bounce==0);
    int m=hit.material;
    if(m==AIR){
      vec3 source=studio(d,.003);
      if(bounce==0)return base;
      if(abs(d.x)<.57 && d.z<-.7)source=mix(source,vec3(.983,.983,.988),.36);
      result+=throughput*source;
      throughput=vec3(0.);
      break;
    }
    vec3 p=o+d*hit.t, n=hit.n;
    vec3 q=hit.coord;
    if(bounce==0 && (m==WALL || m==STEEL) && p.y>bowl.z && dot(p.xz,n.xz)>0.) {
      front=vec3(atan(p.x,p.z)*length(p.xz),p.y,1.);
    }
    if(medium==DRINK){
      vec3 pigment=tint;
      if(styling.y>0.){
        float height=(mix(o.y,p.y,.4)-bowl.z)/max(.01,water.x-bowl.z);
        float red=1.-smoothstep(.1,.67,height);
        pigment=mix(tint,vec3(.825,.018,.038),styling.y*red);
      }
      vec3 pass=attenuation(hit.t,pigment);
      result+=throughput*(white-pass)*pigment*min(.91,.067+water.y*.85);
      throughput*=pass;
    } else if(medium==SHELL) {
      throughput*=exp(-hit.t*vec3(.159,.104,.083));
    } else if(medium==ICE) {
      throughput*=exp(-hit.t*vec3(.094,.066,.04));
    }
    if(dot(n,d)>0.) n=-n;
    float cosI=clamp(-dot(n,d),0.,1.);
    if(m>=ZEST || m==PICK || m==SALT){result+=throughput*fruitColor(m,p,n,d,q);throughput=vec3(0.);break;}
    if(m==LID || m==TIN || m==RINGPULL){
      vec3 shine=steel(q,n,d,MIRROR);
      vec3 c=shine;
      if(m==LID){
        float band=box(length(q.xz),.762,.819,.007)+box(length(q.xz),.857,.865,.002);
        c=mix(vec3(.82,.89,.964),vec3(.06,.18,.92),min(1.,band))*.89+shine*.11;
      } else if(m==RINGPULL){
        float tab=length((q.xz+vec2(.081,0.))*vec2(6.,11.));
        c=mix(.65*shine,vec3(.895),box(tab,.64,.98,.06));
        if(length((q.xz+vec2(.207,0.))*vec2(12.,9.))<1.)c=vec3(.052,.05,.042);
      } else {
        float band=box(q.y,-1.19,-.39,.025);
        c=mix(vec3(.93),mix(jet,vec3(.18,.29,.77),.19),band)*(.61+.16*n.z)+.26*shine;
      }
      result+=throughput*c;throughput=vec3(0.);break;
    }
    if(m==SPOON){
      float twist=sin(q.y*127.+atan(q.x,q.z)*2.);
      n=normalize(n+vec3(.55,.262,0.)*twist);
    }
    if(m==CAP && gear.x==1. && q.y>-.783){
      vec3 dry=steel(q,n,d,CAP);
      float low=1.-smoothstep(.09,.63,q.x+.22+gear.w*.325);
      float sheen=box(q.x,-.309,-.255,.034);
      vec3 coated=jet*(.66+.18*noise(q.xy*12.)+.18*sheen)+dry*.175;
      result+=throughput*mix(dry,coated,low*(1.-gear.w));
      throughput=vec3(0.);break;
    }
    if(m==STEEL || m==GOLD || m==CAP || m==SPOON || m==MIRROR || m==COLLAR){
      result+=throughput*steel(q,n,d,m);throughput=vec3(0.);break;
    }
    if(m==JET || m==SYRUP){
      vec3 c=jet;
      float rim=pow(1.-cosI,2.);
      c*=.79-.47*rim;
      c+=.29*studio(reflect(d,n),.009)+.125*jet;
      if(m==JET)c+=.17*jet*sin(q.y*74.-clockTime*17.)*abs(q.x);
      result+=throughput*c;throughput=vec3(0.);break;
    }
    if(m==STRAINER){
      float ring=length(q.xz);
      vec2 holes=fract(q.xz*14.25)-.5;
      float cut=(1.-smoothstep(.18,.238,length(holes)))*box(ring,.19,.514,.02);
      float spring=box(ring,.536,.607,.013)*(.63+.35*cos(atan(q.x,q.z)*106.));
      vec3 plate=steel(q,n,d,MIRROR)*.75;
      plate=mix(plate,vec3(.084,.087,.094)+jet*.134,cut+spring);
      result+=throughput*plate;throughput=vec3(0.);break;
    }
    if(m==BOTTLE || m==DASH || m==AMBER || m==FILTER || m==WOOD || m==SUGAR){
      float light=sat(dot(n,normalize(vec3(-.65,.71,.31))))*.75+.25;
      vec3 c=m==DASH?vec3(.309,.129,.044)*light:vec3(.56,.642,.684)*(.59+light*.41);
      c+=studio(reflect(d,n),.012)*(.178+.36*pow(1.-cosI,2.));
      if(m==AMBER)c=vec3(.937,.943,.921)*(.68+.32*light);
      if(m==WOOD)c=vec3(.86,.573,.318)*(.69+.45*light)*(.73+.4*noise(vec2(atan(q.x,q.z)*81.,q.y*2.)));
      if(m==SUGAR)c=mix(vec3(.977,.87,.702),vec3(.425,.132,.041),smoothstep(.2,.9,q.y)*noise(q.xy*1.7))*(light+.41)*(.79+.34*hash(floor(q.xy*49.)));
      if(m==FILTER){
        float wire=smoothstep(.55,.89,max(cos(q.y*113.),sin(q.x*124.)));
        c=mix(vec3(.75,.765,.78),steel(q,n,d,CAP),wire);
      }
      result+=throughput*c;throughput=vec3(0.);break;
    }
    if(m==FOAM || (m==INNER && water.z>0. && p.y<water.x && p.y>water.x-water.z+.022*(noise(p.xy*91.)-.5))){
      result+=throughput*microfoam(p,n,m==FOAM);throughput=vec3(0.);break;
    }
    int nextMedium=SHELL;
    if(m==ICE){
      nextMedium=medium==ICE?(p.y<water.x && p.y>bowl.z?DRINK:AIR):ICE;
      vec2 uv=q.xy+q.z*vec2(.745,.52);
      float detailNoise=noise(uv*147.);
      float frost=pow(max(0.,(length(q)-.90)*1.43),2.)*.35+.044;
      frost*=.31+1.45*noise(uv*15.);
      float pocket=smoothstep(.94,.985,detailNoise)*.65;
      float crack=exp(-abs(cos(8.*uv.x+sin(12.*uv.y)+.38*noise(uv*12.))+uv.y*.5+.11)*105.);
      float frostMix=sat(frost+pocket+.47*crack);
      if(gear.z>.01 && gear.x>0. && gear.x<5. && n.y>.56 && p.y>water.x){
        vec2 impact=vec2(gear.x==3.?.018:origin.x-.127,origin.z);
        float r=distance(impact,p.xz);
        float wave=sin(r*62.-clockTime*23.+detailNoise*1.73);
        float wet=sat(exp(-r*3.)*(.85+wave*.192)*gear.z);
        result+=throughput*jet*wet*.78;
        throughput*=1.-wet*.7;
      }
      result+=throughput*vec3(.87,.938,1.)*frostMix;
      throughput*=(1.-frostMix);
    }
    else if(m==DRINK) nextMedium=medium==DRINK?AIR:DRINK;
    else if(m==INNER) nextMedium=medium==SHELL?(p.y<water.x && water.x>bowl.z?DRINK:AIR):SHELL;
    else if(medium==SHELL) nextMedium=AIR;
    float nextIOR=nextMedium==SHELL?1.52:nextMedium==ICE?1.311:nextMedium==DRINK?1.359:1.;
    float ratio=ior/nextIOR;
    vec3 passRay=refract(d,n,ratio);
    vec3 refl=reflect(d,n);
    if(dot(passRay,passRay)<.01) {
      d=refl;
    } else {
      float f0=sq((ior-nextIOR)/(ior+nextIOR));
      float fresnel=mix(f0,1.,pow(1.-cosI,5.));
      if(m==WALL && bounce==0)fresnel+=.063;
      if(m==ICE) fresnel=max(fresnel,.028);
      vec3 card=studio(refl,m==ICE?.015:.004);
      result+=throughput*fresnel*card;
      throughput*=1.-fresnel;
      d=passRay;
      medium=nextMedium;
      ior=nextIOR;
    }
    o=p+d*EPS*.55;
    if(max(throughput.x,max(throughput.y,throughput.z))<.01)break;
  }
  result+=throughput*studio(d,.019)*.6;
  if(front.z>0.) {
    if(water.w>.5 && front.y<water.x)result=effervesce(result,front.xy);
    if(detail.x>.0) {
      float wet=detail.x*smoothstep(.0,.103,front.y-bowl.z)*smoothstep(.0,.164,bowl.x-front.y);
      result=wetGlass(result,front.xy,wet*.79);
    }
  }
  return clamp(result,vec3(0.),vec3(1.));
}

void main(){
  vec2 uv=gl_FragCoord.xy/resolution;
  vec2 s=(gl_FragCoord.xy-framing.xy)/framing.z;
  const float angle=.218;
  const float distance=13.;
  const float mid=1.66;
  vec3 eye=vec3(0.,mid+sin(angle)*distance,cos(angle)*distance);
  vec3 point=vec3(s.x,mid+s.y*cos(angle),-s.y*sin(angle));
  float ground=-mid*cos(angle)*distance/(distance+mid*sin(angle));
  vec3 base=backdrop(uv,s-vec2(0.,ground));
  vec3 rgb=base;
  if(abs(s.x)<3.18 && s.y>ground-.53 && s.y<4.36){
    vec3 o=eye;
    vec3 d=normalize(point-eye);
    o.xy-=pose.xy+vec2(0.,mid);
    mat2 rot=spin(-pose.z);
    o.xy=rot*o.xy+vec2(0.,mid);
    d.xy=rot*d.xy;
    rgb=trace(o,d,base);
    if(garnish.z>0. && garnish.z<1.){
      float flight=garnish.z;
      vec2 mist=vec2((s.x-.104)/(flight+.09),s.y+mid-water.x-.86+flight*.84);
      float spray=glints(mist*18.)*box(mist.y,-.061,.067,.048)*exp(-sq(mist.x*1.83));
      rgb=mix(rgb,vec3(.97,.56,.139),sat(spray*2.1*(1.-flight)));
    }
  }
  fragColor=vec4(rgb,1.);
}
