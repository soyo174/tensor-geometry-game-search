// Original actions only, no jumps. Non-independent deadlines fail in mode p.
#include <algorithm>
#include <cassert>
#include <iostream>
#include <vector>
#include <string>
using namespace std;
struct Board{int n,A,S;vector<pair<int,int>> edges;};
int bit(int i){return 1<<i;}
int count(int m){return __builtin_popcount(unsigned(m));}
enum Filter{ANY,NEW_ONLY,KEEP_NEW};
struct Values{
    vector<vector<int>> v;
    Values(const Board& g,bool independent_end,Filter mode=ANY){
        int N=bit(g.n);v.assign(11,vector<int>(N));
        for(int i=0;i<N;i++){
            v[0][i]=count(i&g.S);
            if(independent_end)
                for(auto [x,y]:g.edges)if((bit(x)&i)&&(bit(y)&i)){v[0][i]=-100;break;}
        }
        for(int t=1;t<=10;t++)for(int i=0;i<N;i++){
            auto& a=v[t-1];int release=a[i],force=100;
            int may_drop=mode==KEEP_NEW?i&(~g.S|g.A):i;
            for(int j=may_drop;j;j&=j-1)release=max(release,a[i^(j&-j)]);
            for(auto [x,y]:g.edges){
                int u=bit(x),w=bit(y),e=u|w;
                if((i&e)==e){
                    int reply=-100;
                    if(u&may_drop)reply=max(reply,a[i^u]);
                    if(w&may_drop)reply=max(reply,a[i^w]);
                    force=min(force,reply);
                }
                if(i&e)continue;
                if(mode!=ANY&&(e&g.S&~g.A)!=e)continue;
                release=max(release,min(a[i|u],a[i|w]));
            }
            v[t][i]=min(release,force);
        }
    }
    void line(string key,int A)const{
        cout<<key;for(auto& row:v)cout<<" "<<row[A];cout<<'\n';
    }
};
void branch(const Board& g,const Values& p,int H){
    for(auto [x,y]:g.edges){
        int e=bit(x)|bit(y);if((e&g.S)!=e||e&g.A)continue;
        cout<<"first "<<x<<"-"<<y;
        for(int z:{x,y}){
            int neighbours=0;
            for(auto [a,b]:g.edges){
                if(a==z)neighbours|=bit(b);
                if(b==z)neighbours|=bit(a);
            }
            int newstate=(g.A&~neighbours)|bit(z);
            cout<<" "<<p.v[H-1-count(g.A&neighbours)][newstate];
        }
        cout<<'\n';
    }
}
int main(){
    Board a{9,284,227,{{0,1},{0,2},{0,3},{0,4},{1,5},{5,6},{6,7},{6,8}}};
    Values stable(a,true),keep(a,true,KEEP_NEW),fresh(a,true,NEW_ONLY);
    stable.line("nine_p",a.A);keep.line("nine_keep",a.A);fresh.line("nine_fresh",a.A);
    assert(stable.v[5][a.A]==2&&keep.v[5][a.A]==1&&fresh.v[5][a.A]==2);
    Board b{18,261184,1023,{{0,1},{0,2},{0,3},{3,4},{2,5},{2,6},{6,7},{7,8},{6,9},
        {1,10},{1,11},{3,12},{3,13},{3,14},{5,15},{5,16},{8,17}}};
    assert(b.A==bit(6)+bit(18)-bit(10)&&b.S==bit(10)-1);
    for(int include:{1,0}){
        b.S=bit(9+include)-1;
        cout<<"18 vertices include_9="<<include<<'\n';
        Values v(b,false),p(b,true),r(b,true,NEW_ONLY);
        v.line("v",b.A);p.line("p",b.A);r.line("new_only",b.A);branch(b,p,7);
        assert(p.v[7][b.A]==2+include&&r.v[7][b.A]==2);
        assert(v.v[8][b.A]==3+include);
    }
    Board c{5,1,31,{{0,2},{0,3},{1,2},{1,3},{0,4}}};
    for(int include:{1,0}){
        c.S=bit(4+include)-1;
        Values p(c,true);p.line(include?"five_full":"five_less",c.A);
        assert(p.v[5][c.A]==1+include);
    }
}
