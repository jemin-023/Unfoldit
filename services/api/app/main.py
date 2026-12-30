from fastapi import FastAPI

from .publisher import router
from .speech import router as speech

app = FastAPI(title="UnfoldIt API", version="0.0.0")
app.include_router(router)
app.include_router(speech)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
