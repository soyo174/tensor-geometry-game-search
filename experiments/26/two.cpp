// g++ -std=c++17 -O2 two.cpp -o two.exe
// Unlabelled forest generator: add an isolated vertex or a single leaf,
// deduplicate with the canonical rooted component encodings.
// Raw game tables for all target sets and all holdings, no timing reduction.
#include <algorithm>
#include <cassert>
#include <cstdint>
#include <iostream>
#include <map>
#include <string>
#include <vector>
using namespace std;
using E = vector<pair<int,int>>;
int pop(int i){return __builtin_popcount(unsigned(i));}
int low(int i){return i&-i;}
string code(int n,const E&edges){
    vector<vector<int>> N(n);
    for(auto [i,j]:edges){N[i].push_back(j);N[j].push_back(i);}
    int left=(1<<n)-1;vector<string> parts;
    auto rooted=[&](auto&& self,int x,int previous,int& mask)->string{
        mask|=1<<x;
        vector<string> children;
        for(int z:N[x])if(z!=previous)children.push_back(self(self,z,x,mask));
        sort(children.begin(),children.end());
        string u="(";for(auto&child:children)u+=child;
        return u+")";
    };
    while(left){
        int m=0;string best=rooted(rooted,__builtin_ctz(left),-1,m);left^=m;
        for(int a=m;a;a&=a-1){int m2=0;best=min(best,rooted(rooted,__builtin_ctz(a),-1,m2));assert(m2==m);}
        parts.push_back(best);
    }
    sort(parts.begin(),parts.end());string s;for(auto&u:parts)s+=u;
    return s;
}
void check(int n,const E&edges,long long count[6]){
    int L=1<<n,H=n+1,inf=1000;
    vector<int>N(L),match(L),ind(L);
    vector<pair<int,int>> ee;
    for(auto [i,j]:edges){
        int x=1<<i,y=1<<j;N[x]|=y;N[y]|=x;ee.emplace_back(x,y);
    }
    for(int I=0;I<L;I++){
        int x=low(I);N[I]=N[x]|N[I^x];ind[I]=!(N[I]&I);
        for(auto [a,b]:ee)if((I&a)&&(I&b))
            match[I]=max(match[I],1+match[I^a^b]);
    }
    if(match[L-1]<2)return;
    vector<int8_t> value(L*L*(H+1));
    auto v=[&](int T,int h,int I)->int8_t&{return value[(T*(H+1)+h)*L+I];};
    for(int T=0;T<L;T++){
        for(int I=0;I<L;I++)v(T,0,I)=pop(I&T);
        for(int h=1;h<=H;h++){
            auto old=&v(T,h-1,0);
            for(int I=0;I<L;I++){
                int8_t pass=old[I],force=100;
                for(int m=I;m;m^=low(m))pass=max(pass,old[I^low(m)]);
                for(auto [a,b]:ee){
                    if((I&a)&&(I&b))force=min(force,max(old[I^a],old[I^b]));
                    if(!(I&(a|b)))pass=max(pass,min(old[I|a],old[I|b]));
                }
                v(T,h,I)=min(pass,force);
            }
        }
    }
    for(int A=0;A<L;A++)if(ind[A])for(int S=0;S<L;S++){
        int R=A&S,B=S^R;
        if(match[B]!=2)continue;
        int T0=inf,T1=inf;
        vector<pair<int,int>> arms;
        for(auto [x,z]:ee)if((B&x)&&(B&z)){
            if(!(N[x|z]&R))T0=min(T0,1+max(pop(N[x]&A),pop(N[z]&A)));
            if(N[x]&R)swap(x,z);
            if(!(N[x]&R)&&pop(N[z]&R)==1)arms.emplace_back(x,z);
        }
        for(auto [x,z]:arms)for(auto [y,w]:arms){
            int u=N[z]&R;
            if(((x|z)&(y|w))||(N[w]&R)!=u)continue;
            int J=(R^u)|z|w;
            if(ind[S^J])continue;
            T1=min(T1,max(1+pop(N[x]&A),3+pop(N[z]&A&~R)+max(pop(N[y]&A&~R),pop(N[w]&A&~R))));
        }
        int T=min(T0,T1);
        int predicted=T==inf?2:(T0==T?4:5);
        for(int h=0;h<=H;h++)assert(v(S,h,A)==pop(R)+(h>0)+(h>T));
        int least=inf;
        for(int part=B;;part=(part-1)&B){
            if(pop(part)<least){
                bool ok=true;
                for(int h=0;ok&&h<=H;h++)ok=(v(R|part,h,A)==v(S,h,A));
                if(ok)least=pop(part);
            }
            if(!part)break;
        }
        assert(least==predicted);
        ++count[least];
    }
}
int main(){
    map<string,E> prev;prev[""]={};long long sum=0;
    for(int n=1;n<=8;n++){
        map<string,E> forests;
        for(auto&[key,tree]:prev)for(int i=-1;i<n-1;i++){
            E edges=tree;if(i>=0)edges.emplace_back(i,n-1);
            forests.emplace(code(n,edges),edges);
        }
        long long count[6]={};
        for(auto&[key,tree]:forests)check(n,tree,count);
        cout<<"n="<<n<<" forests="<<forests.size()<<" min2="<<count[2]<<" min4="<<count[4]<<" min5="<<count[5]<<endl;
        sum+=count[2]+count[4]+count[5];prev.swap(forests);
    }
    cout<<"total cases="<<sum<<endl;
}
