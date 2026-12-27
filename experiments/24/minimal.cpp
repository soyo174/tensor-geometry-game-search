// Minimality under deleting a NEW target, keeping all old targets.
// Raw unrestricted values and independent-checkpoint values use different recursions.
#include "../23/game.hpp"
constexpr int H=10;
struct Stats{
    i64 graphs=0,states=0,strict=0,stableStrict=0,changes=0,leaves=0;
    int byK[7]{},byP[7]{},bV[7]{},bP[7]{};
    string example[7],exP[7],first;
    void add(const Stats& t){
        graphs+=t.graphs;states+=t.states;strict+=t.strict;stableStrict+=t.stableStrict;
        changes+=t.changes;leaves+=t.leaves;
        if(first.empty())first=t.first;
        for(int i=0;i<7;i++){
            byK[i]+=t.byK[i];byP[i]+=t.byP[i];
            if(bV[i]<t.bV[i]){bV[i]=t.bV[i];example[i]=t.example[i];}
            if(bP[i]<t.bP[i]){bP[i]=t.bP[i];exP[i]=t.exP[i];}
        }
    }
};
Stats test(const Graph& g){
    Stats out;out.graphs=1;
    vector<int> tau(g.V+1);
    vector<vector<Column>> f(g.V+1),p(g.V+1);
    for(int S=0;S<=g.V;S++){
        for(int e:g.edges)if((e&S)==e){
            tau[S]=1+min(tau[S^lo(e)],tau[S^(e^lo(e))]);
            break;
        }
        f[S]=raw(g,S,H);p[S]=stable(g,S,H);
        for(int A=0;A<=g.V;A++)if(!(g.N(A)&A)){
            int B=S&~A,R=S&A,k=tau[B];
            out.states++;
            if(!k)continue;
            auto fmt=[&](int z){
                string s="edges=";
                for(int e:g.edges)s+=to_string(ix(lo(e)))+"-"+to_string(ix(e^lo(e)))+",";
                s+=" A="+to_string(A)+" S="+to_string(S)+" z="+to_string(z);
                return s;
            };
            bool allV=true,allP=true;
            EACH(z,B){
                if(f[S][A]==f[S^z][A])allV=false;
                if(p[S][A]==p[S^z][A])allP=false;
                int t=g.N(z)&S;
                if(cnt(t)==1&&(t&R)){
                    out.leaves++;
                    if(p[S][A]!=p[S^z][A]){
                        out.changes++;
                        if(out.first.empty())out.first=fmt(z);
                    }
                }
            }
            if(allV){
                out.strict++;out.byK[k]++;
                if(out.bV[k]<cnt(B)){out.bV[k]=cnt(B);out.example[k]=fmt(0);}
            }
            if(allP){
                out.stableStrict++;out.byP[k]++;
                if(out.bP[k]<cnt(B)){out.bP[k]=cnt(B);out.exP[k]=fmt(0);}
            }
        }
    }
    return out;
}
void run(string family,int n,const vector<Edges>& graphs){
    Stats st;
    vector<Stats> results(graphs.size());
    #pragma omp parallel for schedule(dynamic,2)
    for(int i=0;i<(int)graphs.size();i++)results[i]=test(Graph(n,graphs[i]));
    for(auto& t:results)st.add(t);
    cout<<family<<" n="<<n<<" graphs="<<st.graphs<<" states="<<st.states<<" min_v="<<st.strict<<" min_p="<<st.stableStrict<<" old_adjacent="<<st.leaves<<" p_changes="<<st.changes<<endl;
    if(!st.first.empty())cout<<"changed_p "<<st.first<<endl;
    for(int k=1;k<=6;k++)if(st.byK[k]||st.byP[k]){
        cout<<" k="<<k<<" v_count="<<st.byK[k]<<" v_max="<<st.bV[k]<<(st.example[k].empty()?"":" "+st.example[k])<<'\n';
        cout<<" k="<<k<<" p_count="<<st.byP[k]<<" p_max="<<st.bP[k]<<(st.exP[k].empty()?"":" "+st.exP[k])<<'\n';
    }
}
int main(){
    for(int n=2;n<=6;n++){
        Edges complete;
        for(int i=0;i<n;i++)for(int j=0;j<i;j++)complete.push_back({i,j});
        vector<Edges> graphs(bit(int(complete.size())));
        for(int mask=0;mask<int(graphs.size());mask++)EACH(x,mask)graphs[mask].push_back(complete[ix(x)]);
        run("labelled",n,graphs);
    }
    vector<Edges> trees(1);
    for(int n=2;n<=10;n++){
        trees=grow(trees,n);
        run("tree",n,trees);
    }
}
