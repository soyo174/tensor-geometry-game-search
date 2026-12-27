// Exhaust all connected paid path descriptions up to the given segment count.
// New vertices are placed on a path; old neighbours are identified by index.
#include <algorithm>
#include <array>
#include <cassert>
#include <iostream>
#include <vector>
#include <set>
using namespace std;
long long shapes,cuts,assignments,flips,totalPairings,wide;
struct Segment{int n,L,R;}; // 0 means no old neighbour
using V=vector<Segment>;
int f(Segment p){return (p.n-!!p.L-!!p.R+1)/3;}
bool paid(Segment p){return (p.n+1)/3>f(p);}
using Rows=vector<pair<int,int>>;
struct Stat{int F,a,m,z;};
int match(const Rows& rows,int banned=0){
 // Greedy earliest available old neighbour is optimal in path order.
 int last=0,value=0;
 for(auto [x,y]:rows){
  if(x && x!=banned && x>last)last=x,value++;
  else if(y && y!=banned && y>last)last=y,value++;
 }
 return value;
}
Stat stats(const V& a){
 int F=0,m=0,z=0,nn=0;
 Rows rows;
 for(auto p:a){
  F+=f(p);
  if(paid(p))rows.emplace_back(p.L,p.R),nn++;
 }
 m=match(rows);
 for(int i=0;i<(int)a.size();){
  if(!paid(a[i])){i++;continue;}
  int j=i,split=0;
  while(true){
   auto p=a[j];split|=(p.n%3==2&&f(p)>0&&p.L&&p.R);
   if(j+1>=(int)a.size()||!p.R||p.R!=a[j+1].L||!paid(a[j+1]))break;
   j++;
  }
  z+=(a[i].L&&a[j].R&&split);
  i=j+1;
 }
 return {F,nn,m,z};
}
void sparse(const V& a,const Stat D){
 int expected=D.m+D.z,maxP=-1,nII=0;
 for(auto p:a)nII+=(paid(p)&&p.n%3==0);
 for(int s=0;s<(1<<nII);s++){
  assignments++;
  int b=s;Rows u;
  for(auto p:a){
   if(paid(p)){
    if(p.n%3==0){
     if(b&1)p.L=0;else p.R=0;
     b>>=1;p.n--;
    }
    for(int i=1;i<p.n;i+=3)u.emplace_back((i==1)?p.L:0,(i+1==p.n)?p.R:0);
   }
   else for(int i=0;i<f(p);i++)u.emplace_back(0,0);
  }
  assert((int)u.size()==D.F+D.a);
  int P=match(u);maxP=max(maxP,P);totalPairings+=u.size();
  if(P==expected&&nII){
   bool nonleft=false;
   for(int i=0;i<(int)u.size();){
    if(!u[i].first&&!u[i].second){i++;continue;}
    int j=i;
    while(j+1<(int)u.size()&&u[j].second&&u[j].second==u[j+1].first)j++;
    nonleft|=(u[i].first||u[j].second);i=j+1;
   }
   assert(nonleft);flips++;
  }
 }
 assert(maxP==expected);
}
void check(V& a){
 shapes++;
 auto D=stats(a);sparse(a,D);
 for(int i=0;i<(int)a.size();i++){
  auto p=a[i];
  for(int x=1;x<=p.n;x++){
   bool old=(x==1&&p.L)||(x==p.n&&p.R);
   if(p.n%3==2 && !old && x%3)continue;
   if(p.n%3==0 && x%3==2)continue;
   cuts++;
   V b(a.begin(),a.begin()+i);
   if(x>2)b.push_back({x-1,p.L,0});
   if(p.n-x>=2)b.push_back({p.n-x,0,p.R});
   b.insert(b.end(),a.begin()+i+1,a.end());auto d=stats(b);
   int c=D.F+D.a+D.m-d.F-d.a-d.m;
   assert(-1<=c&&c<=2);
   if(p.n%3==0)assert(D.F==d.F&&D.a==d.a&&0<=c&&c<=1);
   else if(old)assert(D.F==d.F&&D.a==d.a+1&&1<=c&&c<=2);
   else assert(D.F==d.F+1&&D.a+1==d.a&&-1<=c&&c<=0);
   if(p.n%3==2&&!old)assert(d.z>=D.z+c);
   if(c==2){
    assert(a.front().L||a.back().R);
    const int g=(x==1?p.L:p.R);
    Rows u;
    for(auto z:b)if(paid(z))u.emplace_back(z.L,z.R);
    if(match(u,g)<d.m)wide++;
   }
   if(a.size()<=4)sparse(b,d);
  }
 }
}
void generate(V& a,int size,int l,int r){
 int i=a.size();
 if(i==size){check(a);return;}
 int L=(i||l)?i+1:0,R=(i+1<size||r)?i+2:0;
 if(!L&&!R)return;
 for(int n:{2,3,5,6,8,9}){
  if((!L||!R)&&n!=2)continue;
  a.push_back({n,L,R});generate(a,size,l,r);a.pop_back();
 }
}
int main(){
 V a;
 for(int n=1;n<=6;n++)for(int l:{0,1})for(int r:{0,1})generate(a,n,l,r);
 cout<<"shapes="<<shapes<<" cuts="<<cuts<<" nonmax_forced="<<wide<<"\n";
 cout<<"orientations="<<assignments<<" pair_entries="<<totalPairings<<" flip_checks="<<flips<<"\n";
}
