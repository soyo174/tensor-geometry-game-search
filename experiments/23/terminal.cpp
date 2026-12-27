#include "game.hpp"

struct Limits {
    int any,independent,one,plain;
};
Limits limits(const Graph& g,int A,int S){
    const int R=A&S;
    Limits cap{99,99,99,99};
    for(int j=S;;j=(j-1)&S){
        const int out=S^j;
        if(!(g.N(out)&out)){
            const bool independent=!(g.N(j)&j);
            int size=cnt(j);bool ok=true,unit=true;
            cap.plain=min(cap.plain,size);
            for(int d=R&out;d;d=(d-1)&R&out){
                if(cnt(g.N(d)&S)<=cnt(d)){
                    ok=false;
                    if(!(d&(d-1))){unit=false;break;}
                }
            }
            if(independent&&unit)cap.one=min(cap.one,size);
            if(ok){
                cap.any=min(cap.any,size);
                if(independent)cap.independent=min(cap.independent,size);
            }
        }
        if(!j)break;
    }
    return cap;
}
// A different computation of the independent-cover cap via two-colouring
// and a maximum matching after each possible single right-side deletion.
int colour(const Graph& g,int A,int S){
    auto feasible=[&](int x,int y){
        int D=A&y;
        if(!D)return true;
        if(cnt(x)<=cnt(D))return false;
        EACH(forbidden,x){
            int mates[LIMIT]{},seen;
            auto reach=[&](auto&& f,int z)->bool{
                EACH(u,g.nb[ix(z)]&x&~forbidden){
                    if(seen&u)continue;
                    seen|=u;
                    if(!mates[ix(u)]||f(f,mates[ix(u)])){mates[ix(u)]=z;return true;}
                }
                return false;
            };
            EACH(z,D){seen=0;if(!reach(reach,z))return false;}
        }
        return true;
    };
    int value=0;
    for(int rest=S;rest;){
        int part=g.component(lo(rest),rest);rest^=part;
        int p=lo(part),q=0;
        while((p|q)!=part){
            q|=g.N(p)&part;p|=g.N(q)&part;
            if(p&q)return 99;
        }
        if((g.N(p)&p)||(g.N(q)&q))return 99;
        int cost=99;
        if(feasible(p,q))cost=min(cost,cnt(p));
        if(feasible(q,p))cost=min(cost,cnt(q));
        if(cost==99)return 99;
        value+=cost;
    }
    return value;
}
struct Count{
    i64 graphs=0,states=0,values=0,unbounded=0,held=0,noSlack=0;
    i64 degreeWrong=0,plainWrong=0,capDiff=0;
    void add(const Count& a){
        graphs+=a.graphs;states+=a.states;values+=a.values;unbounded+=a.unbounded;
        held+=a.held;noSlack+=a.noSlack;degreeWrong+=a.degreeWrong;
        plainWrong+=a.plainWrong;capDiff+=a.capDiff;
    }
    void write(ostream& f,string name,int n,int H) const {
        f<<name<<','<<n<<','<<H<<','<<graphs<<','<<states<<','<<values
         <<','<<unbounded<<','<<held<<','<<noSlack<<','<<degreeWrong<<','<<plainWrong<<','<<capDiff<<'\n';
    }
};
// Linear forest cap using forced low-degree old vertices and leaf matching.
int forest_cap(const Graph& g,int A,int S){
    int U=S,t=0;
    EACH(x,A&S)if(cnt(g.N(x)&S)<2){U^=x;t++;}
    while(U){
        int v=0;
        EACH(x,U)if(cnt(g.N(x)&U)<=1){v=x;break;}
        assert(v);
        int next=g.N(v)&U;
        t+=next!=0;U^=v|next;
    }
    return t;
}
Count audit(const Graph& g,int H){
    Count s;s.graphs=1;
    vector<int> indep;
    for(int A=0;A<=g.V;A++)if(!(g.N(A)&A))indep.push_back(A);
    for(int S=0;S<=g.V;S++){
        auto table=raw(g,S,H),p=stable(g,S,H-1);
        bool forest=g.rank(S)==0;
        for(int A:indep){
            s.states++;auto cap=limits(g,A,S);
            assert(cap.independent==colour(g,A,S));
            if(forest){assert(cap.independent==cap.one);assert(cap.any==forest_cap(g,A,S));}
            s.unbounded+=cap.independent==99;
            s.capDiff+=cap.any!=cap.independent;
            for(int h=1;h<=H;h++){
                int old=table[A][h],base=p[A][h-1],upper=base+1;
                if(old!=min(upper,cap.any)||old!=min(upper,cap.independent)){
                    g.dump(A,S,0);
                    cerr<<"h="<<h<<" p="<<base<<" raw="<<old<<" caps="<<cap.any<<','<<cap.independent<<'\n';abort();
                }
                s.values++;s.held+=old==base;s.noSlack+=old==base&&base>cnt(A&S);
                s.plainWrong+=min(upper,cap.plain)!=old;
                if(min(upper,cap.one)!=old){
                    #pragma omp critical(ex)
                    {static bool reported=false;
                     if(!reported){g.dump(A,S,0);cerr<<"degree-only cap="<<cap.one<<" h="<<h<<" old="<<old<<endl;reported=true;}}
                    s.degreeWrong++;
                }
            }
        }
    }
    return s;
}
void run(ostream& fout,string family,const vector<Edges>& graphs,int n,int H){
    Count total;
    #pragma omp parallel
    {
        Count part;
        #pragma omp for schedule(dynamic,8)
        for(int i=0;i<int(graphs.size());i++)part.add(audit(Graph(n,graphs[i]),H));
        #pragma omp critical(stats)
        {total.add(part);}
    }
    total.write(cout,family,n,H);
    total.write(fout,family,n,H);cout.flush();fout.flush();
}
int main(){
    ofstream out("terminal.csv");
    out<<"family,n,H,graphs,states,values,no_independent_cap,held,held_beyond_r,degree_errors,plain_errors,different_caps\n";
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
