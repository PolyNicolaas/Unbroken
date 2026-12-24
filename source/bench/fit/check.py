"""One closed line that never crosses itself, checked without the engine (shapely). python3 check.py jobs.json …"""
import json,sys
from shapely.geometry import LinearRing
n=bad=0
for f in sys.argv[1:]:
    for j in json.load(open(f)):
        n+=1
        if not LinearRing(j['line']).is_simple: bad+=1;print('crosses:',f,j['label'])
print(n,'lines,',bad,'crossing')
