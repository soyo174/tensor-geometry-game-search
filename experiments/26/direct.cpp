// Direct independent-time checks including both answers across the boundary.
// A dropped in-hand goal costs a move and must be replaced to reach the same score.
#include <iostream>
#include <vector>
#include <cstdint>
#include <algorithm>
#include <cassert>
using namespace std;
using U=uint64_t;
int pop(int x){return __builtin_popcount(unsigned(x));}
const int fail=-1;
struct Edge{int a,b;};
struct Graph{
 int k,n,r,old,all,allButCenter;
 int adj[30]={}; vector<Edge> edges;
 Graph(int m):k(m+3),n(6*k-4){
   old=(1<<6)|(1<<10);r=m+2;
   auto link=[&](int i,int j){adj[i]|=1<<j;adj[j]|=1<<i;edges.push_back({i,j});};
   for(int i=0;i<3;i++)link(i,3+i);
   for(int i=0;i<2;i++){
     int b=6+4*i;
     link(i,b+1);link(b+1,b);link(b,b+2);link(b+2,i+1);link(b,b+3);
   }
   for(int i=0;i<m;i++){
     int j=14+6*i; old|=1<<(j+3);
     link(j,j+1);link(j,j+2);link(j+2,j+3);
     link(j+3,j+4);link(j+3,j+5);link(j+4,i+1==m?1:j+6);
   }
   all=(1<<n)-1; allButCenter=(all^old)&~7;
   for(int i=0;i<m;i++)allButCenter^=1<<(14+6*i);
   assert(pop(old)==r&&int(edges.size())==n-1);
 }
};
struct Ent{U key;int val,gen;};
const int M=1<<22;
Ent tab[M];int gen=0;
struct Solver{
 Graph &g;
 int price[30]={},goal,paidMask,removed=0;
 long long visits=0;
 Solver(Graph&graph):g(graph){}
 int solve(int I,int paid,int h){
   if(h<0)return fail; int need=goal-pop(I);if(need<=0)return 0;
   if(h<need)return fail;
   U key=I|(U(paid)<<g.n)|(U(h)<<(g.n*2));
   Ent &ent=tab[(key*0x9e3779b97f4a7c15ULL)>>(64-22)];
   if(ent.gen==gen&&ent.key==key)return ent.val;
   visits++;
   auto finish=[&](int x){ent={key,x,gen};return x;};
   struct C{int a,b,x,y,cost;};
   C options[32];int cnt=0;
   for(auto [a,b]:g.edges)if(!((1<<a|1<<b)&(I|removed))){
      int x=pop(g.adj[a]&I),y=pop(g.adj[b]&I);
      int cx=x+((paid>>a&1)?0:price[a]),cy=y+((paid>>b&1)?0:price[b]);
      if(h<need+max(cx+x,cy+y))continue;
      if(cx+x<cy+y){swap(a,b);swap(cx,cy);}
      options[cnt++]={a,b,cx+1,cy+1,max(cx,cy)};
   }
   sort(options,options+cnt,[](C a,C b){return a.cost<b.cost;});
   for(int j=0;j<cnt;j++){
     auto [a,b,x,y,cost]=options[j];
     int u=solve((I&~g.adj[a])|1<<a,paid|(paidMask&1<<a),h-x);
     if(u==fail)continue;
     int v=solve((I&~g.adj[b])|1<<b,paid|(paidMask&1<<b),h-y);
     if(v==fail)continue;
     return finish(0);
   }
   return finish(fail);
 }

 bool run(int drop,int h){
   ++gen;
   removed=drop<0?0:1<<drop;
   goal=g.k+g.r-1;paidMask=0;
   for(int i=0;i<g.n;i++)if(price[i])paidMask|=1<<i;
   return solve(g.old,0,h)!=fail;
 }
};
int main(int argc,char**argv){
 int limit=argc>1?stoi(argv[1]):2; assert(limit>=0&&limit<=2);
 for(int m=0;m<=limit;m++){
   Graph g(m);Solver s(g);
   int price[]={14,1,13,15,13,16,0,0,0,0,0,5,5,2};
   copy(price,price+14,s.price);
   for(int i=0;i<m;i++)s.price[15+6*i]=5;
   if(m)s.price[g.n-2]=5;
   int T=28+5*m;
   bool good=s.run(-1,T),early=s.run(-1,T-1);
   assert(good&&!early);
   cout<<"k "<<m+3<<" T "<<T<<" threshold "<<s.goal<<endl;
   for(int j=0;j<g.n;j++)if(g.allButCenter>>j&1){
     bool keep=s.run(j,T);assert(!keep);
     cout<<"minus "<<j<<" ok "<<keep<<endl;
   }
   cout<<"total calls without cached result "<<s.visits<<endl;
 }
}
