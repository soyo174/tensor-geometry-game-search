// Verify parity, switch and horizon-shift formulae against original play.
#include "../23/game.hpp"
Column independent_end(const Graph& g,int S,int A,int H){
    vector<int> p(g.V+1),t(g.V+1);
    for(int I=0;I<=g.V;I++)p[I]=(g.N(I)&I)?-1:cnt(I&S);
    Column out{};out[0]=p[A];
    for(int h=1;h<=H;h++){
        for(int I=0;I<=g.V;I++){
            int a=p[I],b=100;
            EACH(x,I)a=max(a,p[I^x]);
            for(int e:g.edges){
                int x=lo(e),y=e^x;
                if(!(I&e))a=max(a,min(p[I|x],p[I|y]));
                if((I&e)==e)b=min(b,max(p[I^x],p[I^y]));
            }
            t[I]=min(a,b);
        }
        p.swap(t);out[h]=p[A];
    }
    return out;
}
int main(){
    cout<<"n graphs subsets odd_graphs stable_switches terminal_switches shift_inputs shift_values\n";
    for(int n=1;n<=6;n++){
        int N=1<<(n*(n-1)/2);
        long long count=0,odd=0,ex=0,final=0,sh=0,sn=0;
        #pragma omp parallel for reduction(+:count,odd,ex,final,sh,sn) schedule(dynamic,16)
        for(int code=0;code<N;code++){
            Edges es;
            int e=0;
            for(int i=0;i<n;i++)for(int j=0;j<i;j++)if(code&bit(e++))es.emplace_back(i,j);
            Graph g(n,es);
            vector<int> s(g.V+1),tau(g.V+1);
            bool parity=true,ok=true;
            for(int S=0;S<=g.V;S++){
                if(cnt(S)==4){
                    bool sq=true;EACH(x,S)if(cnt(g.N(x)&S)!=2)sq=false;
                    if(sq){EACH(y,g.V^S)if(cnt(g.N(y)&S)%2)parity=false;}
                }
                count++;
                for(int a:g.edges)if((a&S)==a){
                    int x=lo(a),y=x^a;
                    s[S]=max(s[S],1+min(s[S&~(g.N(x)|x)],s[S&~(g.N(y)|y)]));
                    tau[S]=1+min(tau[S^x],tau[S^y]);
                }
                int F=0;
                EACH(x,S)if(s[S&~(x|g.N(x))])F|=x;
                bool q=false;
                if(!(g.N(F)&F)) {
                    EACH(x,S^F)if((g.N(x)&F) && ((S^F)&~(g.N(x)|x)))q=true;
                }
                auto p=independent_end(g,S,0,4);
                auto v=raw(g,S,5)[0];
                assert((p[4]!=min(s[S],4))==q);
                assert((v[5]>v[4])==((q&&tau[S]>=3)||(s[S]>=4&&tau[S]>=5)));
                if(q){ok=false;++ex;}
                if(q&&v[5]>v[4])final++;
                if(n>5)continue;
                for(int d=1;d<=2;d++){
                    Edges E=es;
                    for(int i=n;i<n+d;i++)for(int j=0;j<n;j++)E.emplace_back(i,j);
                    Graph G(n+d,E);int A=G.V^g.V;
                    for(int r=0;r<=d;r++){
                        int T=S|((bit(r)-1)<<n);
                        auto D=independent_end(G,T,A,d+4);
                        sh++;
                        for(int h=0;h<=4;h++){
                            assert(D[h+d]==max(r,int(p[h])));
                            sn++;
                        }
                        auto b=raw(G,T,d+5)[A];
                        if(D[d+4]==D[d+3])assert(b[d+5]==b[d+4]);
                    }
                }
            }
            assert(parity==ok);odd+=!parity;
        }
        cout<<n<<' '<<N<<' '<<count<<' '<<odd<<' '<<ex<<' '<<final<<' '<<sh<<' '<<sn<<endl;
    }
}
