// Independent reverse search on every reachable normalized state, for all times.
// Solo three-centre graph. No use of the 40 rows, cover formula or attack tree.
#include <algorithm>
#include <cassert>
#include <cstdint>
#include <fstream>
#include <functional>
#include <iostream>
#include <queue>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;
using U=uint64_t;
int bit(int i){return 1<<i;}
int cnt(int m){return __builtin_popcount(unsigned(m));}
const int INF=1000000000;
const int start=(1<<6)|(1<<10);
const int price[]={14,1,13,15,13,16,0,0,0,0,0,5,5,2};
const string name[]={"c1","c2","c3","t1","t2","t3","u1","L1","R1","w1","u2","L2","R2","w2"};
struct Pred{int parent,action,price;};
struct Game{
 int adj[14]={},num=0;
 vector<pair<int,int>> edges,states;
 unordered_map<U,int> enc;
 vector<vector<Pred>> back;
 vector<int> spare;
 int id(int I,int D){
    U u=U(I)|(U(D)<<14);
    auto [it,b]=enc.emplace(u,states.size());
    if(b){states.push_back({I,D});back.emplace_back();spare.push_back(0);}
    return it->second;
 }
 Game(int rem){
    auto link=[&](int i,int j){
        if(i==rem||j==rem)return;
        adj[i]|=bit(j);adj[j]|=bit(i);edges.emplace_back(i,j);
    };
    for(int i=0;i<3;++i)link(i,i+3);
    for(int j=0;j<2;j++){
        int h=6+4*j;
        link(h,h+1);link(h,h+2);link(h,h+3);link(j,h+1);link(j+1,h+2);
    }
    id(start,0);
    for(int p=0;p<int(states.size());++p){
        auto [I,D]=states[p];
        for(auto [a,b]:edges)if(!(I&(bit(a)|bit(b)))){
            spare[p]=1;
            for(int x:{a,b}){
                int t=1+cnt(I&adj[x])+((D&bit(x))?0:price[x]);
                int j=id((I&~adj[x])|bit(x),D|(price[x]?bit(x):0));
                back[j].push_back({p,num,t});
            }
            num++;
        }
    }
 }
 int time(int goal,int terminal){
    if(goal<=2)return 0;
    vector<int> dist(states.size(),INF),left(num,2),cost(num);
    priority_queue<pair<int,int>,vector<pair<int,int>>,greater<pair<int,int>>> pq;
    for(int j=0;j<int(states.size());++j)if(cnt(states[j].first)+terminal*spare[j]>=goal)pq.push({0,j});
    while(!pq.empty()){
        auto [d,i]=pq.top();pq.pop();
        if(dist[i]!=INF)continue;
        if(i==0)return d+terminal;
        dist[i]=d;
        for(auto [p,a,t]:back[i]){
            cost[a]=max(cost[a],d+t);
            if(!--left[a]&&dist[p]==INF)pq.push({cost[a],p});
        }
    }
    return INF;
 }
};
int main(){
 ofstream file("times.csv");
 file<<"omit,states,actions,p3,p4,p5,p6,v3,v4,v5,v6\n";
 for(int rem=-1;rem<14;rem++)if(rem!=6&&rem!=10){
    Game g(rem);
    string label=rem<0?"full":name[rem];
    file<<label<<','<<g.states.size()<<','<<g.num;
    cout<<label<<' '<<g.states.size()<<' '<<g.num;
    for(int t=0;t<2;t++)for(int q=3;q<=6;q++){
        int ans=g.time(q,t);
        if(!t&&q==4)assert((ans<=28)==(rem==-1));
        if(t&&q==5)assert((ans<=29)==(rem==-1));
        if(q==6)assert(ans==INF);
        cout<<' '<<(ans==INF?-1:ans);
        file<<','<<(ans==INF?-1:ans);
    }
    file<<'\n';cout<<endl;
 }
 assert(file.good());
}
