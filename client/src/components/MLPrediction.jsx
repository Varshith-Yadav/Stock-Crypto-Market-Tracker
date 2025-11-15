import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './MLPrediction.css';

const MLPrediction = ({ symbol, symbolType }) => {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [modelInfo, setModelInfo] = useState(null);
  const [daysAhead, setDaysAhead] = useState(1);
  const [isTraining, setIsTraining] = useState(false);

  const SUPPORTED_STOCKS = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA'];
  const isSupported = SUPPORTED_STOCKS.includes(symbol);

  useEffect(() => {
    if (isSupported && symbolType === 'stock') {
      fetchModelInfo();
      fetchPrediction();
    }
  }, [symbol, symbolType, daysAhead]);

  const fetchModelInfo = async () => {
    try {
      const response = await axios.get(`/api/ml/model/info/${symbol}`);
      setModelInfo(response.data);
    } catch (error) {
      console.error('Error fetching model info:', error);
    }
  };

  const fetchPrediction = async () => {
    if (!isSupported) return;
    
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`/api/ml/predict/${symbol}?days_ahead=${daysAhead}`);
      setPrediction(response.data);
    } catch (err) {
      if (err.response?.status === 404) {
        setError('Model not trained. Click "Train Model" to train it first.');
      } else {
        setError(err.response?.data?.error || 'Failed to fetch prediction');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTrain = async () => {
    setIsTraining(true);
    setError(null);
    try {
      await axios.post(`/api/ml/train/${symbol}`);
      // Wait a bit for model to be saved
      setTimeout(() => {
        fetchModelInfo();
        fetchPrediction();
        setIsTraining(false);
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to train model');
      setIsTraining(false);
    }
  };

  if (symbolType !== 'stock' || !isSupported) {
    return (
      <div className="card ml-prediction">
        <h2>🤖 ML Prediction</h2>
        <div className="info-message">
          ML predictions are available for: AAPL, MSFT, GOOGL, AMZN, TSLA
        </div>
      </div>
    );
  }

  return (
    <div className="card ml-prediction">
      <div className="ml-header">
        <h2>🤖 ML Prediction</h2>
        {!modelInfo?.is_trained && (
          <button 
            className="train-button"
            onClick={handleTrain}
            disabled={isTraining}
          >
            {isTraining ? 'Training...' : 'Train Model'}
          </button>
        )}
      </div>

      {modelInfo && modelInfo.is_trained && (
        <div className="model-info">
          <div className="info-item">
            <span className="info-label">Model Status:</span>
            <span className="info-value success">✓ Trained</span>
          </div>
          {modelInfo.last_trained && (
            <div className="info-item">
              <span className="info-label">Last Trained:</span>
              <span className="info-value">
                {new Date(modelInfo.last_trained).toLocaleDateString()}
              </span>
            </div>
          )}
        </div>
      )}

      <div className="prediction-controls">
        <label>
          Predict for:
          <select 
            value={daysAhead} 
            onChange={(e) => setDaysAhead(Number(e.target.value))}
            className="days-select"
          >
            <option value={1}>1 day</option>
            <option value={3}>3 days</option>
            <option value={7}>7 days</option>
            <option value={14}>14 days</option>
            <option value={30}>30 days</option>
          </select>
        </label>
        <button 
          className="refresh-button"
          onClick={fetchPrediction}
          disabled={loading || !modelInfo?.is_trained}
        >
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {loading && !prediction && (
        <div className="loading">Loading prediction...</div>
      )}

      {prediction && (
        <div className="prediction-results">
          <div className="prediction-main">
            <div className="current-price-section">
              <div className="price-label">Current Price</div>
              <div className="current-price">${prediction.current_price.toFixed(2)}</div>
            </div>
            <div className="predicted-price-section">
              <div className="price-label">Predicted Price ({daysAhead} day{daysAhead > 1 ? 's' : ''})</div>
              <div className={`predicted-price ${prediction.price_change >= 0 ? 'positive' : 'negative'}`}>
                ${prediction.predicted_price.toFixed(2)}
              </div>
              <div className={`price-change ${prediction.price_change >= 0 ? 'positive' : 'negative'}`}>
                {prediction.price_change >= 0 ? '↑' : '↓'} ${Math.abs(prediction.price_change).toFixed(2)}
                ({prediction.price_change_percent >= 0 ? '+' : ''}{prediction.price_change_percent.toFixed(2)}%)
              </div>
            </div>
          </div>

          <div className="prediction-details">
            <div className="detail-row">
              <span>Confidence:</span>
              <span className="confidence-value">{prediction.confidence.toFixed(1)}%</span>
            </div>
            <div className="detail-row">
              <span>Prediction Date:</span>
              <span>{new Date(prediction.prediction_date).toLocaleDateString()}</span>
            </div>
          </div>

          <div className="prediction-note">
            <small>
              ⚠️ This is a machine learning prediction based on historical data and technical indicators. 
              Not financial advice. Past performance does not guarantee future results.
            </small>
          </div>
        </div>
      )}
    </div>
  );
};

export default MLPrediction;

