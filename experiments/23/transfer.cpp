// Check two different compressions using the complete raw game table.
#include "game.hpp"

// Left side is old targets. Each possible addition in X gets two slots.
// Other new targets get a single slot. Return all targets except unmatched old ones.
int keep(const Graph& g,int A,int S,int X,bool both=true){
    int B=S&~A,slots[LIMIT*2]{},mates[LIMIT*2]{},nslots=0;
    EACH(b,B|X)slots[nslots++]=b;
    if(both)EACH(x,X)slots[nslots++]=x;
    int seen;
    auto reach=[&](auto&& f,int y)->bool{
        int neighbours=g.N(y);
        for(int j=0;j<nslots;j++){
            if((seen&bit(j))||!(neighbours&slots[j]))continue;
            seen|=bit(j);
            if(!mates[j]||f(f,mates[j])){mates[j]=y;return true;}
        }
        return false;
    };
    int T=B;
    EACH(r,A&S){seen=0;if(reach(reach,r))T|=r;}
    assert(cnt(T&A)<=nslots);
    return T;
}
struct Count{
    i64 graphs=0,base=0,extensions=0,strict=0,two=0,matching=0,dropped=0,values=0;
    i64 changed=0,oneFailed=0,oneAltered=0;
    void add(const Count& a){
        graphs+=a.graphs;base+=a.base;extensions+=a.extensions;strict+=a.strict;
        two+=a.two;matching+=a.matching;dropped+=a.dropped;values+=a.values;
        changed+=a.changed;oneFailed+=a.oneFailed;oneAltered+=a.oneAltered;
    }
    void write(ostream& f,string name,int n,int H)const{
        f<<name<<','<<n<<','<<H<<','<<graphs<<','<<base<<','<<extensions<<','<<strict<<','<<two
         <<','<<matching<<','<<dropped<<','<<values<<','<<changed<<','<<oneAltered<<','<<oneFailed<<'\n';
    }
};
Count audit(const Graph& g,int H){
    Count c;c.graphs++;
    vector<vector<Column>> v(g.V+1),p(g.V+1);
    for(int S=0;S<=g.V;S++){v[S]=raw(g,S,H);p[S]=stable(g,S,H-1);}
    // Every (A,S,S0) with identical independent scores through H-1.
    // Look for one fixed subset of at most two omitted targets preserving every horizon.
    for(int A=0;A<=g.V;A++)if(!(A&g.N(A))){
        for(int S=0;S<=g.V;S++){
            c.base++;
            int B=S&~A;
            for(int U=B;U;U=(U-1)&B){
                int Q=S^U;
                if(p[S][A]!=p[Q][A])continue;
                c.extensions++;
                if(v[S][A]==v[Q][A])continue;
                c.strict++;
                bool ok=false;
                EACH(x,U)if(v[Q|x][A]==v[S][A]){ok=true;break;}
                if(ok)continue;
                c.two++;
                EACH(x,U){
                    EACH(y,U&(x-1))if(v[Q|x|y][A]==v[S][A]){ok=true;break;}
                    if(ok)break;
                }
                if(!ok){g.dump(A,S,U);abort();}
            }
            // X is empty, a singleton or a pair. All subsets of X are checked.
            int other=g.V^A;
            for(int X=other;;X=(X-1)&other){
                if(cnt(X)>2)continue;
                int T=keep(g,A,S,X),one=keep(g,A,S,X,false);
                int delta=cnt(S^T),dd=cnt(S^one);
                c.matching++;c.dropped+=delta>0;
                for(int subset=X;;subset=(subset-1)&X){
                    int I=A|subset;
                    c.values+=H+1;c.changed+=delta?(H+1):0;
                    if(one!=T)c.oneAltered+=H+1;
                    for(int h=0;h<=H;h++){
                        if(v[S][I][h]!=v[T][I][h]+delta){g.dump(A,S,X);cerr<<"T="<<T<<" I="<<I<<" h="<<h<<endl;abort();}
                        if(v[S][I][h]!=v[one][I][h]+dd)c.oneFailed++;
                    }
                    if(!subset)break;
                }
                if(!X)break;
            }
        }
    }
    return c;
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
    ofstream out("transfer.csv");
    out<<"family,n,H,graphs,states,same_path,needs_extension,needs_two,matched,dropped,values,changed_values,one_adjusted,one_errors\n";
    for(int n=1;n<=5;n++){
        Edges complete;
        for(int i=0;i<n;i++)for(int j=0;j<i;j++)complete.push_back({i,j});
        vector<Edges> graphs(bit(int(complete.size())));
        for(int mask=0;mask<int(graphs.size());mask++)EACH(x,mask)graphs[mask].push_back(complete[ix(x)]);
        run(out,"labelled",graphs,n,8);
    }
    vector<Edges> trees(1);
    for(int n=2;n<=9;n++){
        trees=grow(trees,n);
        if(n>=6)run(out,"tree",trees,n,10);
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
