// Directly examine all 2^26 subsets of the full-score example in the play graph.
// No use of the D5 / D6 classification or of search pruning.
#include <iostream>
#include <algorithm>
#include <vector>
#include <array>
#include <cassert>
using namespace std;
constexpr int N=26,ALL=(1<<N)-1;
int h[N]={8633980,8454128,14971857,14971825,60756495,66851339,66851335,60504590,60503566,67105279,66851075,66850947,14929919,67093391,60764686,66859523,16020369,15496081,8646268,8581104,8515568,42188396,25411180,8388607,4255728,2158576};
int g[N];
vector<unsigned char> rank_safe(ALL+1),alpha(ALL+1);
#define EACH(i,S) for(int B##i=(S), i;B##i && (i=__builtin_ctz(B##i),true); B##i&=B##i-1)
inline bool switch_ok(int S){
 int first=0;
 EACH(i,S){
   int U=S^(1<<i);
   bool ok=rank_safe[U&~g[i]]>0;
   if(!ok){
     int second=U&~g[i];
     EACH(j,U&g[i])if(rank_safe[(S^(1<<j))&~g[j]])second|=1<<j;
     EACH(j,second)if(g[j]&second){ok=true;break;}
   }
   if(ok){if(g[i]&first)return true;first|=1<<i;}
 }
 return false;
}
int main(){
 for(int i=0;i<N;i++){
   g[i]=(ALL&~h[i])&~(1<<i);
   assert(!(h[i]&(1<<i))&&!(h[i]&~ALL));
   for(int j=0;j<N;j++)assert(((h[i]>>j)&1)==((h[j]>>i)&1));
 }
 long long num[N+1]={};
 int old[N];fill(old,old+N,ALL);
 int fails=0,exchanges=0,blocked=0;
 long long dist[5][5]{};
 for(int S=15;S<=ALL;){
   bool square=true;
   EACH(i,S)if(__builtin_popcount(S&g[i])!=2)square=false;
   if(square){
      cout<<"square "<<S<<"\n";
      EACH(j,ALL^S)assert(__builtin_popcount(S&g[j])%2==0);
   }
   int b=S&-S,t=S+b;S=t|(((S^t)>>2)/b);
 }
 for(int S=1;S<=ALL;S++){
   int i=__builtin_ctz(S);
   int U=S^(1<<i);
   alpha[S]=max<int>(alpha[U],1+alpha[U&~g[i]]);
   // Stable acquisitions: first endpoint i permits t more, so counts
   // for every k<=t. Store earlier endpoints in the corresponding layers.
   int seen[N+1]={},s=0;
   EACH(j,S){
     int t=rank_safe[S&h[j]];
     for(int k=t;k>=s;k--){
       if(g[j]&seen[k]){s=k+1;break;}
       seen[k]|=1<<j;
     }
   }
   rank_safe[S]=s;
   int cnt=__builtin_popcount(S),tau=cnt-alpha[S];
   ++num[s];
   if(s>4){cerr<<"unexpected s>4";return 1;}
   if(s>=4&&S!=ALL){cerr<<"proper support "<<S<<"\n";return 1;}
   if(s==1&&switch_ok(S)){
      ++exchanges;
      if(exchanges<=3)cerr<<"exchange "<<S<<"\n";
   }
   if(s>=4&&tau>=5)++fails;
   ++dist[min(s+1,min(tau,4))][min(s,4)];
   if(s>=3&&tau>=4&&cnt<=9)EACH(z,ALL^S)if(__builtin_popcount(old[z])>cnt)old[z]=S;
 }
 cout<<"subsets "<<ALL+1<<" rank histogram "<<num[0]+1;
 for(int k=1;k<=4;k++)cout<<" "<<num[k];
 cout<<"\nrank "<<(int)rank_safe[ALL]<<" tau "<<N-alpha[ALL]<<" full "<<fails<<" switches "<<exchanges<<"\n";
 cout<<"other-edge loss sizes";
 for(int z=0;z<N;z++){
    cout<<" "<<__builtin_popcount(old[z])+2;
    assert(!(old[z]&(1<<z))&&__builtin_popcount(old[z])+2<=N);
 }
 cout<<"\nwitness masks";for(int z=0;z<N;z++)cout<<" "<<old[z];cout<<"\n";
 cout<<"v4-by-s (nonempty)\n";
 for(auto& row:dist){for(auto x:row)cout<<' '<<x;cout<<'\n';}
 return !(rank_safe[ALL]==4&&fails==1&&exchanges==0);
}
