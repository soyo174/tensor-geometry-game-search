// Full game recurrence. A negative component length encodes a cycle.
#include <algorithm>
#include <cassert>
#include <cstdlib>
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <numeric>
#include <utility>
#include <vector>
using namespace std;
int ct(int m) {return __builtin_popcount((unsigned)m);}
int one(int m) {return m&-m;}
struct Results{
 long long loose=0,local=0,critical=0,terminal=0,eq=0;
 long long assignments=0,contractions=0,proj=0,iso=0,marks=0,restore=0,post=0,noA=0,qp=0,timepairs=0;
} z;
struct State {
 vector<pair<int,int>> ch,req;
 vector<int> drop;
};
struct Part {
 int mask=0,oldnbr=0,f=0;
 vector<int> seq;
 bool ring=false,hard=false,replace=false;
};
struct Graph {
 int n,N,M;
 vector<pair<int,int>> ed;
 vector<int> adj;
 vector<State> state;
 vector<int> nb;
 vector<unsigned char> indep;
 Graph(vector<int> lens):n(0) {
  for(int k:lens) {
   int s=n; n+=abs(k); for(int i=s+1;i<n;i++) ed.emplace_back(1<<(i-1),1<<i);
   if(k<0) ed.emplace_back(1<<s,1<<(n-1));
  }
  N=1<<n; M=N-1; adj.assign(n,0);
  for(auto [a,b]:ed) {adj[__builtin_ctz(a)]|=b; adj[__builtin_ctz(b)]|=a;}
  nb.assign(N,0);state.resize(N);indep.assign(N,0);
  for(int A=0;A<N;A++) {
   if(A) nb[A]=nb[A^one(A)]|adj[__builtin_ctz(A)];
   for(auto [a,b]:ed) {
    if((a&A)&&(b&A)) state[A].ch.emplace_back(A^a,A^b);
    else if(!(A&(a|b))) state[A].req.emplace_back(A|a,A|b);
   }
   for(int t=A;t;t-=one(t)) state[A].drop.push_back(A^one(t));
   indep[A]=state[A].ch.empty();
  }
 }
 using V=signed char;
 static constexpr V impossible=-99;
 vector<V> start(int S,bool only) {
  vector<V> r(N);
  for(int A=0;A<N;A++) r[A]=(only&&!indep[A])?impossible:ct(A&S);
  return r;
 }
 vector<V> step(const vector<V>& old) {
  vector<V> r(N);
  for(int A=0;A<N;A++) {
   auto& d=state[A];
   V p=old[A];
   for(int x:d.drop) p=max(p,old[x]);
   for(auto [x,y]:d.req) p=max(p,min(old[x],old[y]));
   for(auto [x,y]:d.ch) p=min(p,max(old[x],old[y]));
   r[A]=p;
  }
  return r;
 }
 int projected(int A,int R,int B,int& erased) {
  vector<Part> all;
  for(int t=B;t;) {
   int q=one(t);
   while((nb[q]&B&~q))q|=nb[q]&B;
   t&=~q;
   assert(ct(q)>=2);
   Part p; p.mask=q;p.oldnbr=nb[q]&A;
   int left=0;
   for(int i=q;i;i-=one(i)) if(ct(nb[one(i)]&q)<2){left=one(i);break;}
   p.ring=!left;
   if(!left) left=one(q);
   int rest=q;
   while(rest) {
    assert(left);rest^=left; p.seq.push_back(left);left=one(nb[left]&rest);
   }
   int len=ct(q);
   if(p.ring) p.replace=(len%3==0||len==4);
   else {
    p.f=(ct(q&~nb[A])+1)/3; p.hard=(len+1)/3>p.f;p.replace=!p.hard;
   }
   all.push_back(p);
  }
  int K=0;
  for(auto &p:all) {
   if(p.hard && ct(p.mask)==3*p.f+3&&ct(p.oldnbr&R)==2) {
    p.replace=true;
    for(auto &a:all) if(&a!=&p&&a.hard&&(p.oldnbr&a.oldnbr))p.replace=false;
    erased+=p.replace;
   }
   if(!p.replace)K|=p.mask;
   else {
    int f=p.ring?int(p.seq.size()/3):p.f;
    int rest=p.mask&~nb[A];
    for(int i=0;i<f;i++) {
     bool ok=false;
     for(int j=int(p.seq.size())-1;j>=1;j--) {
      int pair=p.seq[j-1]|p.seq[j];
      if((pair&rest)!=pair) continue;
      K|=pair;rest&=~(pair|nb[pair]);ok=true;break;
     }
     assert(ok);
    }
   }
  }
  return K;
 }
 void checksmall(int T) {
  vector<vector<V>> v(T+1,vector<V>(N*N)),p=v;
  for(int S=0;S<N;S++) for(bool only:{false,true}) {
   auto r=start(S,only);
   for(int h=0;h<=T;h++){
    copy(r.begin(),r.end(),(only?p:v)[h].begin()+S*N);
    if(h<T)r=step(r);
   }
  }
  for(int A=0;A<N;A++) if(indep[A]) for(int S=0;S<N;S++) {
   int R=S&A,B=S&~A,D=B&nb[B],Q=D|R,erased=0;
   int K=projected(A,R,D,erased)|R;
   z.assignments++; z.contractions+=(S!=Q);z.proj+=(Q!=K);z.marks+=erased>0;
   for(int h=0;h<=T;h++){
    assert(v[h][S*N+A]==v[h][Q*N+A]);
    assert(p[h][Q*N+A]==p[h][K*N+A]);
    int r0=R&~nb[B];
    assert(v[h][S*N+A]==ct(r0)+v[h][(S^r0)*N+A]);
   }
   if(B==D&&B) {
    for(int i=R&nb[B];i;i-=one(i)){
     int u=one(i),v0=nb[u]&B;
     if(ct(v0)!=1)continue;
     z.loose++;
     for(int h=0;h<=T;h++)assert(p[h][S*N+A]==p[h][(S^v0)*N+A]);
    }
    for(int h=1;h<T;h++){
     int idx=S*N+A,val=p[h][idx],r=ct(R);
     if(val<=r)continue;
     bool minimal=true;
     for(int b=B;b;b-=one(b))if(p[h][(S^one(b))*N+A]>=val){minimal=false;break;}
     if(!minimal)continue;
     int active=B|(R&nb[B]);
     z.critical++;
     for(int i=active&R;i;i-=one(i))assert(ct(nb[one(i)]&B)==2);
     assert(K==S);
     if(v[h+1][idx]>val)continue;
     z.terminal++; assert(ct(active)<=2*h);
     z.eq+=ct(active)==2*h;
     for(int e=active;e;){
       int u=one(e);while(nb[u]&active&~u)u|=nb[u]&active;
       e^=u;
       int n0=ct(u);
       assert(n0==2||n0==3||n0==5);
       if(n0==2||n0==3)assert(!(R&u));
       if(n0==5&&R&u)assert(ct(R&u)==1&&ct(u&nb[nb[R&u]])==3);
     }
    }
   }
   int extra=Q^K;
   bool ok=false;
   for(int u=extra;;u=(u-1)&extra) {
    if(ct(u)<=2){
     bool valid=true;
     for(int h=1;h<=T;h++)if(p[h-1][K*N+A]+1>=v[h][Q*N+A]&&v[h][Q*N+A]!=v[h][(K|u)*N+A]) valid=false;
     if(valid){ok=true;break;}
    }
    if(!u)break;
   }
   assert(ok);z.restore+=extra!=0;
   for(int t=M&~A&nb[M^A];t;t-=one(t)) {
    int x=one(t),J=A|x;
    int remote=R&~nb[B];
    z.local+=!!(remote&nb[x]);
    if(!remote)continue;
    z.post++;
    for(int h=0;h<=T;h++)
     assert(v[h][S*N+J]==ct(remote)+v[h][(S^remote)*N+J]);
   }
  }
 }
 void cout_record(int H,int S,int before,int a,int b) {
   static FILE* dst=[](){
     FILE* f=fopen("ring.csv","w");assert(f);
     fputs("H,S,vH,after_a,after_b\n",f);return f;
   }();
   fprintf(dst,"%d,%d,%d,%d,%d\n",H,S,before,a,b);
 }
 void checklo(int H) {
  int m=n-2,a=1<<m,b=2*a,cyc=a-1;
  int first=n+1,second=n+1;
  for(int S=0;S<N;S++) {
   auto r=start(S,false);
   for(int h=1;h<H;h++)r=step(r);
   V pre=r[0];
   for(auto [x,y]:state[0].req)pre=max(pre,min(r[x],r[y]));
   cout_record(H,S,pre,r[a],r[b]);
   if(r[a]<pre||r[b]<pre)first=min(first,ct(S));
   for(int j=1;j<=cyc;j*=2)if(r[j]<pre)second=min(second,ct(S));
   if((S&cyc)!=cyc)assert(r[a]>=pre&&r[b]>=pre);
   if(S==cyc) assert(pre==H&&r[a]<H&&r[b]<H);
   for(int j=0;j<m;j++) if(S==(M^(1<<j)^(1<<((j+1)%m)))) assert(pre==H&&r[1<<j]<H);
  }
  assert(first==3*H-4);printf("raw lower H=%d T=%d firstAB=%d firstRing=%d\n",H,N,first,second);fflush(stdout);
 }
 void templatecheck(int A,int S,int cost,int gain,bool carry){
  auto r=start(S,true),v=start(S,false);
  int R=ct(A&S);
  for(int h=0;h<=cost+3;h++) {
   if(h<cost)assert(r[A]<R+gain);
   else assert(r[A]==R+gain);
   if(carry&&h==cost+1)assert(v[A]==R+gain+1);
   r=step(r);v=step(v);
  }
 }
 void no_templates(int A,vector<int> pairs,bool triple){
  assert(indep[A]);
  for(int S=0;S<N;S++) {
   int R=S&A,B=S&~A;
   if(B&~nb[B])continue;
   vector<int> cost;
   if(triple){
    for(auto [a,b]:ed) if((a&B)&&(b&B)&&!(R&nb[a|b])) {cost.push_back(2);break;}
   }else{
    int adjpairs=0;for(int i:pairs)if((B&i)==i)adjpairs|=i;
    assert(adjpairs==B);
    for(int t=B;t;) {
     int q=one(t);while(nb[q]&S&~q)q|=nb[q]&S;
     t&=~q;int k=ct(q&B)/2;
     if(ct(q&R)==k-1)cost.push_back((k==1)?2:4);
    }
   }
   sort(cost.begin(),cost.end());
   auto r=start(S,true);z.noA++;
   for(int h=0;h<=10;h++) {
    int rem=h;int predict=ct(R);
    for(int c:cost)if(c<=rem)predict++,rem-=c;
    assert(r[A]==predict);
    r=step(r);
   }
  }
 }
};
int main(){
 for(int n=2;n<=10;n++) {
  for(int k:{n,-n}) {
   if(k==-2)continue;
   Graph g({k});g.checksmall(6);
  }
 }
 for(int a=2;a<=5;a++)for(int b=a;b<=10-a;b++)for(int i:{a,-a})for(int j:{b,-b}) {
  if(i==-2||j==-2||(a==b&&i>j))continue;
  Graph({i,j}).checksmall(6);
 }
 printf("small raw assignments=%lld contracted=%lld projected=%lld markedII=%lld restored=%lld simultaneouspost=%lld\n",z.assignments,z.contractions,z.proj,z.marks,z.restore,z.post);fflush(stdout);
 printf("loose=%lld adjacent-to-x=%lld minimal=%lld terminal=%lld tight2t=%lld\n",z.loose,z.local,z.critical,z.terminal,z.eq);
 Graph({3}).no_templates(1,{6},false);
 Graph({4}).no_templates(9,{6},false);
 Graph({-3}).no_templates(1,{6},false);
 Graph({5}).no_templates(17,{},true);
 Graph({-4}).no_templates(1,{},true);
 Graph({7}).no_templates(73,{6,48},false);
 Graph({10}).no_templates(585,{6,48,384},false);
 Graph({-6}).no_templates(9,{6,48},false);
 printf("no templates all eligible S=%lld\n",z.noA);fflush(stdout);
 Graph({5}).templatecheck(4,31,3,1,false);
 Graph({6}).templatecheck(36,31,3,1,false);
 Graph({13}).templatecheck(4681,4094,5,1,true);
 Graph({-12}).templatecheck(585,4094,5,1,true);
 Graph({-9}).templatecheck(73,446,5,2,false);
 for(int k=2;k<=5;k++) {
  Graph g({-(3*k+1)});g.templatecheck(0,g.M,k+3,k+1,true);
 }
 printf("A,B,C,bonus passed\n");fflush(stdout);
 for(int H=4;H<=5;H++)Graph({4-3*H,2}).checklo(H);
}
