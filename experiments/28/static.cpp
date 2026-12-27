// C++17. All labelled trees through n=6, every target and independent
// starting subset of that target. External non-target old points
// affect only time and therefore disappear in the unlimited-time game.
#include <algorithm>
#include <cassert>
#include <iostream>
#include <vector>
using namespace std;
int pc(int m){return __builtin_popcount(unsigned(m));}
int bit(int i){return 1<<i;}
int main(){
 long long trees=0,targets=0,starts=0,positive=0;
 for(int n=1;n<=6;n++){
    int sequences=1;for(int j=0;j<n-2;j++)sequences*=n;
    for(int code=0;code<sequences;code++){
        vector<int> pr(max(n-2,0)),deg(n,1),nbr(n,0);
        vector<pair<int,int>> edges;
        int c=code;
        for(int& a:pr){a=c%n;c/=n;deg[a]++;}
        auto add=[&](int i,int j){
            nbr[i]|=bit(j);nbr[j]|=bit(i);
            edges.emplace_back(i,j);deg[i]--;deg[j]--;
        };
        for(int a:pr){int j=0;while(deg[j]!=1)j++;add(a,j);}
        if(n>=2){int i=0,j=n-1;while(deg[i]!=1)i++;while(deg[j]!=1)j--;add(i,j);}
        trees++;
        int size=1<<n;
        vector<int> independent(size),alph(size),allnb(size),im(size);
        for(int s=0;s<size;s++){
            bool ind=true,strong=true;
            for(int i=0;i<n;i++)if(s&bit(i)){
                int d=pc(nbr[i]&s);
                if(d)ind=false;
                if(d!=1)strong=false;
                allnb[s]|=nbr[i];
            }
            independent[s]=ind;im[s]=strong;alph[s]=ind?pc(s):0;
            for(int i=0;i<n;i++)if(s&bit(i))alph[s]=max(alph[s],alph[s^bit(i)]);
        }
        for(int S=0;S<size;S++){
            targets++;
            vector<int> V(size,-1),positions;
            for(int I=S;;I=(I-1)&S){
                if(independent[I]){V[I]=pc(I);positions.push_back(I);}
                if(!I)break;
            }
            // Reachability fixed point, no max matching or cover oracle.
            for(bool changed=true;changed;){
                changed=false;
                for(int I:positions){
                    int x=V[I];
                    for(int i=0;i<n;i++)if(I&bit(i))x=max(x,V[I^bit(i)]);
                    int F=S&~I;
                    for(auto [i,j]:edges)if((F&bit(i))&&(F&bit(j))){
                        int a=(I&~nbr[i])|bit(i),b=(I&~nbr[j])|bit(j);
                        x=max(x,min(V[a],V[b]));
                    }
                    if(x!=V[I]){changed=true;V[I]=x;}
                }
            }
            for(int R:positions){
                int B=S^R,lower=pc(R),upper=n;
                for(int D=B;;D=(D-1)&B){
                    if(im[D])lower=max(lower,pc(R&~allnb[D])+pc(D)/2);
                    if(independent[B^D])upper=min(upper,alph[R|D]);
                    if(!D)break;
                }
                if(lower!=upper||V[R]!=lower){
                    cerr<<"FAIL n="<<n<<" code="<<code<<" S="<<S<<" R="<<R
                        <<" lower="<<lower<<" upper="<<upper<<" value="<<V[R]<<endl;
                    return 1;
                }
                starts++;positive+=lower>pc(R);
            }
        }
    }
 }
 cout<<"trees="<<trees<<" targets="<<targets<<" starts="<<starts<<" positive="<<positive<<endl;
}
