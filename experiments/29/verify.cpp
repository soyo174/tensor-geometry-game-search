// Independent clock and original rules. The move recurrence follows experiment 27.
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
struct State {
 vector<pair<int,int>> ch,req;
 vector<int> drop;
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

};
int Hn=0,block=0,post=0,clockcounts=0,pref=0,prun=0;
int bit(int x){return 1<<x;}
void arm(int L,int d,int right=0){
 // One coloured segment of length L surrounded by two old target points.
 // The branch on the h side is otherwise unrestricted in targets and initial old points.
 Graph g({d+L+2+right});int h=bit(d),z=bit(d+L+1),active=(z-h)|z,ext=h-1;
 for(int C=0;C<=ext;C++){
   int A=C|h|z;
   if(right)A|=(z<<2);
   if(!g.indep[A])continue;
   for(int U=0;U<=ext;U++) {
    if(U&g.nb[h])continue; // h has no retained targets outside this segment.
    int S=active|U;
    if(right)S|=z<<2;
    auto v=g.start(S,false),w=g.start(S^z,false);
    for(int t=1;t<=6;t++){
     v=g.step(v);w=g.step(w);
     for(int q=(g.M^A)&g.nb[g.M^A]&~(g.nb[z]);q;q-=one(q)){
      int x=one(q);
      if(L==4&&(x==(h<<2)||x==(h<<3)))continue;
      int J=A|x;
      if(v[J]!=w[J]+1){
       fprintf(stderr,"failed L=%d d=%d A=%d U=%d x=%d t=%d %d %d\n",L,d,A,U,x,t,v[J],w[J]);
       abort();
      }
      post++;
     }
    }
    block++;
   }
 }
}
void compare(Graph& g,int A,int S,int t,int gain,int x=0){
 auto p=g.start(S,true),v=g.start(S,false);int base=ct(A&S);
 for(int h=0;h<=t+1;h++){
  if(x==0&&h<t)assert(p[A]<base+gain);
  if(h==t)assert(v[A|x]<base+gain+1);
  if(h==t+1)assert(v[A]>=base+gain+1);
  if(h<t+1){v=g.step(v);p=g.step(p);}
  clockcounts++;
 }
 Hn++;
}
void equality(vector<int> lengths){
 Graph g(lengths); int N=g.N;
 for(int A=0;A<N;A++)if(g.indep[A]){
   // This block uses fixed all-new targets and every possible subset of A.
   for(int h=1;h<=5;h++){
    if(g.n>12)continue;
    int B=g.M^A;if(!B||(B&~g.nb[B]))continue;
    for(int q=A;;q=(q-1)&A){
     bool ok=true;
     for(int i=q;i;i-=one(i))if(ct(g.nb[one(i)]&B)!=2)ok=false;
     if(ok&&ct(q|B)==2*h){
      int S=q|B;
      auto v=g.start(S,false),p=g.start(S,true);
      vector<vector<Graph::V>> small;
      for(int e=B;e;e-=one(e))small.push_back(g.start(S^one(e),true));
      for(int j=0;j<h;j++){p=g.step(p);v=g.step(v);for(auto &r:small)r=g.step(r);}
      v=g.step(v);pref++;
      if(v[A]==p[A]&&p[A]>ct(q)){
       bool minimal=true;for(auto &r:small)minimal&=(r[A]<p[A]);
       if(minimal){
        prun++;assert(q==0);assert(!(g.nb[B]&A));assert(p[A]==h);
       }
      }
     }
     if(!q)break;
    }
   }
 }
}

void lists(vector<int>& v,int left,int k){
 if(!v.empty())equality(v);
 for(int n=2;n<=min(left,k);n++){
  v.push_back(n);lists(v,left-n,n);v.pop_back();
 }
}
void two_arms(){
 int count=0;
 for(int a=3;a<=9;a+=3)for(int b=a;a+b<=12;b+=3){
  Graph g({a+b+3});
  int A=bit(0)|bit(a+1)|bit(a+b+2);
  int S=g.M^bit(0)^bit(a+b+2);
  int F=(a+b)/3-2;
  auto p=g.start(S,true);
  for(int t=0;t<=F+4;t++){
   if(t==F+3)assert(p[A]<1+F+2);
   if(t==F+4)assert(p[A]==1+F+2);
   if(t<F+4)p=g.step(p);
  }
  count++;
 }
 printf("isolated_arm_pairs=%d\n",count);
}
int main(){
 two_arms();
 for(int L:{2,4})for(int d=0;d<=5;d++)arm(L,d);
 vector<int> v;lists(v,10,10);
 // A double and the other side of the split segment.
 for(int P=2;P<=3;P++){
  vector<int> a={11};if(P==3)a.push_back(5);
  Graph g(a);int A=bit(2)|bit(8);if(P==3)A|=bit(13);
  int x=bit(5),S=(g.M^A)&~(x|bit(9)|bit(10));
  compare(g,A,S,3*P-2,2*P-2,x);
  int Y=(g.M^A)&~(bit(9)|bit(10));
  compare(g,A,Y|bit(2),3*P-2,2*P-2);
 }
 for(int n:{4,5}){
  Graph g({n*3+1});int A=0;for(int i=0;i<=n;i++)A|=bit(3*i);
  // Three internal markers form a five-round task.
  {
   int S=g.M^A;
   // four initial full pairs and three interior markers, followed by ordinary fillers
   compare(g,A,S|bit(3)|bit(6)|bit(9),5+2*(n-4),n-3);
  }
 }
 for(int d:{4,5}){
  // Start balanced: old at 2,5,...; first two pairs are the A task.
  Graph g({3*d});int A=0;for(int i=0;i<d;i++)A|=bit(3*i+2);
  compare(g,A,(g.M^A)|bit(2)|bit(3*d-1),3+2*(d-3),d-2);
 }
 // One optional edge choice on a three-new-point segment.
 Graph g({14});int A=bit(0)|bit(4)|bit(7)|bit(10)|bit(13);
 compare(g,A,((g.M^A)&~bit(1))|bit(4)|bit(13),5,2);
 printf("extension_instances=%d successor_entries=%d\n",block,post);
 printf("tight_candidates=%d tight_minimal=%d\n",pref,prun);
 printf("clock_cases=%d horizon_checks=%d\n",Hn,clockcounts);
}
