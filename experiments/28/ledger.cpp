// Enumerate five choices per segment and all interior seam marks.
#include <cassert>
#include <algorithm>
#include <iostream>
using namespace std;
int n,beg,fin,ty[16]; // I off, I on, II off, II left, II right
long long codes,plans,plays,skipped,exceptions,excluded;
bool ii(int i){return ty[i]>=2;}
bool left(int i){return ty[i]==1||ty[i]==3;}
bool right(int i){return ty[i]==1||ty[i]==4;}
bool on(int i){return left(i)||right(i);}
int ct(int v){return __builtin_popcount((unsigned)v);}
void test(){
 int o=0;for(int i=0;i<n;i++)o+=!on(i);
 int L=(!beg&&!fin),R=(beg&&fin),m=n-L;
 for(int marks=0;marks<(1<<(n-1));marks++){
  codes++;
  int b=0,w=0,h=0,paid=0,delay=0,ix=-1;bool ok=true;
  for(int i=0;i<n-1;i++)if(marks>>i&1){
   if(right(i)!=left(i+1)){ok=false;break;}
   paid+=right(i);
   if(!ii(i)&&!ii(i+1))continue;
   h++;
   if(!on(i)||!on(i+1))continue;
   if(right(i)){
    int j=ii(i)?i:i+1;
    assert((delay>>j&1)==0);delay|=1<<j;b++;
   }else{
    assert(ii(i)&&ii(i+1));w++;
    if((i==0||!(marks>>(i-1)&1))&&!(marks>>(i+1)&1))ix=i;
   }
  }
  if(!ok)continue;
  plans++;
  int delta=o+max({0,b-L,w-R});
  if(h>3*delta+L){
   assert(delta==0&&R&&w==1&&ix>=0&&h==1);
   exceptions++;
  }
  excluded+=(ix>=0);
  int work[16],count=0;
  for(int i=0;i<n;i++)if(on(i)&&!(delay>>i&1))work[count++]=i;
  for(int x=0;x<(1<<count);x++){
   int used=0,ask=count;
   for(int j=0;j<count;j++){
    int i=work[j],g=i+(x>>j&1);
    if(ii(i)&&g!=i+int(right(i)))continue;
    if((g>0||beg)&&(g<n||fin))used|=1<<g;
   }
   int distinct=ct(used);
   assert(distinct<=m&&distinct<=n-o-b&&distinct<=n-L+R-w);
   for(int i=0;i<n;i++)if(delay>>i&1){
    int g=i+int(right(i));
    assert(g>0&&g<n&&(marks>>(g-1)&1));
    if(used>>g&1)ask++;else skipped++;
   }
   plays++;
   assert(ask-ct((used>>1)&marks)>=n-o-paid);
   assert(n+m-ask-distinct>=delta);
  }
 }
}
void generate(int i){
 if(i==n){test();return;}
 int stop=(!i&&!beg)||(i==n-1&&!fin)?2:5;
 for(ty[i]=0;ty[i]<stop;ty[i]++)generate(i+1);
}
int main(){
 for(n=1;n<=7;n++)for(beg=0;beg<=1;beg++)for(fin=0;fin<=1;fin++){
  if(n==1&&!beg&&!fin)continue;
  generate(0);
 }
 cout<<"codes="<<codes<<" plans="<<plans<<" plays="<<plays<<" skipped="<<skipped<<"\n";
 cout<<"exception_plans="<<exceptions<<" isolated_double_II="<<excluded<<"\n";
}
