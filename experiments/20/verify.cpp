// 第二十稿。按原始规则枚举同构去重的森林。输入由 forests.py 生成。
// c++ -O3 -std=c++17 -fopenmp verify.cpp -o verify
#include <algorithm>
#include <array>
#include <cstdint>
#include <cstdlib>
#include <fstream>
#include <iostream>
#include <vector>
using namespace std;
using U=uint8_t;
using L=int64_t;
constexpr int H=5;
struct Graph {int n; vector<int> E;};
struct Stats {
    L starts=0,empty=0,internal=0,indep=0,arcs=0,fullpos=0,fullneg=0,none=0,pairs=0;
    int worst=0,worst0=0,sign=0;
    void add(const Stats& b){
        starts+=b.starts;empty+=b.empty;internal+=b.internal;indep+=b.indep;
        arcs+=b.arcs; fullpos+=b.fullpos;fullneg+=b.fullneg;none+=b.none;pairs+=b.pairs;
        worst=max(worst,b.worst);worst0=max(worst0,b.worst0);sign=max(sign,b.sign);
    }
};
using Results=array<Stats,H+1>;
void check(bool ok){if(!ok)abort();}

Results run(const Graph&g){
    const int n=g.n,N=1<<n,all=N-1,inf=n+1;
    vector<int> pc(N),adj(N),tau(N),im(N);
    vector<vector<int>> E(N);
    for(int e:g.E){int x=e&-e,y=e^x;adj[x]|=y;adj[y]|=x;}
    for(int s=1;s<N;s++){
        pc[s]=pc[s&(s-1)]+1;
        // 覆盖数与诱导匹配数独立计算，不进入极大极小表。
        for(int e:g.E)if((s&e)==e){
            E[s].push_back(e);int x=e&-e,y=e^x;
            tau[s]=1+min(tau[s^x],tau[s^y]);
            im[s]=max(im[s],1+im[s&~(e|adj[x]|adj[y])]);
        }
    }
    vector<U> v(N*N),u(N*N);
    for(int a=0;a<N;a++)for(int s=0;s<N;s++)v[a*N+s]=pc[a&s];
    Results ans{};
    for(int h=1;h<=H;h++){
        Stats& z=ans[h];
        for(int a=0;a<N;a++){
            auto row=u.data()+a*N;
            copy_n(v.data()+a*N,N,row);
            for(int i=a;i;i&=i-1){
                auto t=v.data()+(a^(i&-i))*N;
                for(int s=0;s<N;s++)row[s]=max(row[s],t[s]);
            }
            for(int e:E[all^a]){
                int x=e&-e,y=e^x;
                auto t=v.data()+(a|x)*N,r=v.data()+(a|y)*N;
                for(int s=0;s<N;s++)row[s]=max(row[s],min(t[s],r[s]));
            }
            for(int e:E[a]){
                int x=e&-e,y=e^x;
                auto t=v.data()+(a^x)*N,r=v.data()+(a^y)*N;
                for(int s=0;s<N;s++)row[s]=min(row[s],max(t[s],r[s]));
            }
            z.starts++;z.pairs+=N;
            if(!a){
                z.empty++;
                for(int s=0;s<N;s++)check(row[s]==min({h,im[s]+1,tau[s]}));
            }
            // 式 (30)。独立持有集逐项与三轮的原始极大极小表比较。
            if(h==3 && E[a].empty()){
                int near=0,multi=0;
                for(int i=a;i;i&=i-1){
                    int nx=adj[i&-i];
                    multi|=near&nx; near|=nx;
                }
                const int free=all&~(a|near);
                vector<int> blocked(N);
                for(int i=1;i<N;i++)blocked[i]=blocked[i&(i-1)]|adj[i&-i];
                for(int s=0;s<N;s++){
                    int r=a&s,b=s&~a,b1=b&~(multi|blocked[r]);
                    int gain=tau[b]>=3 && im[s&free]>=2 ? 3 :
                             tau[b]>=2 && !E[b1].empty() ? 2 : int(!E[b].empty());
                    check(row[s]==pc[r]+gain);
                }
            }
            // 首轮可点名方由单点方向唯一决定。逐边检查最先出现的反方向。
            bool q=!E[a].empty();z.internal+=q;z.indep+=!q;
            auto& options=E[q?a:all^a];
            int threshold=0;
            vector<int> first(N,-1);
            for(int e:options){
                int rho=inf;
                for(int j=e;j;j&=j-1){
                    int x=j&-j;
                    if(first[x]<0){
                        auto after=v.data()+(a^x)*N; int k=inf;
                        for(int s=1;s<N;s++)if(pc[s]<k && (q?row[s]<after[s]:row[s]>after[s]))k=pc[s];
                        first[x]=k;z.arcs++;
                        if(k!=inf)z.sign=max(z.sign,k);
                        if(q)check(k==inf||k<=2*h);
                        if(!a || h<=3)check(k==inf||k<=2*h);
                    }
                    rho=min(rho,first[x]);
                }
                threshold=max(threshold,rho);
            }
            if(threshold==inf){if(q)z.fullneg++;else z.fullpos++;}
            else {z.none++;z.worst=max(z.worst,threshold);if(!a)z.worst0=max(z.worst0,threshold);}
        }
        u.swap(v);
    }
    return ans;
}
int main(){
    ifstream f("tmp/forests.in");vector<Graph> graphs;
    int n,m;while(f>>n>>m){
        Graph g{n,{}};
        while(m--){int x,y;f>>x>>y;g.E.push_back((1<<x)|(1<<y));}
        graphs.push_back(g);
    }
    check(graphs.size()==1347);
    vector<Results> records(graphs.size());
    #pragma omp parallel for schedule(dynamic)
    for(int i=0;i<int(graphs.size());i++)records[i]=run(graphs[i]);
    array<Results,12> T{};
    for(size_t i=0;i<graphs.size();i++)for(int h=1;h<=H;h++){
        T[graphs[i].n][h].add(records[i][h]);T[0][h].add(records[i][h]);
    }
    ofstream out("forests.csv");
    out<<"n,h,graphs,starts,entries,internal,independent,successors,plus,minus,neutral,max_finite_threshold,empty_threshold,max_finite_opposite\n";
    for(int i=0;i<=11;i++)for(int h=1;h<=H;h++){
        auto& s=T[i][h];check(s.starts==s.fullpos+s.fullneg+s.none);
        out<<i<<','<<h<<','<<s.empty<<','<<s.starts<<','<<s.pairs<<','<<s.internal<<','<<s.indep
           <<','<<s.arcs<<','<<s.fullpos<<','<<s.fullneg<<','<<s.none<<','<<s.worst<<','<<s.worst0<<','<<s.sign<<'\n';
        if(!i)cout<<h<<"  starts="<<s.starts<<"  max="<<s.worst<<"  empty="<<s.worst0<<"  opposite="<<s.sign<<'\n';
    }
}
