/* Audit minimum covers with strict Hall, projected bases and the original games.
   All labelled graphs up to n=5, plus fixed-seed random n=6..8 tests. */
#include <algorithm>
#include <cassert>
#include <cstdint>
#include <iostream>
#include <random>
#include <vector>
using namespace std;
int pop(int m){return __builtin_popcount(unsigned(m));}
int low(int m){return m&-m;}
int lim(int n){return 1<<n;}
#define SUB(u,set) for(int _a_##u=(set),u=_a_##u;u>=0;u=u?((u-1)&_a_##u):-1)
#define EACH(x,set) for(int _b_##x=(set),x=low(_b_##x);_b_##x;_b_##x^=x,x=low(_b_##x))
struct Totals{
 long long inputs=0,graphs=0,pairs=0,formula=0,bases=0,different=0,finiteDifferent=0,capBinds=0,normalized=0;
};
constexpr int H=9, INF=1000;
void test(int n,unsigned long long edges,int count,mt19937 &rand,Totals& a){
 int N=lim(n),full=N-1;
 vector<int>Nbr(N),Ind(N),size(N),tau(N),strict(N);
 vector<pair<int,int>> es;
 unsigned long long next=edges;
 for(int i=0;i<n;i++)for(int j=0;j<i;j++,next>>=1)if(next&1){
   int x=lim(i),y=lim(j);Nbr[x]|=y;Nbr[y]|=x;es.emplace_back(x,y);
 }
 for(int S=0;S<N;S++){
    int y=low(S);Nbr[S]=Nbr[y]|Nbr[S^y];size[S]=pop(S);Ind[S]=!(S&Nbr[S]);
    tau[S]=size[S];
    if(Ind[S])tau[S]=0;
    else EACH(x,S)tau[S]=min(tau[S],1+tau[S^x]);
 }
 a.graphs++;
 for(int st=0;st<count;st++){
   int S=count==N?st:int(rand())&full;
   a.inputs++;
   vector<vector<int>> v(H+1,vector<int>(N)),p=v,r=v;
   for(int I=0;I<N;I++)v[0][I]=pop(I&S),p[0][I]=r[0][I]=Ind[I]?v[0][I]:-INF;
   for(int h=1;h<=H;h++)for(int I=0;I<N;I++){
      int aa=v[h-1][I],bb=INF,ac=p[h-1][I],bc=INF,w=r[h-1][I];
      EACH(x,I){
        int J=I^x;aa=max(aa,v[h-1][J]);ac=max(ac,p[h-1][J]);w=max(w,r[h-1][J]);
      }
      for(auto [x,y]:es){
         int e=x|y;
         if(!(I&e)){
            aa=max(aa,min(v[h-1][I|x],v[h-1][I|y]));
            ac=max(ac,min(p[h-1][I|x],p[h-1][I|y]));
            if(Ind[I]&&(S&e)==e){
               int a0=h-1-pop(Nbr[x]&I),a1=h-1-pop(Nbr[y]&I);
               if(a0>=0&&a1>=0)w=max(w,min(r[a0][(I&~Nbr[x])|x],r[a1][(I&~Nbr[y])|y]));
            }
         }
         if((I&e)==e){
            bb=min(bb,max(v[h-1][I^x],v[h-1][I^y]));
            bc=min(bc,max(p[h-1][I^x],p[h-1][I^y]));
         }
      }
      v[h][I]=min(aa,bb);p[h][I]=min(ac,bc);r[h][I]=Ind[I]?w:-INF;
   }
   for(int D=0;D<N;D++){
      strict[D]=D==0||pop(Nbr[D]&S)>pop(D);
      EACH(x,D)strict[D]&=strict[D^x];
   }
   for(int A=0;A<N;A++)if(Ind[A]){
      a.pairs++;
      int R=A&S;
      int D=0,delta=0;
      SUB(E,R){
         int b=pop(E)-pop(Nbr[E]&S);
         if(b>delta || (b==delta&&pop(E)>pop(D)))D=E,delta=b;
      }
      int L=Nbr[D]&S;
      SUB(E,R^D)if(E)assert(pop(Nbr[E]&S&~L)>pop(E));
      SUB(I,S)if(Ind[I])assert(pop(I&(D|L))<=pop(D));
      SUB(J,S)if(Ind[J]&&Ind[S^J])assert(bool(strict[R&~J])==!(D&~J));
      int M=INF,MC=INF;
      SUB(J,S)if(Ind[S^J]&&strict[R&~J]){
         M=min(M,pop(J));if(Ind[J])MC=min(MC,pop(J));
      }
      SUB(I,R)if(strict[I]){
         bool maximal=true;EACH(x,R^I)if(strict[I|x]){maximal=false;break;}
         if(maximal){
            int F=R^I;a.bases++;
            if(M!=pop(F)+tau[S^F]){cout<<"basis failure "<<n<<" "<<edges<<" "<<S<<" "<<A<<" "<<I<<endl;exit(2);}
         }
      }
      a.different+=M!=MC;a.finiteDifferent+=M!=MC&&MC<INF;
      for(int h=1;h<=H;h++){
         int z=v[h][A],q=p[h-1][A];
         a.normalized++;
         if(q!=r[h-1][A]){cout<<"independent mismatch "<<n<<" "<<edges<<" "<<S<<" "<<A<<" "<<h<<" "<<q<<" "<<r[h-1][A]<<endl;exit(3);}
         a.formula++;
         if(z!=min(q+1,M)||z!=min(q+1,MC)){cout<<"formula failure "<<n<<" "<<edges<<" "<<S<<" "<<A<<" "<<h<<" "<<z<<" "<<q<<" "<<M<<" "<<MC<<endl;exit(4);}
         a.capBinds+=q+1>M;
      }
   }
 }
}
int main(){
 mt19937 rand(15251);
 for(int n=1;n<=8;n++){
    Totals z;
    int g=n<=5?lim(n*(n-1)/2):220;
    for(int i=0;i<g;i++)test(n,n<=5?i:rand(),n<=5?lim(n):16,rand,z);
    cout<<"n="<<n<<" graphs="<<z.graphs<<" graphTargets="<<z.inputs<<" independentStarts="<<z.pairs<<" formulas="<<z.formula<<" bases="<<z.bases<<" diffCaps="<<z.different<<" diffFiniteCaps="<<z.finiteDifferent<<" capBinds="<<z.capBinds<<" normalized="<<z.normalized<<endl;
 }
}
