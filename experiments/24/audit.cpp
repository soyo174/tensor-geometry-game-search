// Validate the target reduction against the original, unrestricted game.
// Vertices in local sets are bits. The graph itself is never reduced for play.
#include <algorithm>
#include <array>
#include <cassert>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <fstream>
#include <iostream>
#include <map>
#include <set>
#include <string>
#include <vector>
using namespace std;
using i64=long long;
int cnt(int u){return __builtin_popcount(unsigned(u));}
int bit(int i){return 1<<i;}
int lo(int s){return s&-s;}
int ix(int u){return __builtin_ctz(unsigned(u));}
#define EACH(x,S) for(int it_##x=(S),x;it_##x&&(x=lo(it_##x));it_##x-=x)
constexpr int LIMIT=16;
using Edges=vector<pair<int,int>>;
struct Graph{
    int n,V;
    int nb[LIMIT]{};
    vector<int> edges;
    Graph(int n,const Edges& es):n(n),V(bit(n)-1){
        for(auto [a,b]:es){
            assert(a!=b&&a<n&&b<n&&!(nb[a]&bit(b)));
            nb[a]|=bit(b);nb[b]|=bit(a);edges.push_back(bit(a)|bit(b));
        }
    }
    int N(int s) const {int r=0;EACH(x,s)r|=nb[ix(x)];return r;}
    int component(int x,int v) const {
        int t=x;
        while(int more=(N(t)&v&~t))t|=more;
        return t;
    }
    int rank(int g) const {
        int q=-cnt(g);
        for(int e:edges)q+=(g&e)==e;
        for(int v=g;v;){v^=component(lo(v),v);q++;}
        return q;
    }
    void dump(int A,int S,int C) const {
        cerr<<"A="<<A<<" S="<<S<<" C="<<C<<'\n';
        for(int e:edges)cerr<<ix(lo(e))<<'-'<<ix(e^lo(e))<<' ';
        cerr<<'\n';
    }
};

struct Result{
    int T=0,F=0,U=0,L=0,W=0,E=0,two=0,groups=0,markers=0;
    int only=0; // Diagnostic: omit all boundary markers.
};
Result shrink(const Graph& g,int A,int S,int C){
    const int R=A&S,B=S&~A,Z=B&~C,k=cnt(C),rank=g.rank(A|S);
    assert(!(C&~B)&&!(g.N(Z)&Z)&&!(g.N(A)&A));
    if(!C){Result a;a.T=a.only=R;return a;}
    assert(!(C&~g.N(B)));
    const int a=k-1+rank;
    // Start with C exposed. A target y joins U as soon as it has
    // two different neighbours in the exposed set C + (N(C+U) & Z).
    int U=0;
    for(;;){
        int visible=C|(g.N(C|U)&Z),add=0;
        EACH(y,R&~U)if(cnt(g.nb[ix(y)]&visible)>=2){add=y;break;}
        if(!add)break;
        U|=add;
    }
    int d=cnt(U),M=C|U,Y=R&~U,J=g.N(M)&Z,L=J&g.N(Y),W=J&~L,F=C&g.N(Y);
    int e=0,q=0,E=0;
    EACH(c,C)e+=cnt(g.nb[ix(c)]&U);
    EACH(z,J){
        int h=cnt(g.nb[ix(z)]&M);e+=h-1;
        if(h>=2)E|=z&W;
    }
    EACH(p,A&~S){
        int t=g.nb[ix(p)]&(C|W);
        if(cnt(t)>=2){q+=cnt(t)-1;E|=t&W;}
    }
    assert(e>=2*d&&e+q<=a+d&&d<=a&&cnt(E)<=2*a);
    int T=R|C|E,only=T,twice=0,groups=0,markers=0;
    EACH(u,M){
        int leaves=g.nb[ix(u)]&(W&~E),mark=g.nb[ix(u)]&L;
        if(leaves){
            groups++;
            int best=lo(leaves);
            EACH(z,leaves)if(cnt(g.nb[ix(z)]&A)<cnt(g.nb[ix(best)]&A))best=z;
            T|=best;only|=best;
            if(cnt(leaves)>1)twice++;
        }else if(mark){
            T|=lo(mark);markers++;
        }
    }
    assert(!(T&~S)&&cnt(T&~A)<=2*k+3*a);
    return {T,F,U,L,W,E,twice,groups,markers,only};
}

// Raw inverse induction for a fixed target. No structure of the reduced game is used.
using Column=array<signed char,13>;
vector<Column> raw(const Graph& g,int S,int H){
    assert(H>=0&&H<=12);
    vector<Column> v(g.V+1);
    for(int I=0;I<=g.V;I++)v[I][0]=cnt(I&S);
    for(int h=1;h<=H;h++){
        for(int I=0;I<=g.V;I++){
            int a=v[I][h-1],b=g.n+1;
            EACH(x,I)a=max(a,int(v[I^x][h-1]));
            for(int edge:g.edges){
                int x=lo(edge),y=x^edge,j=I&edge;
                if(j==edge)b=min(b,int(max(v[I^x][h-1],v[I^y][h-1])));
                if(!j)a=max(a,int(min(v[I|x][h-1],v[I|y][h-1])));
            }
            v[I][h]=min(a,b);
        }
    }
    return v;
}
struct Stats{
    i64 graphs=0,inputs=0,changed=0,checks=0,strictChecks=0,blocks=0,expand=0,markers=0;
    i64 extra=0,leaf=0,second=0,failed_one=0,max_drop=0;
    void add(const Stats& s){
        graphs+=s.graphs;inputs+=s.inputs;changed+=s.changed;checks+=s.checks;strictChecks+=s.strictChecks;
        blocks+=s.blocks;expand+=s.expand;markers+=s.markers;extra+=s.extra;leaf+=s.leaf;
        second+=s.second;failed_one+=s.failed_one;max_drop=max(max_drop,s.max_drop);
    }
    void print(ostream& out,const string& family,int n,int H) const {
        out<<family<<','<<n<<','<<H<<','<<graphs<<','<<inputs<<','<<changed<<','<<checks<<','<<strictChecks
           <<','<<blocks<<','<<expand<<','<<markers<<','<<extra<<','<<leaf<<','<<second<<','<<failed_one<<','<<max_drop<<'\n';
    }
};
void compare(const Graph& g,int A,int S,int C,const Result& r,int H,
             const Column& high,const Column& kept,const Column& one,Stats& s){
    s.inputs++;s.changed+=S!=r.T;s.checks+=H+1;s.strictChecks+=(S!=r.T)*(H+1);
    s.blocks+=r.F!=0;s.expand+=r.U!=0;s.markers+=r.markers!=0;s.extra+=r.E!=0;
    s.leaf+=r.groups!=0;s.second+=r.two!=0;s.max_drop=max(s.max_drop,i64(cnt(S&~r.T)));
    for(int h=0;h<=H;h++){
        if(high[h]!=kept[h]){
            g.dump(A,S,C);cerr<<"T="<<r.T<<" h="<<h<<' '<<int(high[h])<<' '<<int(kept[h])<<endl;abort();
        }
        if(high[h]!=one[h]){
            if(!s.failed_one){
                #pragma omp critical(report)
                {static bool printed=false;
                 if(!printed){g.dump(A,S,C);cerr<<"no_marker="<<r.only<<" T="<<r.T<<" h="<<h<<" scores="<<int(high[h])<<','<<int(one[h])<<endl;printed=true;}}
            }
            s.failed_one++;
        }
    }
}
Stats check(const Graph& g,int H){
    // Also test every inclusion-minimal cover, including the empty one.
    vector<vector<Column>> table(g.V+1);
    vector<vector<int>> covers(g.V+1);
    for(int b=0;b<=g.V;b++){
        table[b]=raw(g,b,H);
        for(int z=b;;z=(z-1)&b){
            int touched=g.N(z);
            if(!(touched&z)&&(touched|z)==(touched|b))covers[b].push_back(z^b);
            if(!z)break;
        }
    }
    Stats s;s.graphs=1;
    for(int A=0;A<=g.V;A++)if(!(g.N(A)&A)){
        for(int S=0;S<=g.V;S++)for(int C:covers[S&~A]){
            auto r=shrink(g,A,S,C);
            compare(g,A,S,C,r,H,table[S][A],table[r.T][A],table[r.only][A],s);
        }
    }
    return s;
}
// Isomorphism by the minimum of the rooted parenthesis encodings.
string tree_id(const Graph& g){
    string best;
    auto code=[&](auto&& f,int v,int p)->string{
        vector<string> child;
        EACH(x,g.nb[ix(v)]&~p)child.push_back(f(f,x,v));
        sort(child.begin(),child.end());
        string s="(";for(auto& t:child)s+=t;return s+")";
    };
    EACH(root,g.V){
        auto s=code(code,root,0);
        if(best.empty()||s<best)best=s;
    }
    return best;
}
vector<Edges> grow(const vector<Edges>& old,int n){
    vector<Edges> out;
    set<string> keys;
    for(auto e:old)for(int i=0;i<n-1;i++){
        e.push_back({i,n-1});
        if(keys.insert(tree_id(Graph(n,e))).second)out.push_back(e);
        e.pop_back();
    }
    return out;
}
void run(ostream& fout,string family,const vector<Edges>& graphs,int n,int H){
    Stats total;
    #pragma omp parallel
    {
        Stats part;
        #pragma omp for schedule(dynamic,8)
        for(int i=0;i<int(graphs.size());i++)part.add(check(Graph(n,graphs[i]),H));
        #pragma omp critical(stats)
        {total.add(part);}
    }
    total.print(cout,family,n,H);
    total.print(fout,family,n,H);cout.flush();fout.flush();
}
int main(){
    ofstream out("audit.csv");
    out<<"family,n,H,graphs,inputs,changed,values,changed_values,blocked,expanded,marker,exception,leaf,multiple,no_marker_mismatches,max_deleted\n";
    for(int n=1;n<=6;n++){
        Edges complete;
        for(int i=0;i<n;i++)for(int j=0;j<i;j++)complete.push_back({i,j});
        vector<Edges> graphs(bit(int(complete.size())));
        for(int mask=0;mask<int(graphs.size());mask++)EACH(x,mask)graphs[mask].push_back(complete[ix(x)]);
        run(out,"labelled",graphs,n,8);
    }
    vector<Edges> trees(1);
    for(int n=2;n<=10;n++){
        trees=grow(trees,n);
        if(n>=7)run(out,"tree",trees,n,10);
    }
    vector<Edges> planted={
        {{0,1},{0,2},{0,3},{0,4},{0,5},{0,6},{0,7},{0,8},{0,9}},
        {{0,1},{1,2},{1,3},{2,4},{3,4},{4,5},{5,6},{6,7},{6,8},{7,9},{8,9}},
        {{0,1},{0,2},{1,3},{1,4},{2,5},{2,6},{3,7},{4,7},{5,7},{6,7},{7,8},{7,9}},
        {{0,1},{1,2},{2,3},{3,4},{4,5},{5,6},{6,7},{7,8},{8,9},{0,9},{1,8},{2,7},{3,6}},
        {{0,1},{1,2},{1,3},{1,4},{0,5},{5,6},{5,7},{2,6},{3,7},{4,8},{8,9}},
        {{0,1},{1,2},{2,3},{3,4},{4,0},{0,5},{1,6},{2,7},{3,8},{4,9}}
    };
    run(out,"selected",planted,10,12);
}
