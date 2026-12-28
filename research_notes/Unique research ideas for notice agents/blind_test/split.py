import json,sys
src,a,b=sys.argv[1:4]
q=json.load(open(src,encoding="utf-8"))["questions"]
A=[{"id":x["id"],"exam":x["exam"],"notice_i_have":x["original_excerpts"],"question":x["question"]} for x in q]
B=[{"id":x["id"],"exam":x["exam"],"notice_i_have":[t["text"] for t in x["later_notice_excerpts"]],"question":x["question"]} for x in q]
for p,d in((a,A),(b,B)): json.dump(d,open(p,"w",encoding="utf-8"),ensure_ascii=False,indent=1)
for x in q: print(x["id"],x["question"])
