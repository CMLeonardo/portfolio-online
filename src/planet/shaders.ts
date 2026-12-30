/**
 * Shaders do planeta.
 * BAKE calcula o relevo e ALBEDO as cores, uma vez só, em texturas cúbicas; FRAG só ilumina.
 */
const NOISE = `
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 h3(vec3 p){return vec3(pcg(uvec3(ivec3(floor(p))+32768)))/4294967295.0;}
vec3 g3(vec3 p){return h3(p)*2.-1.;}
vec4 nd(vec3 x){vec3 p=floor(x),w=x-p;vec3 u=w*w*w*(w*(w*6.-15.)+10.),du=30.*w*w*(w*(w-2.)+1.);
 vec3 ga=g3(p),gb=g3(p+vec3(1,0,0)),gc=g3(p+vec3(0,1,0)),gd=g3(p+vec3(1,1,0)),ge=g3(p+vec3(0,0,1)),gf=g3(p+vec3(1,0,1)),gg=g3(p+vec3(0,1,1)),gh=g3(p+vec3(1));
 float va=dot(ga,w),vb=dot(gb,w-vec3(1,0,0)),vc=dot(gc,w-vec3(0,1,0)),vd=dot(gd,w-vec3(1,1,0)),ve=dot(ge,w-vec3(0,0,1)),vf=dot(gf,w-vec3(1,0,1)),vg=dot(gg,w-vec3(0,1,1)),vh=dot(gh,w-vec3(1));
 float k0=va,k1=vb-va,k2=vc-va,k3=ve-va,k4=va-vb-vc+vd,k5=va-vc-ve+vg,k6=va-vb-ve+vf,k7=-va+vb+vc-vd+ve-vf-vg+vh;
 return vec4(k0+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z,
 ga+u.x*(gb-ga)+u.y*(gc-ga)+u.z*(ge-ga)+u.x*u.y*(ga-gb-gc+gd)+u.y*u.z*(ga-gc-ge+gg)+u.z*u.x*(ga-gb-ge+gf)+u.x*u.y*u.z*(-ga+gb+gc-gd+ge-gf-gg+gh)
 +du*(vec3(k1,k2,k3)+u.yzx*vec3(k4,k5,k6)+u.zxy*vec3(k6,k4,k5)+u.yzx*u.zxy*k7));}
float fbm(vec3 p,int n){float s=0.,a=.5;for(int i=0;i<n;i++){s+=a*nd(p).x;p=p*2.03+7.1;a*=.5;}return s;}
float erode(vec3 p,int n){float s=0.,a=.5;vec3 d=vec3(0);for(int i=0;i<n;i++){vec4 q=nd(p);d+=q.yzw*.55;s+=a*q.x/(1.+dot(d,d));p=p*2.03+3.7;a*=.52;}return s;}
float ridge(vec3 p,int n){float s=0.,a=.5,w=1.;for(int i=0;i<n;i++){float q=1.-abs(nd(p).x)*1.7;q*=q;s+=a*q*w;w=clamp(q*1.3,0.,1.);p=p*2.07+5.3;a*=.5;}return s;}
`;
/** Direção no cubo para cada pixel de cada face (convenção do OpenGL). */
const FACE = `vec3 faceDir(){vec2 st=gl_FragCoord.xy/size*2.-1.;float s=st.x,t=st.y;
 return normalize(face==0?vec3(1,-t,-s):face==1?vec3(-1,-t,s):face==2?vec3(s,1,t):face==3?vec3(s,-1,-t):face==4?vec3(s,-t,1):vec3(-s,-t,-1));}`;
/** Relevo. N = quantidade de cargos, projetos, cursos e certificações: cada um vira uma formação. */
export const BAKE = `precision highp float;precision highp int;uniform float size;uniform int face;uniform vec3 S[6];uniform int N[4];out vec4 o;
${NOISE}${FACE}
float bowl(float d){return d<1.?mix(-1.,.42,smoothstep(.45,1.,d)):.42*exp(-(d-1.)*5.5);}
float craters(vec3 p,float dens){vec3 c=floor(p);float s=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){vec3 q=c+vec3(i,j,k);vec3 r=h3(q+91.);if(r.x>dens)continue;vec3 ce=q+.2+.6*h3(q);float R=mix(.12,.42,r.y*r.y);float d=length(p-ce)/R;if(d<2.)s+=bowl(d)*R*(1.-smoothstep(1.2,2.,d))*mix(.4,1.,r.z);}return s;}
float seg(vec2 p,vec2 a,vec2 b){vec2 e=b-a,q=p-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
vec2 loc(vec3 v,vec3 d){vec3 e=normalize(cross(vec3(0,1,0),d));return dot(v,d)<.5?vec2(9):vec2(dot(v,e),dot(v,cross(d,e)));}
void main(){vec3 v=faceDir();
 vec3 wv=vec3(fbm(v*2.2,4),fbm(v*2.2+9.,4),fbm(v*2.2+21.,4));
 float cont=fbm(v*1.45+wv*.9,6);float hi=smoothstep(-.08,.22,cont);
 float h=cont*.9+erode(v*4.5+wv,9)*mix(.25,.7,hi)+ridge(v*5.+wv*1.5,7)*.32*smoothstep(.02,.3,cont);
 h+=craters(v*5.,.35)*.32*(1.-.6*hi)+craters(v*13.,.4)*.16+craters(v*31.,.4)*.07;
 float near=0.;for(int i=0;i<6;i++)near=max(near,1.-smoothstep(.2,.42,acos(clamp(dot(v,S[i]),-1.,1.))));
 h=mix(h,h*.3,near);
 float nz=fbm(v*9.,5),n2=fbm(v*26.,5),mark=0.,water=0.;vec2 w=vec2(nz,fbm(v*9.+40.,5));
 // experiência: um cume por cargo, do mais baixo ao mais alto
 vec2 p=loc(v,S[0]);if(p.x<8.){vec2 q=p+w*.035;float m=0.;
  for(int i=0;i<N[0];i++){float k=N[0]>1?float(i)/float(N[0]-1):1.,g=pow(k,1.25);
   m=max(m,mix(.75,2.7,g)*pow(max(0.,1.-length(q-vec2(mix(-.25,.25,pow(k,.95)),mix(-.10,.09,k)))/(mix(.125,.25,g)*min(1.,4./float(N[0])))),2.1));}
  m+=.07*smoothstep(.09,.0,seg(q,vec2(-.28,-.11),vec2(.3,.1)));h+=m*(.62+.62*ridge(v*13.,6));}
 // projetos: cânion com um afluente por projeto
 p=loc(v,S[1]);if(p.x<8.){vec2 q=p+w*.09;float d=seg(q,vec2(-.32,-.05),vec2(.32,.05))/.042;
  for(int i=0;i<N[1];i++){float x=-.27+.525*float(i)/float(max(N[1]-1,1)),sg=(i%2==0)?1.:-1.;d=min(d,seg(q,vec2(x,x*.156),vec2(x-.055,x*.156+sg*(.13+.05*fract(float(i)*.618))))/.02);}
  h-=.62*(1.-smoothstep(.25,1.,d))+.12*(1.-smoothstep(1.,2.6,d));}
 // formação: um degrau por curso
 p=loc(v,S[2]);if(p.x<8.){float d=length(p*vec2(.85,1.1))+w.x*.13+n2*.025;for(int i=0;i<N[2];i++){float r=.27-.17*float(i)/float(max(N[2]-1,1));h+=.81/float(N[2])*(1.-smoothstep(r-.012,r+.006,d));}}
 // certificações: uma cratera por certificação
 p=loc(v,S[3]);if(p.x<8.)for(int i=0;i<N[3];i++){float x=-.3+.6*float(i)/float(max(N[3]-1,1));float R=(.037+.013*fract(float(i)*.618+.3))*min(1.,6./float(max(N[3]-1,1)));float d=length(p-vec2(x,.09-1.6*x*x+.02*sin(float(i)*4.)))/R*(1.+n2*.25);if(d<3.)h+=bowl(d)*.34*(1.-smoothstep(1.6,3.,d));}
 // curiosidades: dois vulcões, um preto e um tricolor, como os gatos
 p=loc(v,S[4]);if(p.x<8.)for(int i=0;i<2;i++){float d=length(p-(i==0?vec2(-.13,.03):vec2(.13,-.04)))+w.x*.03,R=i==0?.15:.13;
  float c=pow(max(0.,1.-d/R),1.25)*1.15;c=min(c,.82-.35*(1.-smoothstep(.012,.026,d)));h+=c*(.9+.35*ridge(v*18.,5));float k=1.-smoothstep(R*.75,R*1.25,d+n2*.05);mark+=i==0?k:-k;}
 // contato: lago
 p=loc(v,S[5]);if(p.x<8.){float d=length(p*vec2(.8,1.25))+w.x*.2+n2*.05;float b=1.-smoothstep(.15,.175,d);h-=.2*(1.-smoothstep(.13,.24,d));h=mix(h,-.24,b);water=b;}
 float cl=fbm(v*vec3(2.2,4.2,2.2)+wv*2.6+vec3(3.),7);
 o=vec4(h,cl,mark,water);}`;
/** Cor do solo: poeira, basalto, rocha nas encostas, neve nos cumes e gelo nos polos. */
export const ALBEDO = `precision highp float;precision highp int;uniform float size;uniform int face;uniform samplerCube T;out vec4 o;
${NOISE}${FACE}
float H(vec3 v){return texture(T,v).r;}
void main(){vec3 v=faceDir();vec4 t=texture(T,v);vec3 e=normalize(cross(vec3(0,1,0),v)),n=cross(v,e);float E=.0016,h=t.r;
 float slope=length(vec2(H(v+e*E)-H(v-e*E),H(v+n*E)-H(v-n*E)))/(2.*E)*.058;
 float a1=fbm(v*3.1+4.,3),a2=fbm(v*12.,4);
 vec3 dust=vec3(.31,.165,.09),pale=vec3(.44,.285,.18),bas=vec3(.105,.088,.082),rock=vec3(.25,.155,.105);
 vec3 c=mix(dust,pale,smoothstep(.05,.6,h+a2*.4));c=mix(c,bas,smoothstep(.10,-.22,h+a1*1.15)*.85);c=mix(c,rock,smoothstep(.25,.75,slope)*.8);c*=1.+a2*.45;
 c=mix(c,bas*.62,max(t.b,0.)*.93);if(t.b<-.01){float cal=fbm(v*17.+2.,4);vec3 pc=mix(vec3(.40,.19,.085),mix(vec3(.47,.41,.35),bas*1.3,smoothstep(-.02,.12,cal)),smoothstep(-.2,-.02,cal));c=mix(c,pc,max(-t.b,0.)*.72);}
 float ice=smoothstep(.91,.97,abs(v.y)+a2*.13+h*.04);ice=max(ice,smoothstep(1.0,1.25,h+a2*.35)*(1.-smoothstep(.9,1.9,slope)));c=mix(c,vec3(.8,.83,.86),ice*.92);
 o=vec4(sqrt(clamp(c,0.,1.)),1.);}`;
export const VERT = `uniform samplerCube T;uniform float D;out vec3 vO;out vec3 vW;void main(){vO=normalize(position);vec4 w=modelMatrix*vec4(vO*(2.+D*textureLod(T,vO,0.).r),1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const TONE = `vec3 tone(vec3 c){c*=1.05;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}`;
export const FRAG = `precision highp float;precision highp int;uniform samplerCube T,A;uniform vec3 L,C,S[6];uniform float time,zoom;in vec3 vO,vW;out vec4 o;
${NOISE}${TONE}
float H(vec3 v){return texture(T,v).r;}
void main(){vec3 v=normalize(vO);vec4 t=texture(T,v);vec3 e=normalize(cross(vec3(0,1,0),v)),n=cross(v,e);float E=.0016;
 float gx=(H(v+e*E)-H(v-e*E))/(2.*E),gy=(H(v+n*E)-H(v-n*E))/(2.*E);
 vec3 dn=vec3(0);float micro=0.;if(zoom>.01){vec4 a=nd(v*150.),b=nd(v*340.),c=nd(v*760.);dn=(a.yzw+b.yzw*.8+c.yzw*.6)*zoom*.07;micro=(a.x+b.x+c.x)*zoom;}
 float wat=smoothstep(.4,.6,t.a);vec3 N=normalize(v-(1.-wat)*(.058*(e*gx+n*gy)+(dn-v*dot(dn,v))));
 float h=t.r;
 vec3 c=texture(A,v).rgb;c*=c;c*=1.+micro*.22;
 c=mix(c,vec3(.012,.028,.034),wat);
 float mu=dot(v,L);float sh=1.;if(mu>-.06&&mu<.75)for(int i=1;i<=10;i++){float d=.006*float(i)*(1.+.25*float(i));float hh=H(normalize(v+L*d));float ray=h+d*mu/.03+d*d*.5/.03;sh=min(sh,1.-smoothstep(0.,.10,hh-ray));}
 float ndl=max(dot(N,L),0.)*smoothstep(-.06,.10,mu)*mix(1.,sh,.86);
 vec3 V=normalize(C-vO*2.);float ca=cos(time*.004),sa=sin(time*.004);mat3 R=mat3(ca,0,sa,0,1,0,-sa,0,ca);
 float k=1.-.75*zoom;float cl=smoothstep(.10,.42,texture(T,R*v).g)*k;float cs=smoothstep(.10,.42,texture(T,R*normalize(v+L*.02)).g)*k;
 vec3 sun=mix(vec3(1.,.42,.17),vec3(1.,.95,.88),smoothstep(-.02,.38,mu))*2.35;
 vec3 col=c*(sun*ndl*(1.-.55*cs)+vec3(.010,.014,.022)+vec3(.12,.13,.155)*smoothstep(-.1,.5,mu));
 col+=wat*sun*pow(max(dot(N,normalize(L+V)),0.),220.)*1.2;
 col=mix(col,vec3(.82,.80,.78)*sun*max(mu+.06,0.)*.8+vec3(.004),cl*.72);
 float lights=0.;if(mu<.06)for(int i=0;i<6;i++){float a=acos(clamp(dot(v,S[i]),-1.,1.));if(a<.26){float web=pow(1.-min(abs(fbm(v*13.+float(i)*3.,4))*5.,1.),3.);float f=exp(-a*a*85.)*(.12+1.1*web);vec3 q=v*210.;vec3 r=h3(q);float d=length(fract(q)-.5+(r-.5)*.4);lights+=step(1.-f*.62,r.x)*smoothstep(.42,.0,d)*(.4+r.y)*(1.-wat);vec3 q2=v*90.;lights+=f*.10*max(0.,.4+fbm(q2,3)*2.)*(1.-wat);}}
 col+=vec3(1.,.62,.28)*lights*2.2*smoothstep(.06,-.08,mu)*(1.-cl*.7);
 float fr=pow(1.-max(dot(v,V),0.),3.2);vec3 air=mix(vec3(.75,.30,.13),vec3(.42,.58,.80),smoothstep(-.05,.35,mu));col=mix(col,air*1.15*smoothstep(-.16,.3,mu),fr*.72*smoothstep(-.2,.2,mu));
 o=vec4(tone(col),1.);}`;
/** Halo da atmosfera. */
export const AV = `out vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const AF = `precision highp float;uniform vec3 L,C;in vec3 vW;out vec4 o;void main(){vec3 d=normalize(vW-C);vec3 q=C-d*dot(C,d);float alt=max(length(q)-2.,0.);vec3 u=normalize(q);float m=dot(u,L);
 float g=exp(-alt/.028)*smoothstep(.13,.06,alt)*smoothstep(-.22,.35,m);vec3 c=mix(vec3(.95,.38,.15),vec3(.45,.65,.95),smoothstep(-.08,.3,m));o=vec4(c*g*.85,1.);}`;
