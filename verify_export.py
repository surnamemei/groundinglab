import json,re
from pathlib import Path
from jsonschema import Draft202012Validator
here=Path(__file__).resolve().parent
def check(raw):
    schema=json.loads((here/'v1.schema.json').read_bytes())
    Draft202012Validator.check_schema(schema)
    data=json.loads(raw)
    Draft202012Validator(schema).validate(data)
    if raw!=json.dumps(data,indent=2,sort_keys=True)+'\n' or re.search(r'(?i)persona|prompt|memory|session|conversation|trace|system|assistant|user|token|private|[A-Za-z]:[\\/]|[^\x00-\x7f]',raw):
        raise ValueError('noncanonical or sensitive payload')
if __name__=='__main__':
    check((here/'v1.json').read_bytes().decode())
    print('Verified frozen V1')
