"""Optional self-hosted TALON agent service (scoring + BM25 retrieval). The Cloudflare site does not require it."""
import math, re
from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI(title="TALON agent service", version="1.0")
STOP = set("the and for with you our are will that this have from your their who can all not but has more such work team role join years year experience ability strong skills including".split())

def tok(t: str) -> list[str]:
    return [w for w in re.findall(r"[a-z][a-z0-9+#.]{2,}", t.lower()) if w not in STOP]

class ScoreIn(BaseModel):
    title: str = Field(max_length=300)
    desc: str = Field(default="", max_length=6000)
    tags: str = Field(default="", max_length=500)
    roles: list[str] = Field(default_factory=list, max_length=10)
    skills: list[str] = Field(default_factory=list, max_length=60)

class RetrieveIn(BaseModel):
    query: str = Field(max_length=4000)
    chunks: list[str] = Field(max_length=80)
    k: int = Field(default=5, ge=1, le=10)

@app.get("/health")
def health():
    return {"ok": True}

@app.post("/score")
def score(b: ScoreIn):
    tt = tok(b.title)
    freq: dict[str, int] = {}
    for w in tt * 3 + tok(b.tags) + tok(b.desc):
        freq[w] = freq.get(w, 0) + 1
    top = sorted(freq, key=freq.get, reverse=True)[:30]
    if not top:
        return {"fit": 0}
    role_t = [w for r in b.roles for w in tok(r)]
    mine = {w for s in b.skills for w in tok(s)} | set(role_t)
    fit = round(100 * sum(w in mine for w in top) / len(top))
    if any(w in role_t for w in tt):
        fit += 15
    return {"fit": min(100, fit)}

@app.post("/retrieve")
def retrieve(b: RetrieveIn):
    q = set(tok(b.query))
    docs = [tok(c) for c in b.chunks]
    n = len(docs) or 1
    avg = sum(len(d) for d in docs) / n or 1
    df: dict[str, int] = {}
    for d in docs:
        for w in set(d):
            df[w] = df.get(w, 0) + 1
    out = []
    for i, d in enumerate(docs):
        s = 0.0
        for w in q:
            f = d.count(w)
            if f:
                x = df.get(w, 0)
                s += math.log(1 + (n - x + 0.5) / (x + 0.5)) * f * 2.2 / (f + 1.2 * (0.25 + 0.75 * len(d) / avg))
        if s > 0:
            out.append({"index": i, "score": round(s, 4), "text": b.chunks[i]})
    return sorted(out, key=lambda r: -r["score"])[: b.k]
