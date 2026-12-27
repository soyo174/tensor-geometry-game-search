// Exhaust all minimum-support three-safe subgraphs which avoid five-round
// exchange obstructions on 5 or 6 vertices. H is the complement of the play graph.
#include <algorithm>
#include <array>
#include <iostream>
#include <fstream>
#include <vector>
#include <cstdint>
#include <set>
#include <map>
#include <cassert>
#include <cstdlib>
using namespace std;
int bit(int x){return 1<<x;}
int cnt(int x){return __builtin_popcount((unsigned)x);}
#define FOR(i,S) for(int Z##i=(S),i;Z##i&&(i=__builtin_ctz((unsigned)Z##i),true);Z##i&=Z##i-1)
constexpr int MAX=20;
struct Graph{
 int h[MAX]{};
 void add(int i,int j){assert(i!=j);h[i]|=bit(j);h[j]|=bit(i);}
 void set(int i,int j,bool e){h[i]=(h[i]&~bit(j))|(int(e)<<j);h[j]=(h[j]&~bit(i))|(int(e)<<i);}
 bool clash(int S)const{ // two nonadjacent vertices in H
   while(S){int i=__builtin_ctz(S);S&=S-1;if(S&~h[i])return true;}
   return false;
 }
 int good(int S)const{
   int t=0;FOR(i,S) if(clash(S&h[i]))t|=bit(i);return t;
 }
 bool safe2(int S)const{return clash(good(S));}
 bool safe3(int S)const{
   int t=0;FOR(i,S)if(safe2(S&h[i])){if(t&~h[i])return true;t|=bit(i);}return false;
 }
 bool exchange(int S)const{
   int F=good(S);
   if(!F||clash(F))return false;
   bool ok=false;
   FOR(i,S&~F)if((S&h[i]&~F) && (F&~h[i])){ok=true;break;}
   if(!ok)return false;
   // tau(G[S]) >= 3 iff deleting any two vertices leaves an edge of G.
   FOR(i,S)FOR(j,S&(bit(i)-1)) if(!clash(S^bit(i)^bit(j)))return false;
   return true;
 }
 bool d5(int S)const{
   FOR(i,S)FOR(j,S&h[i]&(bit(i)-1)){
      int T=S&~(h[i]|h[j]);
      if(good(T))return true;
   }
   return false;
 }
 void show(int n)const{
   for(int i=0;i<n;++i)cout<<h[i]<<(i+1<n?' ':'\n');
 }
};
struct Shape{int n;Graph g;};
vector<Shape> forms;
void setup(){
 for(auto s:vector<string>{"4 12 02 03 13","5 13 02 12 04","5 12 04 03 14 23","6 02 03 04 12 14 15 24 25 34"}){
   Shape T{};T.n=s[0]-'0';
   for(int j=2;j<(int)s.size();j+=3)T.g.add(s[j]-'0',s[j+1]-'0');
   assert(T.g.safe2(bit(T.n)-1));forms.push_back(T);
 }
}
struct Search{
 int target,X,Y,C,U,V,roots=3,full;
 int i0,j0;
 Graph g;
 long long frames=0,bases=0,branches=0,solutions=0;
 vector<int> six[1<<14];
 bool first=false;
 int mark=false;
 void init(){
   full=bit(target)-1;
   for(int T=0;T<=full;T++)if(cnt(T)==6)for(int S=T;;S=(S+1)|T){six[S].push_back(T);if(S==full)break;}
 }
 bool ok(int S,int changed=~0){
   if(S!=full && g.safe3(S))return false;
   if(g.d5(S))return false;
   for(int T:six[S])if((T&changed)&&g.exchange(T))return false;
   if(S==full){FOR(i,S)if(g.safe3(S^bit(i)))return false;}
   return true;
 }
 bool outside(int P,int Q,int root,int S){
   int T=g.h[root]&S;
   FOR(a,P&~Q)if(g.safe2(T&~bit(a)))return false;
   return true;
 }
 vector<int> domain[MAX];
 bool leaf=false;
 void runrows(int rem,int W,int active){
   if(first&&solutions)return;
   ++branches;
   if(!rem){++solutions;if(solutions<=4){cout<<"EX "<<target<<" "<<i0<<' '<<j0<<" ";g.show(target);}return;}
   int r=-1;
   FOR(u,rem)if(r<0||domain[u].size()<domain[r].size())r=u;
   for(int choice:domain[r]){
      bool ok0=true;
      FOR(v,W){
        bool found=false;
        for(int p:domain[v])if(!(p&active&~g.h[v])&&!(g.h[v]&active&~p) && (!!(choice&bit(v))==!!(p&bit(r)))){found=true;break;}
        if(!found){ok0=false;break;}
      }
      if(!ok0)continue;
      FOR(v,W)g.set(r,v,choice&bit(v));
      int S=(full&~rem)|bit(r);
      if(!ok(S,bit(r)))continue;
      if(!outside(X,Y,0,S)||!outside(Y,X,1,S))continue;
      runrows(rem^bit(r),W,active|bit(r));
   }
 }
 bool assign(int S,int W,int T){
   FOR(u,S){
      auto &D=domain[u];D.clear();
      int A=roots|T|bit(u);
      for(int c=W;;c=(c-1)&W){
         FOR(v,W)g.set(u,v,c&bit(v));
         if(ok(A,bit(u)) && outside(X,Y,0,A) && outside(Y,X,1,A))D.push_back(c);
         if(!c)break;
      }
      if(D.empty())return false;
   }
   return true;
 }
 void base(){
   ++frames;
   FOR(i,X)g.add(0,i);FOR(i,Y)g.add(1,i);
   for(int p=U;;p=(p-1)&U){
      FOR(v,U)g.set(1,v,p&bit(v));
      if(ok(X|roots))for(int q=V;;q=(q-1)&V){
         FOR(v,V)g.set(0,v,q&bit(v));
         if(ok(Y|roots)){
            ++bases;
            if(assign(U,V,Y)&&assign(V,U,X)){
               long long r=1,c=1;
               FOR(u,U)r*=domain[u].size(); FOR(v,V)c*=domain[v].size();
               if(r<c)runrows(U,V,0);else runrows(V,U,0);
            }
         }
         if(!q||(first&&solutions))break;
      }
      if(!p||(first&&solutions))break;
   }
 }
 void go(int i,int j){
   i0=i;j0=j;
   auto A=forms[i],B=forms[j];int n=A.n,m=B.n,s=n+m+2-target;
   if(s<0||s>min(n,m))return;
   X=(bit(n)-1)<<2;
   for(int u=0;u<bit(n);u++)if(cnt(u)==s)for(int v=0;v<bit(m);v++)if(cnt(v)==s){
      vector<int>a,b;
      FOR(i,u)a.push_back(i+2);FOR(j,v)b.push_back(j);
      do{
        g=Graph{};C=u<<2;U=X^C;V=(bit(m-s)-1)<<(n+2);Y=C|V;
        int ids[MAX],off=n+2;
        for(int t=0;t<s;t++)ids[b[t]]=a[t];
        FOR(t,bit(m)-1-v)ids[t]=off++;
        for(int x=0;x<n;x++)FOR(y,A.g.h[x])g.add(2+x,2+y);
        bool valid=true;
        for(int x=0;x<m;x++)for(int y=0;y<x;y++){
           bool edge=B.g.h[x]&bit(y);
           if((v&bit(x))&&(v&bit(y))&&edge!=!!(g.h[ids[x]]&bit(ids[y])))valid=false;
           if(edge)g.add(ids[x],ids[y]);
        }
        if(valid)base();
        if(first&&solutions)return;
      }while(next_permutation(b.begin(),b.end()));
   }
 }
};
int main(int argc,char**argv){
 setup();int hi=argc>=2?atoi(argv[1]):14,lo=argc>=3?atoi(argv[2]):12;
 if(hi>14||lo<12||lo>hi)return 2;
 for(int k=hi;k>=lo;k--){
  Search s;s.target=k;s.init();s.first=argc>=4;
  for(int i=0;i<4;i++)for(int j=i;j<4;j++)if(forms[i].n+forms[j].n+2>=k){
   s.go(i,j);cout<<"n="<<k<<" i="<<i<<" j="<<j<<" frames="<<s.frames<<" bases="<<s.bases<<" branches="<<s.branches<<" solutions="<<s.solutions<<endl;
   if(s.first&&s.solutions)return 0;
  }
 }
}
