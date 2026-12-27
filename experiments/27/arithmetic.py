"""Paper 27. Numerical checks of (24), (41), (52), (53), (59), (69)."""
from itertools import product

def segment(n,l=0,r=0):
    if n<2:
        return 0,False
    f=(n-l-r+1)//3
    paid=(n+1)//3>f
    assert paid==bool(n==3*f+2 and (l+r) or n==3*f+3 and l+r==2)
    return f,paid

def cuts():
    counts=[0,0]
    for n in range(2,200):
        for l,r in product(range(2),repeat=2):
            f,paid=segment(n,l,r)
            for i in range(n):
                a,p=segment(i,l,0)
                b,q=segment(n-1-i,0,r)
                assert a+b in (f,f-1)
                if paid and a+b==f-1:
                    assert p and q and n==3*f+2 and (i+1)%3==0 and l and r
                    counts[1]+=1
                counts[0]+=1
    print('path cuts, paid with F loss',*counts)

def low():
    ans=[]
    for beta,E,m,w in product(range(3),range(16),range(32),range(16)):
        if beta==0 and not m or beta==2 and not E:continue
        d=2*m+3*max(E-1,0)+beta+w
        if d<3 or 5*m+E<3*d-3:continue
        if E and beta!=2 and w==0 and m>(beta==0):continue
        ans.append((beta,d,m,E))
    assert sorted(ans)==[(0,3,1,1),(0,4,2,0),(0,6,3,0)]
    print('low, beta d m E',sorted(ans))

def high():
    for h in (0,1):
        for delta,loss in [(0,0),(1,0),(0,1)]:
            r=[]
            # (59) implies the upper limit on M.
            for M in range(1,1+(3+2*h+3*delta+3*loss)//2):
                d=2*M+1-h-delta
                u=M+loss
                z=min(u,3-h-loss)
                N=4*u+z+3-3*d
                if d>=3 and N>=0:
                    r.append((M,d+N+u+z+2+delta))
            assert all(H<=16 for M,H in r)
            print('high',h,delta,loss,'(M, max H)',r)

def even():
    out=[]
    for t in range(17,22,2):
        for a in range(t//2+1):
            for b in range(t//4+1):
                c=t-2*a-4*b
                if c>0 and t+2*c+2*a<=21:
                    assert c%2 and t+2*c+2*a==3*t-2*a-8*b
                    out.append((t,c,a,b))
    assert out==[(17,1,0,4)]
    print('final even case, t c a b',out)

if __name__=='__main__':
    cuts()
    low()
    high()
    even()
