/* Original action checks of two reductions in the universal support argument.
   Compiler: C++17. All labelled n<=5, fixed-seed graphs for n=6,7,8. */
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
constexpr int H=6;
using B=int8_t;
struct Totals{
 long long families=0,needsOne=0,needsBoth=0;
 long long ns=0,hi=0,lo=0,strictlo=0,must2=0,actual=0,fail=0,bases=0;
};
void test(int n,unsigned long long edges,mt19937 &rand,Totals& total){
 int N=lim(n),all=N-1;
 vector<int>Nbr(N),Ind(N),tau(N),safe(N),induced(N);
 vector<pair<int,int>> es;
 unsigned long long next=edges;
 for(int i=0;i<n;i++)for(int j=0;j<i;j++,next>>=1)if(next&1){
   int x=lim(i),y=lim(j);Nbr[x]|=y;Nbr[y]|=x;es.emplace_back(x,y);
 }
 for(int S=0;S<N;S++){
    int y=low(S);Nbr[S]=Nbr[y]|Nbr[S^y];Ind[S]=!(S&Nbr[S]);
    tau[S]=pop(S);
    if(Ind[S])tau[S]=0;
    else EACH(x,S)tau[S]=min(tau[S],1+tau[S^x]);
    for(auto [x,y]:es)if((S&x)&&(S&y)){
      safe[S]=max(safe[S],1+min(safe[S&~(x|Nbr[x])],safe[S&~(y|Nbr[y])]));
      induced[S]=max(induced[S],1+induced[S&~(x|y|Nbr[x|y])]);
    }
    if(safe[S]==tau[S]){
       total.bases++;assert(induced[S]==safe[S]);
    }
 }
 vector<vector<B>> val(H+1,vector<B>(N*N)),p=val;
 for(int T=0;T<N;T++){
    int off=T*N;
    for(int I=0;I<N;I++)val[0][off+I]=pop(I&T),p[0][off+I]=Ind[I]?val[0][off+I]:-100;
    for(int h=1;h<=H;h++){
       auto v=&val[h-1][off],s=&p[h-1][off];
       for(int I=0;I<N;I++){
          B aa=v[I],bb=100,ac=s[I],bc=100;
          EACH(x,I){
             int J=I^x;aa=max(aa,v[J]);ac=max(ac,s[J]);
          }
          for(auto [x,y]:es){
             int e=x|y;
             if(!(I&e)){
                aa=max(aa,min(v[I|x],v[I|y]));
                ac=max(ac,min(s[I|x],s[I|y]));
             }
             if((I&e)==e){
                bb=min(bb,max(v[I^x],v[I^y]));
                bc=min(bc,max(s[I^x],s[I^y]));
             }
          }
          val[h][off+I]=min(aa,bb);p[h][off+I]=min(ac,bc);
       }
    }
 }
 for(int A=0;A<N;A++)if(Ind[A]){
    int active=(all^A)&Nbr[all^A];
    for(int S=0;S<N;S++){
       if(n>=7&&rand()%5)continue;
       total.ns++;
       int R=S&A,U=S^R;
       SUB(B0,U){
          int S0=R|B0,others=U^B0,eligible=0;
          for(int h=1;h<=H;h++){
             int goal=val[h][S*N+A];
             if(p[h-1][S0*N+A]<goal-1)continue;
             total.hi++;eligible|=lim(h);
             if(val[h][S0*N+A]==goal)continue;
             int need=3;
             EACH(x,others){
                if(val[h][(S0|x)*N+A]==goal){need=1;break;}
                EACH(y,others&(x-1))if(val[h][(S0|x|y)*N+A]==goal)need=2;
             }
             if(need==2)total.must2++;
             if(need>2){cerr<<"HIGH failure n="<<n<<" G="<<edges<<" A="<<A<<" S="<<S<<" S0="<<S0<<" h="<<h<<endl;exit(5);}
          }
          // The subset is chosen before the horizon, including when
          // independent scores of the full and reduced targets differ.
          if(eligible){
             total.families++;
             auto fits=[&](int P){
                 EACH(b,eligible){
                    int h=__builtin_ctz(unsigned(b));
                    if(val[h][(S0|P)*N+A]!=val[h][S*N+A])return false;
                 }
                 return true;
             };
             if(fits(0))continue;
             total.needsOne++;
             bool ok=false;
             EACH(x,others)if(fits(x)){ok=true;break;}
             if(ok)continue;
             total.needsBoth++;
             EACH(x,others){
                 EACH(y,others&(x-1))if(fits(x|y)){ok=true;break;}
                 if(ok)break;
             }
             if(!ok){cerr<<"No common extension "<<n<<" "<<edges<<" "<<A<<" "<<S<<" "<<S0<<endl;exit(8);}
          }
       }
       EACH(x,active){
          int maxold=0;
          int caps=U|x;
          vector<int> keep;
          SUB(J,R){
             int m=pop(J);if(m<maxold)continue;
             bool ok=true;
             SUB(D,J)if(pop(Nbr[D]&caps)+bool(Nbr[D]&x)<pop(D)){ok=false;break;}
             if(!ok)continue;
             if(m>maxold)maxold=m,keep.clear();
             keep.push_back(J);
          }
          int after=A|x;
          for(int J:keep){
             int T=U|J,delta=pop(R^J);
             for(int h=0;h<=H;h++){
                total.lo++;
                if(delta)total.strictlo++;
                if(val[h][S*N+after]!=delta+val[h][T*N+after]){
                    cerr<<"LOW failure n="<<n<<" G="<<edges<<" A="<<A<<" S="<<S<<" x="<<x<<" T="<<T<<" h="<<h<<endl;exit(6);
                }
             }
          }
       }
    }
    EACH(x,active){
       for(int h=1;h<=H;h++){
          int smallest=100;
          for(int S=0;S<N;S++)if(val[h][S*N+A]>val[h-1][S*N+(A|x)])smallest=min(smallest,pop(S));
          if(smallest<100){
             total.actual++;
             if(smallest>(h<=2?2*h:(1<<h)-2)){total.fail++;cerr<<"Witness too large"<<endl;exit(7);}
          }
       }
    }
 }
}
int main(){
 mt19937 rand(99623);
 for(int n=1;n<=8;n++){
    Totals z;
    int g=n<=5?lim(n*(n-1)/2):(n==6?180:(n==7?80:20));
    for(int i=0;i<g;i++)test(n,n<=5?i:rand(),rand,z);
    cout<<"n="<<n<<" graphs="<<g<<" starts="<<z.ns<<" hi="<<z.hi<<" must2="<<z.must2<<" lo="<<z.lo<<" strictlo="<<z.strictlo<<" damaged="<<z.actual<<" sep="<<z.bases<<" failures="<<z.fail<<" families="<<z.families<<" nonempty="<<z.needsOne<<" pairs="<<z.needsBoth<<endl;
 }
}
