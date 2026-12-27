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
long long shapes,records,minimal,afterI,afterII,oneEnd,oneEndH,restored,other;
int maxExcess=-100;
void verify(vector<int> parts,int T){
 Graph g(parts);int N=g.N; auto& nb=g.nb;
 vector<int> alpha(N);
 for(int mask=1;mask<N;mask++){
  int v=one(mask);alpha[mask]=max(alpha[mask^v],1+alpha[mask&~v&~nb[v]]);
 }
 shapes++;
 vector<vector<Graph::V>> p(T+1,vector<Graph::V>(N*N)),v=p;
 for(int S=0;S<N;S++)for(bool only:{true,false}){
  auto r=g.start(S,only);
  for(int h=0;h<=T;h++){
   copy(r.begin(),r.end(),(only?p:v)[h].begin()+S*N);
   if(h<T)r=g.step(r);
  }
 }
 for(int A=0;A<N;A++)if(g.indep[A])for(int S=0;S<N;S++){
  int idx=S*N+A,R=S&A,B=S&~A;
  if(!B||(B&~nb[B]))continue;
  records++;
  int favI=0,favII=0;
  for(int left=B;left;){
   int q=one(left);while(nb[q]&B&~q)q|=nb[q]&B;
   left^=q;int n=ct(q),f=(ct(q&~nb[A])+1)/3;
   int r=ct(q&nb[A]),low=one(q),high=low<<(n-1);
   if(r==0&&n==2)favI|=q;
   if(n==3*f+2 && r) {
    for(int i=1;i<=n;i++)if(i%3)favI|=(low<<(i-1))&~nb[A];
    if(r==1&&n>=5){
     int erase=0;
     for(int i=2;i<n;i+=3)erase|=(low&nb[A])?low<<i:high>>i;
     int goal=S&~erase;assert(ct(erase)==f);oneEnd++;
     for(int h=0;h<=T;h++){
      oneEndH++;
      assert(p[h][idx]==p[h][goal*N+A]);
     }
    }
   }
   if(n==3*f+3 && r==2){
    for(int i=2;i<n;i+=3)favII|=low<<(i-1);
   }
  }
  for(int t=1;t<T;t++){
   int val=p[t][idx];
   if(val<=ct(R))continue;
   bool minB=true;
   for(int w=B;w;w-=one(w))if(p[t][(S^one(w))*N+A]>=val){minB=false;break;}
   if(minB)minimal++;
   if(v[t+1][idx]<=val||ct(S)-alpha[S]<=val)continue;
   for(int w=favI|favII;w;w-=one(w)){
    int x=one(w);
    if(favI&x)afterI++;else afterII++;
    if(v[t][idx+x]<val+1){
     fprintf(stderr,"bad n=%d t=%d A=%d S=%d x=%d val=%d\n",g.n,t,A,S,x,val);
     abort();
    }
   }
   if(minB)for(int w=(N-1)&~A&nb[(N-1)^A];w;w-=one(w)){
    int x=one(w);if(v[t][idx+x]>=val+1)continue;
    int observed=ct(B|(R&nb[B]))-2*(t+1);
    maxExcess=max(maxExcess,observed);other++;
   }
  }
 }
}
void lists(vector<int>& a,int free,int mx,int T){
 if(!a.empty())verify(a,T);
 for(int k=2;k<=min(free,mx);k++){
  a.push_back(k);lists(a,free-k,k,T);a.pop_back();
 }
}
// Centre and two arms, with zero or one extra pair beyond either old point.
void arms(int l,int r,int x,int y){
 int N=l+r+3+2*(x+y),L=2*x,R=L+2+l+r,C=L+l+1;
 Graph g({N});
 int A=(1<<L)|(1<<R)|(1<<C);
 int S=g.M^(1<<L)^(1<<R),sub=S^(1<<(C-1))^(1<<(C+1));
 auto p=g.start(S,true),q=g.start(sub,true);
 for(int t=0;t<=14;t++){
  assert(p[A]==q[A]);restored++;
  if(t<14){p=g.step(p);q=g.step(q);}
 }
}
int main(){
 vector<int> a;lists(a,10,10,10);
 printf("shapes=%lld records=%lld minimal=%lld\n",shapes,records,minimal);
 printf("one_end=%lld horizon_checks=%lld favorable_I=%lld favorable_II=%lld\n",oneEnd,oneEndH,afterI,afterII);
 printf("untreated_losses=%lld max_observed_minus_2H=%d\n",other,maxExcess);
 for(int l:{3,6})for(int r:{3,6})for(int x:{0,1})for(int y:{0,1})
  if(l+r+3+2*x+2*y<=17)arms(l,r,x,y);
 printf("arm_checks=%lld\n",restored);
}
