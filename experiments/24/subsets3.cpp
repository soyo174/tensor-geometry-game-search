// Raw Bellman recursion for k=3. Only private non-target leaves
// at the same t_i are grouped by symmetry. All original edges remain
// in every target variant, including edges incident to the deleted point.
// Each bit is one subset of the six new vertices on the two links.
#include <algorithm>
#include <cassert>
#include <cstdint>
#include <iostream>
#include <string>
#include <vector>
using namespace std;
using Word = uint64_t;
constexpr int N = 1 << 14;
constexpr int rem[6] = {7,8,9,11,12,13};
constexpr int start = (1<<6)|(1<<10);
struct Base {
    vector<pair<int,int>> full,empty;
    vector<int> hand;
    Word score = 0;
};
int main(int argc, char **argv) {
    int eps = argc>1 ? stoi(argv[1]) : 0;
    int first[64]{};
    assert(eps>=0&&eps<=2);
    int d[3]={5,5,5-eps}, step[3]={N,N*6,N*36};
    int size=N*36*(d[2]+1), A=size-N+start, T=16-eps;
    vector<Word> prev(size),next(size);
    vector<Base> base(N);
    vector<pair<int,int>> E;
    auto edge=[&](int i,int j){E.emplace_back(1<<i,1<<j);};
    for(int i=0;i<3;i++)edge(i,3+i);
    for(int j=0;j<2;j++){
        int u=6+4*j;
        edge(j,u+1);edge(u+1,u);edge(u,u+2);edge(u+2,j+1);edge(u,u+3);
    }
    for(int I=0;I<N;I++){
        auto& s=base[I];
        for(auto [x,y]:E){
            if((I&x)&&(I&y))s.full.emplace_back(x,y);
            if(!(I&(x|y)))s.empty.emplace_back(x,y);
        }
        for(int j=I;j;j&=j-1)s.hand.push_back(j&-j);
        for(int r=0;r<64;r++){
            int Tmask=N-1;
            for(int j=0;j<6;j++)if(r>>j&1)Tmask^=1<<rem[j];
            if(__builtin_popcount(unsigned(I&Tmask))>=5)s.score|=Word(1)<<r;
        }
    }
    cout<<"epsilon,omission_mask,incomplete,earliest,expected\n";
    for(int h=0;h<=T+2;h++){
        for(int o=0;o<size;o+=N){
            int y[3]={o/N%6,o/(6*N)%6,o/(36*N)};
            int ban=0;
            for(int j=0;j<3;j++)if(y[j])ban|=1<<(3+j);
            for(int I=0;I<N;I++){
                int state=o+I;
                auto& s=base[I];
                if(!h){
                    next[state]=(s.full.empty()&&!(I&ban)) ? s.score : Word(0);
                    continue;
                }
                // If beta lets alpha act, alpha can wait, surrender or ask.
                Word pass=prev[state], force=~Word(0);
                for(int x:s.hand)pass|=prev[state-x];
                for(auto [x,y]:s.empty)pass|=prev[state+x]&prev[state+y];
                // If beta names a conflict, alpha chooses which endpoint to lose.
                for(auto [x,y]:s.full)force&=prev[state-x]|prev[state-y];
                for(int j=0;j<3;j++){
                    int t=1<<(3+j);
                    if(y[j]>0){
                        pass|=prev[state-step[j]];
                        if(I&t)force&=prev[state-t]|prev[state-step[j]];
                    }
                    if(y[j]<d[j]&&!(I&t))pass|=prev[state+t]&prev[state+step[j]];
                }
                next[state]=pass&force;
            }
        }
        prev.swap(next);
        for(int r=0;r<64;r++)if((prev[A]>>r)&1){
            if(!first[r])first[r]=h;
        }
    }
    for(int r=0;r<64;r++){
        int d=bool(r&7)+bool(r&56);
        cout<<eps<<','<<r<<','<<d<<','<<first[r]<<','<<T+d<<'\n';
        assert(first[r]==T+d);
    }
}
