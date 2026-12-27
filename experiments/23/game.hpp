#pragma once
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
// Only independent checkpoints; one-point surrenders and costly acquisitions are allowed.
vector<Column> stable(const Graph& g,int S,int H){
    assert(H>=0&&H<=12);
    vector<Column> v(g.V+1);
    for(int I=0;I<=g.V;I++)if(!(g.N(I)&I)){
        v[I].fill(static_cast<signed char>(cnt(I&S)));
    }
    for(int h=1;h<=H;h++)for(int I=0;I<=g.V;I++)if(!(g.N(I)&I)){
        int best=v[I][h-1];
        EACH(x,I)best=max(best,int(v[I^x][h-1]));
        for(int e:g.edges)if((e&(S&~I))==e){
            int val=100;
            EACH(x,e){
                int out=g.N(x)&I,c=1+cnt(out);
                if(c>h){val=-1;break;}
                val=min(val,int(v[(I^out)|x][h-c]));
            }
            best=max(best,val);
        }
        v[I][h]=best;
    }
    return v;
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
