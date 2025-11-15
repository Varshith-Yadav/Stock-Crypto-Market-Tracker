import numpy as np
import pandas as pd
import yfinance as yf
from keras.models import load_model
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel


model = load_model('my_model.h5')

app = FastAPI()

class StockPredictionRequest(BaseModel):
    ticker: str
    days: int = 30

@app.get('/')
def read_root_health():
    return {"Hello": "World"}


@app.post("/predict")
async def predict(request: StockPredictionRequest):
    try:
        data = yf.download(request.ticker, period="1y")
        # Prepare data for model prediction
        arr = data[['Close']].values

        if arr.shape[0] < request.days:
            raise HTTPException(status_code=400, detail="Not enough data to make prediction")
        
        x = arr[-request.days:].reshape(1, request.days, 1)
        prediction = model.predict(x)
        return {"ticker": request.ticker, "prediction": prediction.flatten().tolist()}
        
    except Exception as e:
        return {"error": str(e)}

@app.get("/health")
async def health():
    return {"status": "ok"}