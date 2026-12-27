// Direct search over scoring sets. The move recurrence follows experiment 27.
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
using Count=long long;
constexpr int horizon=6;
Count shapes=0,starts=0,replies=0,masks=0;
Count losses[horizon+1],globalLoss[horizon+1];
int localMax[horizon+1],globalMax[horizon+1];
void scan(const vector<int>& lengths){
 Graph g(lengths);shapes++;int n=g.n;
 vector<pair<int,int>> cases;
 vector<int> valid;
 for(int A=0;A<g.N;A++)if(g.indep[A]&&!g.state[A].req.empty()){
  valid.push_back(A);
  for(int t=(g.M^A)&g.nb[g.M^A];t;t-=one(t))cases.emplace_back(A,one(t));
 }
 starts+=valid.size();replies+=cases.size();masks+=g.N;
 vector<vector<int>> first(horizon+1,vector<int>(g.N*n,n+1));
 for(int S=1;S<g.N;S++){
  auto v=g.start(S,false);
  for(int h=1;h<=horizon;h++){
   auto w=g.step(v);
   for(auto [A,x]:cases)if(w[A]>v[A|x]){
    int& y=first[h][A*n+__builtin_ctz(x)];
    y=min(y,ct(S));
   }
   v.swap(w);
  }
 }
 for(int h=1;h<=horizon;h++){
  auto get=[&](int A,int x){return first[h][A*n+__builtin_ctz(x)];};
  for(auto [A,x]:cases){
   int j=get(A,x);
   if(j<=n){losses[h]++;localMax[h]=max(localMax[h],j);assert(j<=2*h);}
  }
  for(int A:valid){
   int j=0;
   for(auto [a,b]:g.state[A].req)j=max(j,min(get(A,a^A),get(A,b^A)));
   if(j<=n){globalLoss[h]++;globalMax[h]=max(globalMax[h],j);assert(j<=2*h);}
  }
 }
}
void lists(vector<int>& v,int left,int k){
 if(!v.empty())scan(v);
 for(int n=2;n<=min(left,k);n++){
  v.push_back(n);lists(v,left-n,n);v.pop_back();
 }
}
int main(){
 vector<int> lens;lists(lens,10,10);
 printf("graphs=%lld independent_starts=%lld answers=%lld masks_including_empty=%lld\n",shapes,starts,replies,masks);
 puts("H losing_answers max_min_size all_requests_blocked max_block_size");
 for(int h=1;h<=horizon;h++){
  if(h<=4)assert(globalMax[h]==2*h);
  printf("%d %lld %d %lld %d\n",h,losses[h],localMax[h],globalLoss[h],globalMax[h]);
 }
}
