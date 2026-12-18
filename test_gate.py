import json,unittest
from jsonschema.exceptions import ValidationError
from verify_export import here,check
raw=(here/'v1.json').read_bytes().decode()
class Gate(unittest.TestCase):
    def test_reject(self):
        for payload in [raw.replace('"borrow"','"session_private"',1),raw.replace('"borrow"','"unknown"',1),raw.replace('"broken": 25','"broken": 24'),raw.replace('{','{"prompt":"hidden",',1),raw.replace('{','{"version":1,',1)]:
            with self.assertRaises((ValidationError,ValueError)):
                check(payload)
    def test_pairs(self):
        data=json.loads(raw)
        b=list(data['b1'].values())
        self.assertEqual(len(b),8)
        def count(i,j):
            return [sum((r[str(i)]=='borrow',r[str(j)]=='borrow')==p for r in b) for p in [(0,1),(1,0),(1,1),(0,0)]]
        for i in [3,5]: self.assertEqual(count(i,i+1),[5,0,2,1])
        self.assertEqual([sum(x) for x in zip(count(3,5),count(4,6))],[0,0,9,7])
        for g in data['reg1'].values():
            for row in g.values():
                self.assertEqual(row['direct']-row['proxy'],row['fixed']-row['broken'])
            for k,v in g['all'].items():
                self.assertEqual(v,sum(g[t][k] for t in ('ops','sched','long')))
if __name__=='__main__': unittest.main()
