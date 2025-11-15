# Crypto & Stock Market Tracker

A real-time cryptocurrency and stock market tracking application with interactive charts, moving averages, and portfolio simulation.

## Features

- 📈 **Real-time Price Tracking**: Get live stock and cryptocurrency prices
- 📊 **Interactive Charts**: Visualize price trends with Recharts
- 📉 **Moving Averages**: Display MA5, MA10, MA20, and MA50
- 🤖 **ML Price Predictions**: Linear regression models for AAPL, MSFT, GOOGL, AMZN, TSLA
- 💼 **Portfolio Simulation**: Track your investments and calculate returns
- 🔍 **Symbol Search**: Search for stocks and cryptocurrencies
- ⚡ **Auto-refresh**: Prices update automatically every minute

## Tech Stack

- **Frontend**: React 18, Vite, Recharts, Axios
- **Backend**: Node.js, Express
- **ML Service**: Python, FastAPI, scikit-learn, yfinance
- **APIs**: Alpha Vantage Stock API, yfinance

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- Python 3.8 or higher
- npm or yarn
- pip (Python package manager)
- Alpha Vantage API key (free at https://www.alphavantage.co/support/#api-key)

### Installation

1. **Clone or download the project**

2. **Install dependencies**:
   ```bash
   # Install Node.js dependencies
   npm run install-all
   
   # Install Python ML service dependencies
   cd ml_service
   pip install -r requirements.txt
   cd ..
   ```

3. **Set up environment variables**:
   - Copy `server/.env.example` to `server/.env`
   - Add your Alpha Vantage API key:
     ```
     ALPHA_VANTAGE_API_KEY=your_api_key_here
     PORT=5000
     ```

4. **Start the application**:
   ```bash
   npm run dev
   ```
   
   This will start:
   - Backend server (port 5000)
   - Frontend (port 3000)
   - ML Service (port 8000)

   Or start them separately:
   ```bash
   # Terminal 1 - Backend
   npm run server
   
   # Terminal 2 - Frontend (Vite dev server)
   npm run client
   
   # Terminal 3 - ML Service
   npm run ml-service
   ```

5. **Train ML Models** (First time only):
   ```bash
   # Option 1: Train all models via API
   curl -X POST "http://localhost:8000/api/train/all"
   
   # Option 2: Use the training script
   cd ml_service
   python run.py
   ```
   
   Or train individual models from the frontend by clicking "Train Model" button.

6. **Open your browser**:
   Navigate to `http://localhost:3000`

## API Endpoints

### Backend API (Port 5000)

- `GET /api/quote/:symbol` - Get stock quote
- `GET /api/intraday/:symbol` - Get intraday stock data
- `GET /api/daily/:symbol` - Get daily stock data
- `GET /api/search/:keywords` - Search for stock symbols
- `GET /api/crypto/:symbol` - Get cryptocurrency intraday data
- `GET /api/crypto-quote/:symbol` - Get cryptocurrency quote

### ML Service API (Port 8000)

- `GET /api/ml/predict/:symbol?days_ahead=1` - Get price prediction
- `POST /api/ml/train/:symbol` - Train model for a stock
- `POST /api/ml/train/all` - Train all models
- `GET /api/ml/model/info/:symbol` - Get model information
- `GET /api/ml/predictions/batch?days_ahead=1` - Get predictions for all stocks

### Direct FastAPI Endpoints

Visit `http://localhost:8000/docs` for interactive API documentation.

## Usage

1. **Search for Stocks/Crypto**: Use the search bar to find symbols or click quick select buttons
2. **View Charts**: Select a symbol to see price charts with moving averages
3. **ML Predictions**: For supported stocks (AAPL, MSFT, GOOGL, AMZN, TSLA), view ML-based price predictions
4. **Train Models**: Click "Train Model" button to train/retrain the ML model for a stock
5. **Add to Portfolio**: Click "Add" in the portfolio section to simulate investments
6. **Track Returns**: View your portfolio's total value, cost, and return percentage

## ML Model Details

The ML service uses **Linear Regression** with the following features:
- Technical indicators: SMA, EMA, RSI, MACD, Bollinger Bands
- Volume indicators
- Price change features
- Lag features (previous prices)

Models are trained on 2 years of historical data from yfinance and saved for future predictions.

## Notes

- Alpha Vantage free tier has rate limits (5 API calls per minute, 500 per day)
- For production use, consider upgrading to a paid API plan
- Portfolio data is stored in browser localStorage

## License

MIT

