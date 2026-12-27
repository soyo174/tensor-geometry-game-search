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
int cases=0,checks=0,post=0;
int bit(int x){return 1<<x;}
void verify(Graph& g,int A,int S,int cost,int gain,int x=0){
 // Exact standalone time to gain, and a terminal question after this time.
 int need=gain+ct(A&S);
 auto p=g.start(S,true),v=g.start(S,false);
 for(int t=0;t<=cost+1;t++){
  if(t<cost&&p[A]>=need)fprintf(stderr,"early case %d n=%d t=%d cost=%d\n",cases,g.n,t,cost);
  if(t<cost)assert(p[A]<need);
  if(t==cost)assert(p[A]>=need);
  if(t==cost+1)assert(v[A]>=need+1);
  if(t==cost)assert(v[A]<need+1);
  checks++;
  if(t<=cost){p=g.step(p);v=g.step(v);}
 }
 if(x){ // Actual first x costs another round, pre-score also at cost+2.
  v=g.step(v);assert(v[A]>=need+1);
  auto r=g.start(S,false);
  for(int i=0;i<=cost;i++)r=g.step(r);
  assert(r[A|x]<need+1);
  post++;
 }
 cases++;
}
int main(){
 for(int L=3;L<=6;L++){
  Graph g({3*L-1});int A=0;
  for(int i=0;i<L-1;i++)A|=bit(3*i+2);
  verify(g,A,g.M^A,2*L-3,L-1);
 }
 for(int d=1;d<=3;d++){
  Graph g(vector<int>(d,5));int A=0;
  for(int j=0;j<d;j++)A|=bit(5*j+2);
  verify(g,A,g.M^A,3*d-1,2*d-1);
 }
 for(int l=0;l<=2;l++)for(int r=0;r<=2;r++){
  // Six-point charged path with l and r outer charged pairs.
  int n=8+3*(l+r);if(n>17)continue;
  Graph g({n});int A=0;
  for(int j=0;j<=l;j++)A|=bit(3*j);
  for(int j=0;j<=r;j++)A|=bit(n-1-3*j);
  verify(g,A,g.M^A,3+2*(l+r),2+l+r);
 }
 for(int d=1;d<=4;d++){
  // x at position 2, g at 3, spare pair 4,5. Other charged pairs follow.
  vector<int> a(d,3);a.insert(a.begin(),5);Graph g(a);int A=bit(2);
  for(int j=0;j<d;j++)A|=bit(7+3*j);
  int B=(g.M^A)&~3;
  verify(g,A,B|bit(2),2*d,d,bit(1));
 }
 for(int d=1;d<=4;d++){
  // One extra charge in the successor: first 3 vertices form x,y,z.
  Graph g(vector<int>(1+d,3));int A=0;
  for(int j=0;j<d;j++)A|=bit(3+3*j);
  int B=(g.M^A)&~1;
  verify(g,A,B,2*d-1,d,1);
 }
 // A task followed by an end reserve. Mark first and last seams.
 for(int b=3;b<=5;b++){
  int n=3*b+2;Graph g({n});int A=0;
  for(int j=0;j<b;j++)A|=bit(2+3*j);
  int T=((g.M^A)&~(3<<(3*(b-1))))|bit(2)|bit(3*b-1);
  verify(g,A,T,3+2*(b-3),1+b-3);
 }
 printf("situations=%d horizon_rows=%d actual_first=%d\n",cases,checks,post);
}
