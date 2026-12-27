// Raw Bellman recursion for k=3. Only private non-target leaves
// at the same t_i are grouped by symmetry. All original edges remain
// in every target variant, including edges incident to the deleted point.
// g++ -std=c++17 -O2 -D_GLIBCXX_ASSERTIONS sharp3.cpp -o sharp3.exe
#include <algorithm>
#include <cassert>
#include <cstdint>
#include <iostream>
#include <string>
#include <vector>
using namespace std;
using Word = uint64_t;
constexpr int N = 1 << 14;
constexpr int rem[13] = {-1,0,1,2,3,4,5,7,8,9,11,12,13};
constexpr int start = (1<<6)|(1<<10);
struct Base {
    vector<pair<int,int>> full,empty;
    vector<int> hand;
    Word score = 0;
};
int main(int argc, char **argv) {
    int eps = argc>1 ? stoi(argv[1]) : 0;
    bool p = argc<=2 || string(argv[2])=="p";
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
        for(int r=0;r<13;r++){
            int score=__builtin_popcount((unsigned)I) - (r&&bool(I&(1<<rem[r])));
            for(int t=3;t<=6;t++)if(score>=t)s.score|=Word(1)<<(4*r+t-3);
        }
    }
    cout<<"mode="<<(p?"p":"v")<<" eps="<<eps<<" T="<<T<<" states="<<size<<"\n";
    cout<<"h full -c1 -c2 -c3 -t1 -t2 -t3 -L1 -R1 -w1 -L2 -R2 -w2\n";
    auto entry=[](Word w,int r){return __builtin_popcount(unsigned((w>>(4*r))&15))+2;};
    for(int h=0;h<=T+1;h++){
        for(int o=0;o<size;o+=N){
            int y[3]={o/N%6,o/(6*N)%6,o/(36*N)};
            int ban=0;
            for(int j=0;j<3;j++)if(y[j])ban|=1<<(3+j);
            for(int I=0;I<N;I++){
                int state=o+I;
                auto& s=base[I];
                if(!h){
                    next[state]=(!p||(s.full.empty()&&!(I&ban))) ? s.score : Word(0);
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
        cout<<h;
        for(int r=0;r<13;r++){
            int x=entry(prev[A],r);
            if(x==2)cout<<" <=2";
            else if(x==6)cout<<" >=6";
            else cout<<" "<<x;
            if(p&&h==T)assert(x==(r==0 ? 5:4));
            if(p&&h==T-1&&r==0)assert(x==4);
        }
        cout<<endl;
    }
}
