// Liquid details are sampled where the ray actually crossed the surface,
// keeping the microbubbles and the condensation on opposite sides of the wall.
vec3 bead(vec2 uv,float cutoff) {
  vec2 id=floor(uv);
  vec4 r=tex((id+.5)/256.);
  vec2 a=fract(uv)-.5-(r.xy-.5)*.57;
  if(r.z<cutoff)return vec3(0.);
  float size=.048+.178*pow(r.w,2.6);
  a.y*=.91;
  vec2 v=a/size;
  return vec3(v,1.-smoothstep(.84,1.16,dot(v,v)));
}
vec3 wetGlass(vec3 color,vec2 uv,float intensity){
  vec3 b=bead(uv*5.2,.73);
  if(b.z==0.)b=bead(uv*14.2,.68);
  if(b.z==0.)b=bead(uv*29.5,.64);
  float spec=exp(-sq(length(b.xy-vec2(-.31,.42)))*19.);
  float bright=exp(-sq(length(b.xy-vec2(.32,-.54)))*8.);
  float edge=smoothstep(.48,.98,length(b.xy));
  float light=.132-.236*b.y;
  vec3 waterDrop=color*(.572+.26*edge)+vec3(.032,.04,.051)+light*.39+spec*.94+bright*.55;
  return mix(color,waterDrop,b.z*intensity);
}
float glints(vec2 x){
  float f=hash(floor(x));
  vec2 center=.22+.56*tex((floor(x)+.5)/256.).rg;
  float radius=.047+f*f*.236;
  vec2 w=(fract(x)-center)/radius;
  float weight=1.-smoothstep(.68,1.19,dot(w,w));
  return weight*(.46+.46*w.y+.36*length(w));
}
vec3 effervesce(vec3 color,vec2 uv){
  float f=glints(uv*12.+vec2(0.,-clockTime*3.3))*.81;
  f+=glints(uv*18.+vec2(.3*sin(uv.y*8.+clockTime*2.),-clockTime*10.1))*.56;
  f+=glints(uv*31.+vec2(.0,-clockTime*4.1))*.49;
  f+=glints(uv*17.+vec2(.6,5.286))*.59;
  float column=pow(.5+.5*sin(uv.x*27.+sin(uv.x*15.)*3.+.135*sin(uv.y*7.)),3.);
  return mix(color,vec3(1.09,1.12,1.16),sat(f*(.14+.79*column)));
}
vec3 microfoam(vec3 point,vec3 n,bool top) {
  vec2 uv=top?point.xz:vec2(atan(point.x,point.z),point.y)*vec2(bowl.w,1.);
  vec3 irregular=fbm(uv*42.);
  float light= .94-.135*point.x+.092*n.y+.057*(irregular.y-.5);
  vec3 creme=water.y>1.65?vec3(.82,.562,.33):vec3(.994,.945,.83);
  float crema=water.y>1.65?.116:.039;
  float micro=glints(uv*56.)*.26+glints(uv*118.)*.23+glints(uv*21.)*.11;
  float graininess=(noise(uv*242.)-.5)*.128;
  light+=(.56-irregular.z)*crema+.046*irregular.x;
  light-=micro-graininess;
  vec3 coffee=creme*light;
  if(top){
    coffee*=1.-.085*pow(length(point.xz)/bowl.w,7.);
    for(int i=0;i<2;i++){
      if(float(i)>=detail.w)break;
      vec2 q=(point.xz-vec2(-.122+.237*float(i),.097-.12*float(i)))*12.75;
      float d=length(q*vec2(1.,.85));
      coffee=mix(coffee,vec3(.57,.172,.03)+.093*irregular,smoothstep(.0,.19,1.03-d+.25*(irregular.x-.5)));
      coffee*=1.-.34*exp(-sq((d-.93)*12.));
    }
  }
  return coffee;
}
