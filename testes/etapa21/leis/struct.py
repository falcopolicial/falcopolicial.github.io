import sys;sys.path.insert(0,'/tmp/e21/leis')
from parse import parse
def st(k,start=None,stop=None,depth=2):
    a,o=parse(k,start,stop);grp=[];prev=None
    for key in o:
        h=tuple(a[key]['h'][:depth])
        if h!=prev:grp.append([h,key,key]);prev=h
        else:grp[-1][2]=key
    for h,x,y in grp:print(f'  {x}–{y}: '+' / '.join(z[:70] for z in h))
k=sys.argv[1];st(k,sys.argv[2] if len(sys.argv)>2 and sys.argv[2] else None,sys.argv[3] if len(sys.argv)>3 and sys.argv[3] else None,int(sys.argv[4]) if len(sys.argv)>4 else 2)
