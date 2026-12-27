#include "game.hpp"
// The label order in each example is also the bit order in the CSV.
void small(ofstream& out,int k,string labels,string init,string es){
    auto id=[&](char c){assert(labels.find(c)!=string::npos);return int(labels.find(c));};
    Edges edges;
    for(size_t i=0;i<es.size();i+=2)edges.push_back({id(es[i]),id(es[i+1])});
    Graph g(int(labels.size()),edges);
    int A=0;
    for(char c:init)A|=bit(id(c));
    for(int S=0;S<=g.V;S++){
        auto v=raw(g,S,8),p=stable(g,S,7);
        for(int h=1;h<=8;h++){
            out<<k<<','<<labels<<','<<A<<','<<S<<','<<h<<','<<+v[A][h]<<','<<+p[A][h-1]<<'\n';
        }
        if(k==0&&(S|bit(id('z')))==g.V){
            assert(p[A][3]==2&&v[A][4]==2+int(S==g.V));
        }
        if(k==1&&(S&6)==6)assert(p[A][1]==1&&v[A][2]==1+int(S==g.V));
        if(k==2&&S==g.V)for(int h=1;h<=8;h++)assert(v[A][h]==2&&p[A][h-1]==1);
        if(k==3&&S==g.V)assert(v[A][1]==3);
    }
}
void one_slot(){
    Graph g(6,{{0,1},{1,2},{2,3},{3,4},{1,5}});  // a x g u b w
    int S=31,T=30,A=21,I=A|2;
    auto v=raw(g,S,3),w=raw(g,T,3);
    assert(v[A][3]==3&&w[A][3]==2&&v[I][3]==3&&w[I][3]==3);
    cout<<"one slot: A="<<+v[A][3]<<'/'<<+w[A][3]<<" A+x="<<+v[I][3]<<'/'<<+w[I][3]<<'\n';
}
// Recompute safe depth and vertex-cover size on the 21 centres for (58)--(59).
// Use only adjacency masks. The auxiliary edge is handled by (59).
void three_trees(){
    constexpr int n=21;
    int nb[n]={};
    for(int i=0;i<n;i++)for(int j=0;j<i;j++){
        bool comparable=false;
        if(i/7==j/7)for(int t=i%7+1;t>1;t/=2)comparable|=(t/2==j%7+1);
        if(!comparable){nb[i]|=bit(j);nb[j]|=bit(i);}
    }
    vector<int> s(bit(n)),alpha(bit(n));
    int lost=0,first=n+1,ties=0;
    for(int T=1;T<bit(n);T++){
        int u=lo(T),a=ix(u);
        alpha[T]=max(alpha[T^u],1+alpha[T&~(nb[a]|u)]);
        EACH(x,T){
            int i=ix(x),left=s[T&~(nb[i]|x)];
            if(left<s[T])continue;
            EACH(y,nb[i]&T&(x-1)){
                int right=s[T&~(nb[ix(y)]|y)];
                s[T]=max(s[T],1+min(left,right));
            }
        }
        int size=cnt(T),f=min(size-alpha[T],s[T]+1);
        int trees=0;
        for(int j=0;j<3;j++)trees+=((T>>(7*j))&127)==127;
        assert((s[T]>=3)==(trees>=2));
        if(f>=4){
            lost++;
            if(size<first){first=size;ties=0;}
            if(size==first)ties++;
        }
    }
    cout<<"centres="<<bit(n)<<" large="<<lost<<" first="<<first<<" first_count="<<ties
        <<" losses_for_fixed_auxiliary_answer="<<lost*2<<'\n';
    assert(lost==382&&first==14&&ties==3);
}
int main(){
    ofstream out("examples.csv");
    out<<"graph,labels,A,S,h,v,p\n";
    small(out,0,"abgcdz","g","abbggccdgz");
    small(out,1,"1234","","122334");
    small(out,2,"acbd","a","acbcdc");
    small(out,3,"uvxyz","uv","uxuyvxvyxz");
    out.close();assert(out);
    one_slot();three_trees();
}
