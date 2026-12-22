// Tool geometry in the moving object's own coordinates. The lip is the pivot
// so that the jet stays attached even when the user changes the pour rate.
const int MIRROR=20, COLLAR=21, AMBER=22, FILTER=23, JET=24, PICK=25, DASH=26, STRAINER=27, LID=28, TIN=29, RINGPULL=30;
void turnTool(vec3 o, vec3 d, int mode) {
  float old=hit.t;
  float radius=mode==1?.369:mode==2?(styling.w>.5?.295:.153):mode==7?.049:.624;
  mat2 roll=spin(gear.y);
  mat2 yaw=spin(mode==7?.3:mode==1?.565:.390);
  o-=origin;
  o.xz=yaw*o.xz; d.xz=yaw*d.xz;
  o.xy=o.xy*roll; d.xy=d.xy*roll;
  o.x-=radius;
  if(mode==1){
    // Japanese double jigger, rolled rims, polished waist and measuring marks.
    cone(o,d,vec4(-.783,.129,-.019,.364),MIRROR);
    lathe(o,d,vec4(-.019,.364,-.008,.369),MIRROR,vec2(-.26,-.45));
    lathe(o,d,vec4(-.008,.369,0.,.364),MIRROR,vec2(.42,4.));
    cone(o,d,vec4(0.,.355,0.,.364),MIRROR);
    cone(o,d,vec4(-.754,.129,0.,.355),CAP);
    cone(o,d,vec4(-.782,.128,-.756,.15),COLLAR);
    cone(o,d,vec4(-.842,.153,-.782,.153),COLLAR);
    cone(o,d,vec4(-.863,.127,-.842,.153),GOLD);
    cone(o,d,vec4(-1.312,.315,-.863,.133),MIRROR);
    cone(o,d,vec4(-1.324,.319,-1.312,.315),MIRROR);
    cone(o,d,vec4(-1.335,.311,-1.324,.319),COLLAR);
    cone(o,d,vec4(-1.335,0.,-1.335,.311),CAP);
    // Elliptical section of the liquid in the tilted measure.
    float slope=-tan(min(1.015,gear.y));
    float dist=(slope*(o.x+radius)-o.y-.014-gear.w*.123)/(d.y-slope*d.x);
    vec3 q=o+d*dist;
    if(q.y<=0. && q.y>-.744 && length(q.xz)<.356+q.y*.30)
      put(dist,SYRUP,normalize(vec3(-slope,1.,0.)),q);
  } else if(mode==2 && styling.w>.5){
    // Rolled seam, recessed end and the two shoulders of a drinks can.
    cone(o,d,vec4(-.032,.341,0.,.341),MIRROR);
    cone(o,d,vec4(0.,.328,0.,.341),MIRROR);
    cone(o,d,vec4(-.028,.328,0.,.328),CAP);
    cone(o,d,vec4(-.028,0.,-.028,.328),RINGPULL);
    lathe(o,d,vec4(-.162,.407,-.032,.341),MIRROR,vec2(.02,1.14));
    cone(o,d,vec4(-1.548,.407,-.162,.407),TIN);
    lathe(o,d,vec4(-1.642,.351,-1.548,.407),MIRROR,vec2(-1.02,-.1));
    cone(o,d,vec4(-1.671,.345,-1.642,.351),MIRROR);
    cone(o,d,vec4(-1.671,.0,-1.671,.345),CAP);
  } else if (mode==2 || mode==7) {
    float size=mode==7?.32:1.;
    // Long bottle neck and a rolled glass collar.
    int glassType=mode==7?DASH:BOTTLE;
    cone(o,d,vec4(-.194,.146,-.026,.153)*size,glassType);
    cone(o,d,vec4(-.026,.153,0.,.145)*size,glassType);
    cone(o,d,vec4(0.,.113,0.,.145)*size,MIRROR);
    cone(o,d,vec4(-.218,.126,-.194,.146)*size,glassType);
    cone(o,d,vec4(-.286,.149,-.218,.139)*size,COLLAR);
    cone(o,d,vec4(-.371,.151,-.286,.148)*size,COLLAR);
    cone(o,d,vec4(-.912,.191,-.371,.141)*size,glassType);
    lathe(o,d,vec4(-1.129,.338,-.912,.191)*size,glassType,vec2(1.13,.12));
    lathe(o,d,vec4(-1.264,.376,-1.129,.338)*size,glassType,vec2(.02,1.13));
    cone(o,d,vec4(-2.77,.376,-1.264,.376)*size,glassType);
    cone(o,d,vec4(-2.84,.322,-2.77,.376)*size,glassType);
    cone(o,d,vec4(-2.84,.0,-2.84,.322)*size,CAP);
    cone(o,d,vec4(-2.548,.378,-1.538,.378)*size,AMBER);
  } else {
    int body=mode==3?MIRROR:BOTTLE;
    cone(o,d,vec4(-.027,.617,0.,.624),MIRROR);
    cone(o,d,vec4(-1.817,.469,-.027,.617),body);
    cone(o,d,vec4(-1.876,.476,-1.817,.469),CAP);
    cone(o,d,vec4(-1.912,.473,-1.876,.476),MIRROR);
    cone(o,d,vec4(-1.912,.0,-1.912,.473),CAP);
    cone(o,d,vec4(.0,.0,.0,.625),STRAINER);
    cone(o,d,vec4(.0,.14,.057,.083),CAP);
    cone(o,d,vec4(.057,.0,.057,.083),MIRROR);
  }
  if(hit.t<old){
    hit.n.xy=roll*hit.n.xy;
    hit.n.xz=hit.n.xz*yaw;
  }
}

void spoon(vec3 o,vec3 d, bool wood){
  float old=hit.t;
  mat2 roll=spin(gear.y);
  o-=origin;
  o.xy=o.xy*roll;d.xy=d.xy*roll;
  if(wood){
    cone(o,d,vec4(0.,.159,.053,.175),WOOD);
    cone(o,d,vec4(.053,.175,.832,.10),WOOD);
    cone(o,d,vec4(.832,.10,2.602,.171),WOOD);
    cone(o,d,vec4(2.602,.171,2.686,.14),WOOD);
    cone(o,d,vec4(2.686,0.,2.686,.14),WOOD);
    cone(o,d,vec4(.148,.17,.181,.166),COLLAR);
  } else {
    cone(o,d,vec4(.0,.023,2.837,.024),SPOON);
    cone(o,d,vec4(2.837,.023,2.93,.055),COLLAR);
    ellipsoid(o-vec3(0.,2.951,0.),d,vec3(.064,.12,.064),MIRROR);
    ellipsoid(o,d,vec3(.103,.202,.027),MIRROR);
  }
  if(old>hit.t)hit.n.xy=roll*hit.n.xy;
  if (wood && gear.w<.998) {
    vec3 size=vec3(.186,.142,.137)*(1.-gear.w*.83);
    vec3 pos=o+origin;
    pos.xy=spin(gear.y)*o.xy+origin.xy;
    vec3 ray=d; ray.xy=spin(gear.y)*ray.xy;
    pos-=vec3(0.,bowl.z+size.y,0.);
    vec3 lo=(-size-pos)/ray,hi=(size-pos)/ray;
    vec3 tmin=min(lo,hi),tmax=max(lo,hi);
    float t=max(max(tmin.x,tmin.y),tmin.z);
    if(t<min(min(tmax.x,tmax.y),tmax.z)){
      vec3 q=(pos+t*ray)/size;
      put(t,SUGAR,normalize(sign(q)*max(abs(q)-.925,0.)),q);
    }
  }
}

void meshStrainer(vec3 o,vec3 d) {
  vec3 center=vec3(.018,bowl.x+.382,.016);
  o-=center;
  Hit old=hit;
  ellipsoid(o,d,vec3(.398,.239,.398),FILTER);
  if(hit.t<old.t && hit.coord.y>0.)hit=old;
  cone(o,d,vec4(-.018,.399,.014,.403),MIRROR);
  cone(o,d,vec4(.014,.379,.014,.403),MIRROR);
  float before=hit.t;
  mat2 roll=spin(1.427);
  o.xy=roll*o.xy;d.xy=roll*d.xy;
  cone(o,d,vec4(.39,.018,1.32,.025),MIRROR);
  ellipsoid(o-vec3(0.,1.32,0.),d,vec3(.025,.028,.027),GOLD);
  if(hit.t<before)hit.n.xy=hit.n.xy*roll;
}

void stream(vec3 o,vec3 d, int mode){
  // A moving cross-section of the parabolic jet. Solve depth in the plane of
  // the nozzle, then move forward to the actual curved surface.
  float t=(origin.z-o.z)/d.z;
  vec3 q=o+t*d;
  float y=origin.y-q.y;
  if(abs(q.x-origin.x)>.54 || y<-.022 || y>origin.y-bowl.z+.009)return;
  float landing=max(water.x,bowl.z+.004);
  // The stream hits the exposed plane of the large cube before it can
  // reach the liquid. Use the actual rotated face and spill along its edges.
  if(cubeCount>0 && vessel!=6){
    float checkX=mode==3?.018:origin.x-.127;
    for(int i=0;i<14;i++){
      if(i>=cubeCount)break;
      vec3 r=(vec3(checkX,origin.y,origin.z)-cubes[i].xyz)*axes[i];
      vec3 v=vec3(0.,-1.,0.)*axes[i];
      vec3 a=(vec3(-cubes[i].w)-r)/v, b=(vec3(cubes[i].w)-r)/v;
      vec3 lo=min(a,b),hi=max(a,b);
      float entry=max(lo.x,max(lo.y,lo.z));
      if(entry>0. && entry<=min(hi.x,min(hi.y,hi.z))) landing=max(landing,origin.y-entry-.033);
    }
  }
  float height=origin.y-landing;
  if(y<-.022 || y>height+.009 || gear.z<.002)return;
  float dist=max(.001,y);
  float flow=gear.z;
  float phase=sqrt(dist)*26.-clockTime*23.;
  float drift=.118*sqrt(dist)*flow;
  float center=origin.x-drift;
  float radius=.043*sqrt(flow)/sqrt(1.+dist*1.92);
  if(mode==3 && q.y<bowl.x+.365){
    center=.018;
    radius=.0225*sqrt(flow);
  }
  float spread=smoothstep(.0,.074,y-height+.074);
  radius+=.029*spread;
  float wave=sin(phase)*.053+sin(phase*2.822)*.064+sin(phase*1.94)*.034;
  radius*=1.+wave;
  center+=.004*sin(phase*.52)+.002*sin(phase*1.73);
  float dx=(q.x-center)/radius;
  if(abs(dx)>1.)return;
  float z=sqrt(1.-dx*dx);
  vec3 n=normalize(vec3(dx,-.054+wave,z));
  put(t-radius*z,JET,n,vec3(dx,y,z));
}

void barTools(vec3 o,vec3 d,bool primary){
  int mode=int(gear.x+.5);
  if(primary && styling.x>0.){
    vec3 local=o-vec3((1.-styling.x)*2.1,bowl.x+.013+(1.-styling.x)*.95,0.);
    cone(local,d,vec4(0.,0.,0.,bowl.w+.05),LID);
    cone(local,d,vec4(-.056,bowl.w+.04,0.,bowl.w+.05),LID);
  }
  if(mode==5 || mode==6)spoon(o,d,mode==6);
  if(mode>0 && mode<5 && gear.z>.0)stream(o,d,mode);
  if(primary && (mode>0 && mode<5 || mode==7)){

    if(mode==3)meshStrainer(o,d);
    turnTool(o,d,mode);
  }
}
