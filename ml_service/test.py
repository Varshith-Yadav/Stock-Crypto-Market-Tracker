import numpy as np
import yfinance as yf
from keras.models import load_model
import pandas as pd

MODEL_PATH = "my_model.h5"
TICKER = "GOOG"
DAYS = 30   

model = load_model(MODEL_PATH)
print("Model summary:")
model.summary()
print("Model input_shape:", model.input_shape)  
print("Model.layers (first few):", [(l.name, type(l).__name__, getattr(l, "stateful", None)) for l in model.layers][:10])

data = yf.download(TICKER, period="1y")
print("Downloaded rows:", data.shape[0])
print("Columns:", data.columns.tolist())
print("Tail of data:\n", data.tail())

arr = data[['Close']].values
print("arr.shape:", arr.shape)
if arr.shape[0] < DAYS:
    print("NOT ENOUGH DATA to test: have", arr.shape[0], "days, need", DAYS)
else:
    window = arr[-DAYS:].astype('float32')
    print("window min/max:", window.min(), window.max(), "dtype:", window.dtype)
    x = window.reshape(1, DAYS, 1)
    print("Input to model shape:", x.shape)
    try:
        pred = model.predict(x)
        print("Pred shape:", pred.shape)
        print("Pred:", pred)
    except Exception as e:
        import traceback
        traceback.print_exc()
        print("PREDICTION ERROR:", e)
