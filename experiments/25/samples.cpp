// Reference values on induced subgraphs of the 26-vertex graph of section 5.
// Evaluate both endpoints directly by backward induction. No parity shortcut.
#include "../23/game.hpp"
#include <random>
int main(){
    constexpr int D[]={8633980,8454128,14971857,14971825,60756495,66851339,66851335,60504590,60503566,67105279,66851075,66850947,14929919,67093391,60764686,66859523,16020369,15496081,8646268,8581104,8515568,42188396,25411180,8388607,4255728,2158576};
    constexpr int C= (1<<1)|(1<<2)|(1<<15)|(1<<4)|(1<<13)|(1<<12)|(1<<18);
    set<int> ss;
    for(int a:{C,1576832,65011808}){
        for(int b=a;;b=(b-1)&a){ss.insert(b);if(!b)break;}
    }
    mt19937 gen(25004);
    for(int n=1;n<=11;n++)for(int j=0;j<100;j++){
        int a=0;
        while(cnt(a)<n)a|=bit(gen()%26);
        ss.insert(a);
    }
    ofstream out("samples.csv");
    out<<"mask,s,tau,v4,v5,v6\n";
    int jumps=0;
    for(int m:ss){
        vector<int> id;
        EACH(x,m)id.push_back(ix(x));
        int n=int(id.size());
        Edges es;
        for(int i=0;i<n;i++)for(int j=0;j<i;j++)
            if(!(D[id[i]]&bit(id[j])))es.emplace_back(i,j);
        Graph g(n,es);
        Column v=raw(g,g.V,6)[0],p=stable(g,g.V,5)[0];
        int tau=g.n,s=0;
        for(int b=0;b<=g.V;b++)if(!(g.N(b)&b))tau=min(tau,cnt(g.V^b));
        for(int i=1;i<=5;i++)if(p[i]==i)s=i;
        out<<m<<','<<s<<','<<tau;
        for(int i=4;i<=6;i++)out<<','<<int(v[i]);
        out<<'\n';
        assert(v[4]==v[5]);
        if(v[6]>v[5])jumps++;
        if(m==C)assert(s==2&&v[5]==3&&v[6]==4);
    }
    assert(out.good());
    cout<<"induced_subsets "<<ss.size()<<" jumps_6 "<<jumps<<'\n';
}
