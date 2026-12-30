from fastapi import FastAPI

from .publisher import router

app = FastAPI(title="UnfoldIt API", version="0.0.0")
app.include_router(router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
