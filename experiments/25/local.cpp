// Independent verification of the local elimination tables using play edges
// and the original two-player recursion, no five- or six-point shape tests.
#include "../23/game.hpp"
using Rows=array<int,8>;
array<bool,32768> ok;
Rows build(string name){
    Rows h{};
    for(int i=0;i<int(name.size());i+=3){
        int x=name[i]-'0',y=name[i+1]-'0';
        h[x]|=bit(y);h[y]|=bit(x);
    }
    return h;
}
void extend(Rows& h,int n,int p){
    h[n]=p;
    for(int i=0;i<n;i++)if(bit(i)&p)h[i]|=bit(n);
}
bool usable(const Rows& h,int W){
    assert(cnt(W)==6);
    int id=0,k=0;
    EACH(x,W)EACH(y,W&(x-1)){
        assert(bool(h[ix(x)]&y)==bool(h[ix(y)]&x));
        if(!(h[ix(x)]&y))id|=bit(k);
        k++;
    }
    return ok[id];
}
int main(){
    int count=0,a=0,b=0;
    for(int q=0;q<32768;q++){
        Edges E;
        int t=0;
        for(int i=0;i<6;i++)for(int j=0;j<i;j++)if(q&bit(t++))E.emplace_back(i,j);
        Graph g(6,E);
        auto v=raw(g,63,5)[0];
        bool two=stable(g,63,2)[0][2]>=2;
        ok[q]=two || v[5]>=3;
        count+=ok[q];
        a+=two;b+=!two&&v[5]>=3;
        if(!two&&v[5]>=3)assert(v[4]==2 && v[5]==3);
    }
    cout<<"six-vertex graphs 32768 admissible "<<count<<" stable "<<a<<" exchange "<<b<<'\n';
    vector<Rows> types={build("02 03 14 15"),build("02 03 12 14 15 24 25"),build("02 03 04 12 14 15 24 25 34")};
    int first=0,bad=0;
    for(int i=0;i<3;i++)for(int c=-1;c<6;c++){
        vector<int> actual,expected;
        for(int p=0;p<64;p++){
            first++;
            auto h=types[i];extend(h,6,p);bool pass=false;
            for(int j=0;j<6;j++)if(c!=j&&usable(h,127^bit(j)))pass=true;
            if(!pass){actual.push_back(p);bad++;}
        }
        if(i==2 || (i==1&&c==2)){
            if(c==2)expected.push_back(55);
            if(c==4)expected.push_back(31);
            expected.push_back(63);
        }
        assert(actual==expected);
        if(actual.size()){
            cout<<"AEB"[i]<<" c="<<c;
            for(auto p:actual)cout<<" "<<p;
            cout<<'\n';
        }
    }
    cout<<"single cases "<<first<<" failed "<<bad<<'\n';
    set<int> small{0,4,16,20,63};
    int total=0;
    for(int p=0;p<64;p++)for(int q=0;q<64;q++){
        auto h=types[2];extend(h,6,p);extend(h,7,q);
        bool pass=false;
        for(int i=0;i<6;i++)for(int j=0;j<i;j++)
            if(usable(h,255^bit(i)^bit(j)))pass=true;
        bool exception=small.count(p)&&small.count(q)&&(p!=63||q!=63);
        assert(pass==!exception);
        if(!pass){
            total++;
            assert(usable(h,(255^bit(4))^bit(p==63?6:7)));
        }
    }
    cout<<"ordered pairs 4096 failed "<<total<<'\n';
    assert(total==24);
}
