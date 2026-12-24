uniform vec2 angles;
in vec2 coord;
out vec3 N;
out vec3 P;
out vec2 st;
const float tau = 6.28318530718;

vec3 curve(float u) {
  return vec3(sin(u)+2.*sin(2.*u), cos(u)-2.*cos(2.*u), -1.14*sin(3.*u));
}
vec3 surface(vec2 uv) {
  float u=uv.x*tau, v=uv.y*tau;
  vec3 p=curve(u);
  vec3 t=normalize(curve(u+.001)-curve(u-.001));
  vec3 a=normalize(cross(t,vec3(0.,0.,1.)));
  vec3 b=cross(a,t);
  float k=u*2.+.44*sin(3.*u);
  float w=.75+.17*cos(2.*(v-k))+.04*cos(4.*(v-k));
  return p+w*(cos(v)*a+sin(v)*b);
}
void main(){
  vec2 c=cos(angles),s=sin(angles);
  mat3 turn=mat3(c.y,0.,-s.y, 0.,1.,0., s.y,0.,c.y)
           *mat3(1.,0.,0., 0.,c.x,s.x, 0.,-s.x,c.x)
           *mat3(.952,.306,0.,-.306,.952,0.,0.,0.,1.);
  vec3 p=surface(coord);
  vec2 d=vec2(.00015,0.);
  vec3 du=surface(coord+d)-surface(coord-d);
  vec3 dv=surface(coord+d.yx)-surface(coord-d.yx);
  N=turn*normalize(cross(du,dv));
  P=turn*p;
  st=coord;
  gl_Position=vec4((P.xy-vec2(-.27,-.25))/vec2(4.45,4.1),-P.z*.17,1.);
}
