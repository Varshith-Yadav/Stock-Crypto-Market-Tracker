const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const ALPHA_VANTAGE_API_KEY = process.env.ALPHA_VANTAGE_API_KEY || 'demo';
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

// Helper function to calculate moving averages
function calculateMovingAverages(data, periods = [5, 10, 20, 50]) {
  const closes = data.map(d => parseFloat(d['4. close'])).reverse();
  const result = {};
  
  periods.forEach(period => {
    if (closes.length >= period) {
      const ma = [];
      for (let i = period - 1; i < closes.length; i++) {
        const sum = closes.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
        ma.push((sum / period).toFixed(2));
      }
      result[`MA${period}`] = ma.reverse();
    }
  });
  
  return result;
}

// Get stock quote
app.get('/api/quote/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const response = await axios.get(
      `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${ALPHA_VANTAGE_API_KEY}`
    );
    
    if (response.data['Error Message'] || response.data['Note']) {
      return res.status(400).json({ error: 'API limit reached or invalid symbol' });
    }
    
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get intraday stock data
app.get('/api/intraday/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const interval = req.query.interval || '5min';
    const response = await axios.get(
      `https://www.alphavantage.co/query?function=TIME_SERIES_INTRADAY&symbol=${symbol}&interval=${interval}&apikey=${ALPHA_VANTAGE_API_KEY}`
    );
    
    if (response.data['Error Message'] || response.data['Note']) {
      return res.status(400).json({ error: 'API limit reached or invalid symbol' });
    }
    
    const timeSeries = response.data[`Time Series (${interval})`];
    if (!timeSeries) {
      return res.status(404).json({ error: 'No data available' });
    }
    
    const data = Object.entries(timeSeries).map(([time, values]) => ({
      time,
      open: parseFloat(values['1. open']),
      high: parseFloat(values['2. high']),
      low: parseFloat(values['3. low']),
      close: parseFloat(values['4. close']),
      volume: parseFloat(values['5. volume'])
    })).reverse();
    
    const movingAverages = calculateMovingAverages(Object.values(timeSeries));
    
    res.json({ data, movingAverages });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get daily stock data
app.get('/api/daily/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const response = await axios.get(
      `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${ALPHA_VANTAGE_API_KEY}`
    );
    
    if (response.data['Error Message'] || response.data['Note']) {
      return res.status(400).json({ error: 'API limit reached or invalid symbol' });
    }
    
    const timeSeries = response.data['Time Series (Daily)'];
    if (!timeSeries) {
      return res.status(404).json({ error: 'No data available' });
    }
    
    const data = Object.entries(timeSeries).map(([date, values]) => ({
      date,
      open: parseFloat(values['1. open']),
      high: parseFloat(values['2. high']),
      low: parseFloat(values['3. low']),
      close: parseFloat(values['4. close']),
      volume: parseFloat(values['5. volume'])
    })).reverse();
    
    const movingAverages = calculateMovingAverages(Object.values(timeSeries));
    
    res.json({ data, movingAverages });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Search for symbols
app.get('/api/search/:keywords', async (req, res) => {
  try {
    const { keywords } = req.params;
    const response = await axios.get(
      `https://www.alphavantage.co/query?function=SYMBOL_SEARCH&keywords=${keywords}&apikey=${ALPHA_VANTAGE_API_KEY}`
    );
    
    if (response.data['Error Message'] || response.data['Note']) {
      return res.status(400).json({ error: 'API limit reached' });
    }
    
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get crypto data (using Alpha Vantage's crypto endpoint)
app.get('/api/crypto/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const market = req.query.market || 'USD';
    const response = await axios.get(
      `https://www.alphavantage.co/query?function=CRYPTO_INTRADAY&symbol=${symbol}&market=${market}&interval=5min&apikey=${ALPHA_VANTAGE_API_KEY}`
    );
    
    if (response.data['Error Message'] || response.data['Note']) {
      return res.status(400).json({ error: 'API limit reached or invalid symbol' });
    }
    
    const timeSeries = response.data[`Time Series Crypto (5min)`];
    if (!timeSeries) {
      return res.status(404).json({ error: 'No data available' });
    }
    
    const data = Object.entries(timeSeries).map(([time, values]) => ({
      time,
      open: parseFloat(values['1. open']),
      high: parseFloat(values['2. high']),
      low: parseFloat(values['3. low']),
      close: parseFloat(values['4. close']),
      volume: parseFloat(values['5. volume'])
    })).reverse();
    
    const movingAverages = calculateMovingAverages(Object.values(timeSeries));
    
    res.json({ data, movingAverages });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get crypto quote
app.get('/api/crypto-quote/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const market = req.query.market || 'USD';
    const response = await axios.get(
      `https://www.alphavantage.co/query?function=CURRENCY_EXCHANGE_RATE&from_currency=${symbol}&to_currency=${market}&apikey=${ALPHA_VANTAGE_API_KEY}`
    );
    
    if (response.data['Error Message'] || response.data['Note']) {
      return res.status(400).json({ error: 'API limit reached or invalid symbol' });
    }
    
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ML Prediction endpoints - proxy to FastAPI service
app.get('/api/ml/predict/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const daysAhead = req.query.days_ahead || 1;
    const response = await axios.get(
      `${ML_SERVICE_URL}/api/predict/${symbol}?days_ahead=${daysAhead}`
    );
    res.json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json({ error: error.response.data.detail || error.message });
    } else {
      res.status(500).json({ error: `ML service unavailable: ${error.message}` });
    }
  }
});

// Train ML model for a stock
app.post('/api/ml/train/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const response = await axios.post(`${ML_SERVICE_URL}/api/train/${symbol}`);
    res.json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json({ error: error.response.data.detail || error.message });
    } else {
      res.status(500).json({ error: `ML service unavailable: ${error.message}` });
    }
  }
});

// Train all models
app.post('/api/ml/train/all', async (req, res) => {
  try {
    const response = await axios.post(`${ML_SERVICE_URL}/api/train/all`);
    res.json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json({ error: error.response.data.detail || error.message });
    } else {
      res.status(500).json({ error: `ML service unavailable: ${error.message}` });
    }
  }
});

// Get model info
app.get('/api/ml/model/info/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const response = await axios.get(`${ML_SERVICE_URL}/api/model/info/${symbol}`);
    res.json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json({ error: error.response.data.detail || error.message });
    } else {
      res.status(500).json({ error: `ML service unavailable: ${error.message}` });
    }
  }
});

// Get batch predictions
app.get('/api/ml/predictions/batch', async (req, res) => {
  try {
    const daysAhead = req.query.days_ahead || 1;
    const response = await axios.get(
      `${ML_SERVICE_URL}/api/predictions/batch?days_ahead=${daysAhead}`
    );
    res.json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json({ error: error.response.data.detail || error.message });
    } else {
      res.status(500).json({ error: `ML service unavailable: ${error.message}` });
    }
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`ML Service URL: ${ML_SERVICE_URL}`);
});

