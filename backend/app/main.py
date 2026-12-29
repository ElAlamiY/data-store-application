from fastapi import FastAPI

app = FastAPI(title="Mini Data Store")


@app.get("/health")
def health():
    return {"status": "ok"}
