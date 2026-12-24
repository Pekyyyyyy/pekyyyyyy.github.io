in vec3 N;
in vec3 P;
in vec2 st;
out vec4 pixel;
uniform int finish;
float band(float x,float w){return exp(-x*x/(w*w));}
void main() {
  vec3 n=normalize(N);
  if(n.z<0.) n=-n;
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  float phase=(st.y-2.*st.x+.095*sin(18.84956*st.x))*6.283185;
  float ridge=phase*110.;
  float detail=1.-smoothstep(.6,3.1,fwidth(ridge));
  float groove=sin(ridge)*detail;
  n=normalize(n+vec3(.005,.006,.012)*groove);
  vec3 r=reflect(vec3(0,0,-1),n);
  float f=1.-n.z;
  float ao=smoothstep(-2.7,1.7,P.z);
  float u=r.y+.26*r.x+.14*sin(2.5*r.z+P.y)+.12*P.x;
  vec3 ice=vec3(.42,.87,1.), violet=vec3(.48,.30,1.), rose=vec3(1.,.57,.72);
  if(finish==1){ice=vec3(1.,.95,.75);violet=vec3(.99,.32,.13);rose=vec3(1.,.67,.36);}
  if(finish==2){ice=vec3(.65,1.,.81);violet=vec3(.045,.53,.61);rose=vec3(.32,.79,1.);}
  vec3 film=mix(violet,rose,smoothstep(-.65,.8,sin(4.*n.x+2.*P.y+3.*u)));
  film=mix(film,ice,smoothstep(-.05,.92,cos(3.8*u+P.x-2.*n.y)));
  vec3 col=vec3(.024,.018,.068)+film*(.15+.16*r.x+.17*ao+.13*sin(5.*u));
  col+=film*(.62*band(u-.45,.35)+.54*band(u+.64,.19));
  col+=mix(film,vec3(1.),.7)*(.52*band(u-.58,.15)+.99*band(u-.7,.026));
  col+=mix(film,vec3(1.),.36)*(.72*band(u+.75,.056)+.63*band(u-.14,.033));
  col+=ice*(.6*band(r.x+.86,.17)+.6*band(r.x+.85,.018))*(1.-.45*r.y);
  col+=rose*(.68*band(r.x-.86,.09)+.33*band(r.z+.38,.025));
  col=mix(col,col*vec3(.13,.11,.28),.84*band(u+.24,.21));
  col*=.55+.5*ao;
  col+=mix(rose,ice,.5+.5*n.y)*(.75*pow(f,4.)+.2*band(f-.68,.045));
  col*=1.+.088*groove+.045*sin(phase*18.);
  col+=.043*(grain-.5);
  pixel=vec4(col,1.);
}
