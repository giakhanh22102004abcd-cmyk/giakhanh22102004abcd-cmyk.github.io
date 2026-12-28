/* Light in a room, or in a street. The rooms behind the people of the films are built from boxes and cloth (kit.js, clinic.js).
   Lit by the lamps of a game engine they look flat: a real room is lit by its windows and by what every wall throws back. So
   this program follows the light itself: from every point of the picture a ray goes into the room, is thrown on from one thing
   to the next, and at each of them asks whether a window, a ceiling light or the sun is in sight. Many such ways together
   give the picture. A street (town.js) stands under an evening sky and is seen all the way round: its picture is a ring.
   paint.mjs hands it a room or a street and takes the picture.
     cc -O3 -march=native -ffast-math -o paint paint.c -lm -lpthread
     ./paint room.bin picture.ppm width samples blur-in-pixels exposure threads */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
#include <pthread.h>
typedef struct {float x,y,z;} V;
static inline V vec(float x,float y,float z){V r={x,y,z};return r;}
static inline V add(V a,V b){return vec(a.x+b.x,a.y+b.y,a.z+b.z);}
static inline V sub(V a,V b){return vec(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V mul(V a,float k){return vec(a.x*k,a.y*k,a.z*k);}
static inline V had(V a,V b){return vec(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V cross(V a,V b){return vec(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline V unit(V a){return mul(a,1.f/sqrtf(dot(a,a)+1e-20f));}
static inline float top(V a){return fmaxf(a.x,fmaxf(a.y,a.z));}
typedef struct {V a,e,f;V n[3];float uv[6];V tint;int m;} Tri;
typedef struct {V color,emit;float rough,metal;int tex,lamp;} Mat;
typedef struct {int w,h;float *p;} Tex;
typedef struct {V o,u,v,L,n;float area,power;} Quad;                 // a window or a ceiling light: corner, two edges, what it gives
typedef struct {float x,y0,y1,z0,z1;} Gap;                           // a pane in the wall on the left through which the sun comes
typedef struct {V lo,hi;int left,count;} Node;
static Tri *tri;static int nt;static Mat *mat;static int nm;static Tex *tex;static int nx;static Quad *quad;static int nq;static Gap *gap;static int ng;
static Node *node;static int nn;static V sunDir,sunL;static float sunCone;static V eye,right,up,ahead;static float half;
static int W,H,ROUND,SPP,THREADS;static float UP,DOWN;static float *film,*seen,*spread;static float total;
static uint32_t rot(uint32_t *s){*s=*s*747796405u+2891336453u;uint32_t w=((*s>>((*s>>28)+4))^*s)*277803737u;return (w>>22)^w;}
static inline float rnd(uint32_t *s){return (rot(s)>>8)*(1.f/16777216.f);}

/* The triangles are packed in boxes in boxes, so that a ray meets only a few of them. */
static void grow(V *lo,V *hi,V p){lo->x=fminf(lo->x,p.x);lo->y=fminf(lo->y,p.y);lo->z=fminf(lo->z,p.z);hi->x=fmaxf(hi->x,p.x);hi->y=fmaxf(hi->y,p.y);hi->z=fmaxf(hi->z,p.z);}
static float skin(V lo,V hi){V d=sub(hi,lo);return d.x<0?0:d.x*d.y+d.y*d.z+d.z*d.x;}
static V mid(const Tri *t){return add(t->a,mul(add(t->e,t->f),1/3.f));}
static void bounds(int from,int n,V *lo,V *hi){*lo=vec(1e9,1e9,1e9);*hi=vec(-1e9,-1e9,-1e9);for(int i=from;i<from+n;i++){grow(lo,hi,tri[i].a);grow(lo,hi,add(tri[i].a,tri[i].e));grow(lo,hi,add(tri[i].a,tri[i].f));}}
static void split(int id,int from,int n){
 Node *b=&node[id];bounds(from,n,&b->lo,&b->hi);b->left=from;b->count=n;if(n<=4)return;
 V lo=vec(1e9,1e9,1e9),hi=vec(-1e9,-1e9,-1e9);for(int i=from;i<from+n;i++)grow(&lo,&hi,mid(&tri[i]));
 float best=1e30f,cut=0;int axis=-1;enum{K=24};
 for(int a=0;a<3;a++){float l=(&lo.x)[a],h=(&hi.x)[a];if(h-l<1e-6f)continue;V L[K],H[K];int c[K]={0};for(int k=0;k<K;k++)L[k]=vec(1e9,1e9,1e9),H[k]=vec(-1e9,-1e9,-1e9);
  for(int i=from;i<from+n;i++){V m=mid(&tri[i]);int k=(int)(((&m.x)[a]-l)/(h-l)*K);if(k>=K)k=K-1;c[k]++;grow(&L[k],&H[k],tri[i].a);grow(&L[k],&H[k],add(tri[i].a,tri[i].e));grow(&L[k],&H[k],add(tri[i].a,tri[i].f));}
  float r[K];V p=vec(1e9,1e9,1e9),q=vec(-1e9,-1e9,-1e9);int s=0;for(int k=K-1;k>0;k--){if(c[k]){grow(&p,&q,L[k]);grow(&p,&q,H[k]);}s+=c[k];r[k]=s*skin(p,q);}
  p=vec(1e9,1e9,1e9),q=vec(-1e9,-1e9,-1e9);s=0;for(int k=0;k<K-1;k++){if(c[k]){grow(&p,&q,L[k]);grow(&p,&q,H[k]);}s+=c[k];float cost=s*skin(p,q)+r[k+1];if(s&&s<n&&cost<best){best=cost;axis=a;cut=l+(h-l)*(k+1)/K;}}}
 if(axis<0||best>=n*skin(b->lo,b->hi)*.98f&&n<=8)return;
 int i=from,j=from+n-1;while(i<=j){V m=mid(&tri[i]);if((&m.x)[axis]<cut)i++;else{Tri t=tri[i];tri[i]=tri[j];tri[j]=t;j--;}}
 int k=i-from;if(k<=0||k>=n)return;int c=nn;nn+=2;b->left=c;b->count=0;split(c,from,k);split(c+1,i,n-k);
}
static inline float enters(const Node *b,V o,V q,float far){
 float x0=(b->lo.x-o.x)*q.x,x1=(b->hi.x-o.x)*q.x,y0=(b->lo.y-o.y)*q.y,y1=(b->hi.y-o.y)*q.y,z0=(b->lo.z-o.z)*q.z,z1=(b->hi.z-o.z)*q.z;
 float a=fmaxf(fmaxf(fminf(x0,x1),fminf(y0,y1)),fmaxf(fminf(z0,z1),0)),e=fminf(fminf(fmaxf(x0,x1),fmaxf(y0,y1)),fminf(fmaxf(z0,z1),far));return a<=e*1.0000004f?a:1e30f;}
/* any: enough to know that something stands in the way. A thing that only shines does not. */
static int meet(V o,V d,float far,int any,float *t,float *u,float *v){
 V q=vec(1/(fabsf(d.x)<1e-9f?1e-9f:d.x),1/(fabsf(d.y)<1e-9f?1e-9f:d.y),1/(fabsf(d.z)<1e-9f?1e-9f:d.z));int stack[96],n=0,hit=-1;stack[n++]=0;
 while(n){const Node *b=&node[stack[--n]];if(enters(b,o,q,far)>=1e30f)continue;
  if(b->count){for(int i=b->left;i<b->left+b->count;i++){const Tri *T=&tri[i];V p=cross(d,T->f);float det=dot(T->e,p);if(fabsf(det)<1e-12f)continue;float k=1/det;V s=sub(o,T->a);float a=dot(s,p)*k;if(a<0||a>1)continue;V r=cross(s,T->e);float c=dot(d,r)*k;if(c<0||a+c>1)continue;float z=dot(T->f,r)*k;if(z<1e-4f||z>=far)continue;
    if(any){if(mat[T->m].lamp)continue;return i;}far=z;*t=z;*u=a;*v=c;hit=i;}continue;}
  float l=enters(&node[b->left],o,q,far),r=enters(&node[b->left+1],o,q,far);if(l<r){if(r<1e30f)stack[n++]=b->left+1;if(l<1e30f)stack[n++]=b->left;}else{if(l<1e30f)stack[n++]=b->left;if(r<1e30f)stack[n++]=b->left+1;}
 }
 return hit;}
static V look(const Tex *t,float u,float v){u-=floorf(u);v-=floorf(v);float x=u*t->w-.5f,y=v*t->h-.5f;int i=(int)floorf(x),j=(int)floorf(y);float a=x-i,b=y-j;V r={0,0,0};
 for(int q=0;q<2;q++)for(int p=0;p<2;p++){int X=((i+p)%t->w+t->w)%t->w,Y=((j+q)%t->h+t->h)%t->h;const float *c=t->p+3*(Y*t->w+X);float k=(p?a:1-a)*(q?b:1-b);r.x+=k*c[0];r.y+=k*c[1];r.z+=k*c[2];}return r;}
static void frameOf(V n,V *a,V *b){float s=n.z>=0?1:-1,k=-1/(s+n.z),c=n.x*n.y*k;*a=vec(1+s*n.x*n.x*k,s*c,-s*n.x);*b=vec(c,s+n.y*n.y*k,-n.y);}
static V wide(V n,uint32_t *s){float r=sqrtf(rnd(s)),f=6.2831853f*rnd(s),x=r*cosf(f),y=r*sinf(f);V a,b;frameOf(n,&a,&b);return unit(add(add(mul(a,x),mul(b,y)),mul(n,sqrtf(fmaxf(0,1-r*r)))));}
static V arriving(V p,V n,uint32_t *s){ // what windows, lamps and the sun send to a dull point
 V L={0,0,0};float acc=0,all=total;int i=0;static __thread float near[256];
 if(ROUND&&nq){all=0;for(int k=0;k<nq&&k<256;k++){V o=sub(quad[k].o,p);all+=near[k]=quad[k].power/(dot(o,o)+1);}float pick=rnd(s)*all;for(;i<nq-1&&i<255;i++){acc+=near[i];if(pick<acc)break;}all*=quad[i].power/near[i];}
 else{float pick=rnd(s)*total;for(;i<nq-1;i++){acc+=quad[i].power;if(pick<acc)break;}}
 if(nq){const Quad *q=&quad[i];V to=sub(add(add(q->o,mul(q->u,rnd(s))),mul(q->v,rnd(s))),p);float d2=dot(to,to),d=sqrtf(d2);V w=mul(to,1/d);float c=dot(n,w),e=-dot(q->n,w),t,u,v;if(c>0&&e>0&&meet(add(p,mul(n,2e-4f)),w,d-2e-3f,1,&t,&u,&v)<0)L=mul(q->L,c*e*q->area/d2*all/q->power/3.14159265f);}
 if(sunL.x>0){float r=sunCone*sqrtf(rnd(s)),f=6.2831853f*rnd(s);V a,b;frameOf(sunDir,&a,&b);V w=unit(add(sunDir,add(mul(a,r*cosf(f)),mul(b,r*sinf(f)))));float c=dot(n,w);
  if(ROUND){float t,u,v;if(c>0&&meet(add(p,mul(n,2e-3f)),w,1e6f,1,&t,&u,&v)<0)L=add(L,mul(sunL,c/3.14159265f));}
  else if(c>0&&w.x<0)for(int g=0;g<ng;g++){float k=(gap[g].x-p.x)/w.x;if(k<=0)continue;float y=p.y+k*w.y,z=p.z+k*w.z;if(y<gap[g].y0||y>gap[g].y1||z<gap[g].z0||z>gap[g].z1)continue;float t,u,v;if(meet(add(p,mul(n,2e-4f)),w,k-.02f,1,&t,&u,&v)<0)L=add(L,mul(sunL,c));break;}}
 return L;}
/* The sky an hour before sunset: blue above, golden near the sun and along the horizon, with thin clouds that the sun lights
   from the side. */
static float dust(int x,int y){uint32_t h=(uint32_t)x*374761393u+(uint32_t)y*668265263u;h=(h^(h>>13))*1274126177u;return ((h^(h>>16))&0xffffff)/16777215.f;}
static float drift(float x,float y){int i=(int)floorf(x),j=(int)floorf(y);float a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return (dust(i,j)*(1-a)+dust(i+1,j)*a)*(1-b)+(dust(i,j+1)*(1-a)+dust(i+1,j+1)*a)*b;}
static float ease(float a,float b,float x){x=fminf(1,fmaxf(0,(x-a)/(b-a)));return x*x*(3-2*x);}
static V heaven(V d){
 float h=fmaxf(0,d.y),k=ease(0,.62f,powf(h,.72f)),s=fmaxf(0,dot(d,sunDir)),g=powf(s,7)*.85f+powf(s,60)*1.6f;V low=vec(1.16f,.92f,.66f),high=vec(.24f,.42f,.78f);
 V c=vec(low.x+(high.x-low.x)*k+g,low.y+(high.y-low.y)*k+g*.62f,low.z+(high.z-low.z)*k+g*.30f);
 float x=d.x/(h+.16f)*1.35f+3.1f,y=d.z/(h+.16f)*2.3f+7.7f,n=0,a=.5f;for(int i=0;i<6;i++){n+=a*drift(x,y);x=x*2.03f+1.7f;y=y*2.03f+9.2f;a*=.5f;}
 float w=ease(.50f,.72f,n)*ease(.02f,.16f,h)*.72f,l=.92f+.40f*powf(.5f+.5f*dot(d,sunDir),2),m=ease(.60f,.86f,n)*.55f;V cloud=vec(l*(1.20f-.40f*m),l*(1.06f-.24f*m),l*(.96f-.06f*m));
 c=vec(c.x+(cloud.x-c.x)*w,c.y+(cloud.y-c.y)*w,c.z+(cloud.z-c.z)*w);if(d.y<0){float q=ease(0,.08f,-d.y);c=vec(c.x+(.30f-c.x)*q,c.y+(.27f-c.y)*q,c.z+(.23f-c.z)*q);}return c;}
/* note: what the ray meets first, for the cleaning below: colour, direction of the surface, distance. */
static V way(V o,V d,uint32_t *s,float *note){
 V L={0,0,0},T={1,1,1};int mirror=1;
 for(int b=0;b<9;b++){
  float t=1e9,u=0,v=0;int i=meet(o,d,1e9,0,&t,&u,&v);
  if(mirror&&b)for(int k=0;k<nq;k++){float e=-dot(quad[k].n,d);if(e<=0)continue;float z=dot(sub(o,quad[k].o),quad[k].n)/e;if(z<=1e-3f||z>=t)continue;V p=sub(add(o,mul(d,z)),quad[k].o);float a=dot(p,quad[k].u)/dot(quad[k].u,quad[k].u),c=dot(p,quad[k].v)/dot(quad[k].v,quad[k].v);if(a>=0&&a<=1&&c>=0&&c<=1){V e2=had(T,quad[k].L);float m=top(e2);if(m>4)e2=mul(e2,4/m);return add(L,e2);}}
  if(i<0){if(!ROUND)return L;V c=heaven(d);if(b&&top(c)>3)c=mul(c,3/top(c));return add(L,had(T,c));}
  if(ROUND&&!b&&t>18){float f=1-expf(-(t-18)/210);L=mul(vec(1.05f,.86f,.64f),f);T=mul(T,1-f);} // the air of the evening
  const Tri *q=&tri[i];const Mat *m=&mat[q->m];float w=1-u-v;V color=had(m->color,q->tint);V p=add(o,mul(d,t));
  V tx={1,1,1};if(m->tex>=0)tx=look(&tex[m->tex],w*q->uv[0]+u*q->uv[2]+v*q->uv[4],w*q->uv[1]+u*q->uv[3]+v*q->uv[5]);
  if(!b&&top(m->emit)<=0&&m->metal<.5f){V k=had(color,tx),n=unit(add(add(mul(q->n[0],w),mul(q->n[1],u)),mul(q->n[2],v)));if(dot(n,d)>0)n=mul(n,-1);note[0]+=k.x;note[1]+=k.y;note[2]+=k.z;note[3]+=n.x;note[4]+=n.y;note[5]+=n.z;note[6]+=t;note[7]+=1;}
  if(top(m->emit)>0){if(!m->lamp||mirror){V e=had(T,had(m->emit,tx));if(b){float k=top(e);if(k>4)e=mul(e,4/k);}L=add(L,e);}if(m->lamp)return L;}
  color=had(color,tx);
  V n=unit(add(add(mul(q->n[0],w),mul(q->n[1],u)),mul(q->n[2],v))),flat=unit(cross(q->e,q->f));if(dot(flat,d)>0)flat=mul(flat,-1);if(dot(n,flat)<0)n=mul(n,-1);if(dot(n,d)>-1e-3f)n=flat;
  float c=-dot(n,d),f=powf(1-c,5),a=fmaxf(.02f,m->rough*m->rough);V base=vec(.04f+(color.x-.04f)*m->metal,.04f+(color.y-.04f)*m->metal,.04f+(color.z-.04f)*m->metal);
  float gl=(1-m->rough)*(1-m->rough);V F=vec(base.x+(1-base.x)*f*gl,base.y+(1-base.y)*f*gl,base.z+(1-base.z)*f*gl);float chance=m->metal>.5f?1:fminf(.6f,fmaxf(.06f,top(F)));
  if(rnd(s)<chance){ // thrown back like from a more or less rough mirror
   float r=rnd(s),g=6.2831853f*rnd(s),ch=sqrtf((1-r)/(1+(a*a-1)*r)),sh=sqrtf(fmaxf(0,1-ch*ch));V x,y;frameOf(n,&x,&y);V h=unit(add(add(mul(x,sh*cosf(g)),mul(y,sh*sinf(g))),mul(n,ch)));float dh=-dot(d,h);V r2=add(d,mul(h,2*dh));if(dot(r2,flat)<=0)return L;
   T=mul(had(T,F),1/chance);d=unit(r2);o=add(p,mul(flat,3e-4f));mirror=1;
  }else{
   V dull=mul(had(color,vec(1-F.x,1-F.y,1-F.z)),(1-m->metal)/(1-chance));T=had(T,dull);V e=had(T,arriving(p,n,s));float k=top(e);if(b&&k>3)e=mul(e,3/k);L=add(L,e);
   d=wide(n,s);if(dot(d,flat)<=0)return L;o=add(p,mul(flat,3e-4f));mirror=0;
  }
  if(b>2){float k=fminf(.95f,top(T));if(rnd(s)>k)return L;T=mul(T,1/k);}
 }
 return L;}
/* A way that ends in no number at all, one in some hundred million, would spread to a white square when the grain is cleaned. */
static int broken(V l){union{float f;uint32_t i;}a={l.x},b={l.y},c={l.z};return (a.i&0x7f800000u)==0x7f800000u||(b.i&0x7f800000u)==0x7f800000u||(c.i&0x7f800000u)==0x7f800000u;}
static int nextRow;static pthread_mutex_t gate=PTHREAD_MUTEX_INITIALIZER;
static void *painter(void *x){(void)x;for(;;){pthread_mutex_lock(&gate);int y=nextRow++;pthread_mutex_unlock(&gate);if(y>=H)return 0;
  for(int i=0;i<W;i++){uint32_t s=(uint32_t)(y*W+i)*2654435761u+12345u;rot(&s);V c={0,0,0};float q2=0,*g=seen+8*(y*W+i);int n=(int)sqrtf((float)SPP),N=n*n;
   for(int k=0;k<N;k++){float px=(i+(k%n+rnd(&s))/n)/W,py=(y+(k/n+rnd(&s))/n)/H;V to;
    if(ROUND){float a=-px*6.2831853f;to=vec(sinf(a),UP-(UP+DOWN)*py,cosf(a));}else to=add(ahead,add(mul(right,(px*2-1)*half),mul(up,(1-py*2)*half)));float was[8];memcpy(was,g,32);V l=way(eye,unit(to),&s,g);if(broken(l)){memcpy(g,was,32);k--;continue;}c=add(c,l);float b=.3f*l.x+.6f*l.y+.1f*l.z;q2+=b*b;}
   float *o=film+3*(y*W+i),b=(.3f*c.x+.6f*c.y+.1f*c.z)/N;o[0]=c.x/N;o[1]=c.y/N;o[2]=c.z/N;spread[y*W+i]=fmaxf(0,q2/N-b*b)/N;}}}
/* The grain that is left goes away: a point takes the mean of its neighbours, but only of those that lie on the same surface and
   differ from it by no more than the grain does. The colours of the things themselves are taken out before, so they stay sharp. */
static void clean(void){
 int N=W*H;float *a=malloc(sizeof(float)*3*N),*b=malloc(sizeof(float)*3*N),*v=malloc(sizeof(float)*N),*w=malloc(sizeof(float)*N);
 for(int i=0;i<N;i++){float *g=seen+8*i,k=g[7]/((int)sqrtf((float)SPP)*(int)sqrtf((float)SPP)),l=0;if(k>.98f){for(int c=0;c<3;c++)g[c]=fmaxf(.02f,g[c]/g[7]);V n=unit(vec(g[3],g[4],g[5]));g[3]=n.x;g[4]=n.y;g[5]=n.z;g[6]/=g[7];l=.3f*g[0]+.6f*g[1]+.1f*g[2];}else{g[0]=g[1]=g[2]=1;g[7]=0;l=1;}
  for(int c=0;c<3;c++)a[i*3+c]=film[i*3+c]/g[c];v[i]=spread[i]/(l*l);}
 static const float h[3]={.375f,.25f,.0625f};
 for(int pass=0,step=1;pass<5;pass++,step*=2){
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){int i=y*W+x;float *g=seen+8*i,*p=a+3*i;if(g[7]==0){for(int c=0;c<3;c++)b[i*3+c]=p[c];w[i]=v[i];continue;}
   float m=0,mk=0;for(int q=-1;q<=1;q++)for(int r=-1;r<=1;r++){int X=x+r,Y=y+q;if(ROUND)X=(X+W)%W;if(X<0||Y<0||X>=W||Y>=H)continue;float k=(q?1:2)*(r?1:2);m+=k*v[Y*W+X];mk+=k;}float sigma=2.2f*sqrtf(m/mk)+1e-4f,l=.3f*p[0]+.6f*p[1]+.1f*p[2],sum=0,s2=0,o[3]={0,0,0};
   for(int q=-2;q<=2;q++)for(int r=-2;r<=2;r++){int X=x+r*step,Y=y+q*step;if(ROUND)X=(X+W)%W;if(X<0||Y<0||X>=W||Y>=H)continue;int j=Y*W+X;float *e=seen+8*j;if(e[7]==0)continue;float d=g[3]*e[3]+g[4]*e[4]+g[5]*e[5];if(d<.8f)continue;float *f=a+3*j;
     float n=powf(d,48),z=fabsf(g[6]-e[6])/(.010f*g[6]*step),k=h[abs(q)]*h[abs(r)]*n*expf(-z-fabsf(l-(.3f*f[0]+.6f*f[1]+.1f*f[2]))/sigma);sum+=k;s2+=k*k*v[j];for(int c=0;c<3;c++)o[c]+=k*f[c];}
   for(int c=0;c<3;c++)b[i*3+c]=o[c]/sum;w[i]=s2/(sum*sum);}
  float *t=a;a=b;b=t;t=v;v=w;w=t;}
 for(int i=0;i<N;i++)for(int c=0;c<3;c++)film[i*3+c]=a[i*3+c]*seen[8*i+c];}
static float *disc(float *in,float r){ // out of focus: every point becomes a small round disc of light
 if(r<=.3f)return in;int R=(int)ceilf(r);float *o=malloc(sizeof(float)*3*W*H);for(int y=0;y<H;y++)for(int x=0;x<W;x++){float a=0,b=0,c=0,n=0;for(int q=-R;q<=R;q++)for(int p=-R;p<=R;p++){float k=r+.5f-sqrtf(p*p+q*q);if(k<=0)continue;if(k>1)k=1;int X=x+p,Y=y+q;if(ROUND)X=(X+W)%W;if(X<0)X=-X;if(X>=W)X=2*W-2-X;if(Y<0)Y=0;if(Y>=H)Y=H-1;const float *f=in+3*(Y*W+X);a+=k*f[0];b+=k*f[1];c+=k*f[2];n+=k;}float *g=o+3*(y*W+x);g[0]=a/n;g[1]=b/n;g[2]=c/n;}return o;}
static float fit(float v){float a=v*(v+.0245786f)-.000090537f,b=v*(.983729f*v+.4329510f)+.238081f;return a/b;}
int main(int argc,char **argv){
 FILE *f=fopen(argv[1],"rb");if(!f)return 1;W=atoi(argv[3]);SPP=atoi(argv[4]);float blur=atof(argv[5]),light=atof(argv[6]);THREADS=argc>7?atoi(argv[7]):2;
 int h[6];if(fread(h,4,6,f)!=6)return 2;nm=h[0];nx=h[1];nt=h[2];nq=h[3];ng=h[4];ROUND=h[5];float c[20];if(fread(c,4,20,f)!=20)return 2;
 V at=vec(c[3],c[4],c[5]);eye=vec(c[0],c[1],c[2]);UP=c[3];DOWN=c[4];H=ROUND?(int)lroundf(W/6.2831853f*(UP+DOWN)):W;half=tanf(c[6]*3.14159265f/360);sunDir=unit(vec(c[7],c[8],c[9]));sunL=vec(c[10],c[11],c[12]);sunCone=c[13];ahead=unit(sub(at,eye));right=unit(cross(ahead,vec(0,1,0)));up=cross(right,ahead);
 mat=malloc(sizeof(Mat)*nm);for(int i=0;i<nm;i++){float b[10];if(fread(b,4,10,f)!=10)return 2;mat[i]=(Mat){{b[0],b[1],b[2]},{b[3],b[4],b[5]},b[6],b[7],(int)b[8],(int)b[9]};}
 tex=malloc(sizeof(Tex)*(nx+1));for(int i=0;i<nx;i++){int s[2];if(fread(s,4,2,f)!=2)return 2;int n=s[0]*s[1];uint8_t *b=malloc(n*4);if(fread(b,1,n*4,f)!=(size_t)n*4)return 2;tex[i]=(Tex){s[0],s[1],malloc(sizeof(float)*3*n)};for(int k=0;k<n;k++)for(int q=0;q<3;q++){float v=b[k*4+q]/255.f;tex[i].p[k*3+q]=v<=.04045f?v/12.92f:powf((v+.055f)/1.055f,2.4f);}free(b);}
 tri=malloc(sizeof(Tri)*nt);for(int i=0;i<nt;i++){float b[28];if(fread(b,4,28,f)!=28)return 2;Tri *t=&tri[i];t->a=vec(b[0],b[1],b[2]);t->e=sub(vec(b[3],b[4],b[5]),t->a);t->f=sub(vec(b[6],b[7],b[8]),t->a);for(int k=0;k<3;k++)t->n[k]=vec(b[9+k*3],b[10+k*3],b[11+k*3]);memcpy(t->uv,b+18,24);t->tint=vec(b[24],b[25],b[26]);t->m=(int)b[27];}
 quad=malloc(sizeof(Quad)*(nq+1));for(int i=0;i<nq;i++){float b[12];if(fread(b,4,12,f)!=12)return 2;Quad *q=&quad[i];q->o=vec(b[0],b[1],b[2]);q->u=vec(b[3],b[4],b[5]);q->v=vec(b[6],b[7],b[8]);q->L=vec(b[9],b[10],b[11]);V n=cross(q->u,q->v);q->area=sqrtf(dot(n,n));q->n=unit(n);q->power=q->area*(q->L.x+q->L.y+q->L.z);total+=q->power;}
 gap=malloc(sizeof(Gap)*(ng+1));for(int i=0;i<ng;i++)if(fread(&gap[i],4,5,f)!=5)return 2;fclose(f);
 node=malloc(sizeof(Node)*(2*nt+2));nn=1;split(0,0,nt);film=calloc(3*W*H,4);seen=calloc(8*W*H,4);spread=calloc(W*H,4);pthread_t th[64];for(int i=0;i<THREADS;i++)pthread_create(&th[i],0,painter,0);for(int i=0;i<THREADS;i++)pthread_join(th[i],0);
 clean();float *p=disc(film,blur);f=fopen(argv[2],"wb");fprintf(f,"P6 %d %d 255\n",W,H);uint32_t s=99;
 for(int i=0;i<W*H;i++){float k=light/.6f,r=p[i*3]*k,g=p[i*3+1]*k,b=p[i*3+2]*k; // the same film as in the scenes: ACES as three.js has it
  float x=fit(.59719f*r+.35458f*g+.04823f*b),y=fit(.07600f*r+.90834f*g+.01566f*b),z=fit(.02840f*r+.13383f*g+.83777f*b),o[3]={1.60475f*x-.53108f*y-.07367f*z,-.10208f*x+1.10813f*y-.00605f*z,-.00327f*x-.07276f*y+1.07602f*z};uint8_t q[3];
  for(int e=0;e<3;e++){float v=fminf(1,fmaxf(0,o[e]));v=v<=.0031308f?12.92f*v:1.055f*powf(v,1/2.4f)-.055f;q[e]=(uint8_t)fminf(255,fmaxf(0,v*255+rnd(&s)));}fwrite(q,1,3,f);}
 fclose(f);fprintf(stderr,"%d triangles, %d boxes\n",nt,nn);return 0;}
