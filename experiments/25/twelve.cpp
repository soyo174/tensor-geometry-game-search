// Independent full-state Bellman check of the 12-vertex local example.
// All physical edges are present for every scoring mask.
#include "../23/game.hpp"
constexpr int D[]={1020,3996,595,563,3983,3593,3589,2579,1555,511,370,242};
Graph sample(){
    Edges E;
    for(int i=0;i<12;i++){
        assert(!(D[i] & bit(i)) && D[i]<4096);
        for(int j=0;j<i;j++){
            assert(bool(D[i]&bit(j))==bool(D[j]&bit(i)));
            if(!(D[i]&bit(j)))E.push_back({i,j});
        }
    }
    return Graph(12,E);
}
int main(){
    Graph g=sample();
    vector<int> indep(4096),s(4096),alpha(4096);
    for(int I=0;I<=g.V;I++){
        indep[I]=!(g.N(I)&I);
        if(!I)continue;
        int z=ix(lo(I));
        alpha[I]=max(alpha[I^bit(z)],1+alpha[I&D[z]]);
        for(int e:g.edges)if((I&e)==e)
            s[I]=max(s[I],1+min(s[I&D[ix(lo(e))]],s[I&D[ix(e^lo(e))]]));
    }
    vector<array<int,13>> p(4096),v(4096);
    #pragma omp parallel for schedule(dynamic,32)
    for(int S=0;S<=g.V;S++){
        vector<int> a(4096),b(4096);
        for(int I=0;I<=g.V;I++)a[I]=indep[I]?cnt(I&S):-1;
        Column val=raw(g,S,12)[0];
        for(int h=1;h<=12;h++){
            for(int I=0;I<=g.V;I++){
                int wait=a[I],claim=100;
                EACH(z,I)wait=max(wait,a[I^z]);
                for(int e:g.edges){
                    int x=lo(e),y=e^x;
                    if((I&e)==e)claim=min(claim,max(a[I^x],a[I^y]));
                    if(!(I&e))wait=max(wait,min(a[I|x],a[I|y]));
                }
                b[I]=min(wait,claim);
            }
            a.swap(b);
            p[S][h]=a[0];v[S][h]=val[h];
            assert(val[h]==min(cnt(S)-alpha[S],1+p[S][h-1]));
        }
    }
    cout<<"D rows";
    for(int t:D)cout<<' '<<t;
    cout<<"\nS=4095 s="<<s[g.V]<<" tau="<<12-alpha[g.V]<<" edges="<<g.edges.size()<<"\n";
    assert(s[g.V]==3 && p[g.V][3]==3);
    int dist[4]{};
    for(int S=0;S<=g.V;S++){
        assert((p[S][5]>=3)==(s[S]>=3));
        assert((p[S][5]==3)==(S==g.V));
        assert(p[S][4]==min(4,int(s[S])));
        assert((p[S][7]>s[S])==(S==(g.V^bit(4))||S==(g.V^bit(9))));
        ++dist[s[S]];
    }
    cout<<"s=0..3";
    for(int x:dist)cout<<' '<<x;
    cout<<"\nh p_full v_full max_p_proper more_than_safe jump_v first_more\n";
    for(int h=1;h<=12;h++){
        int m=0,j=0,a=0,f=0;
        for(int S=0;S<=g.V;S++){
            if(S!=g.V)m=max(m,p[S][h]);
            if(v[S][h]>v[S][h-1])j++;
            if(p[S][h]>s[S]){a++;if(!f)f=S;}
        }
        cout<<h<<' '<<p[g.V][h]<<' '<<v[g.V][h]<<' '<<m<<' '<<a<<' '<<j<<' '<<f<<'\n';
    }
}
