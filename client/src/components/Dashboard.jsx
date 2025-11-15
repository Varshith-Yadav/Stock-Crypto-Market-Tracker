import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

const Dashboard = ({ symbol, symbolType, timeframe, onTimeframeChange }) => {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchQuote = async () => {
      setLoading(true);
      setError(null);
      try {
        const endpoint = symbolType === 'stock' 
          ? `/api/quote/${symbol}`
          : `/api/crypto-quote/${symbol}`;
        
        const response = await axios.get(endpoint);
        
        if (symbolType === 'stock') {
          const globalQuote = response.data['Global Quote'];
          if (globalQuote) {
            setQuote({
              symbol: globalQuote['01. symbol'],
              price: parseFloat(globalQuote['05. price']),
              change: parseFloat(globalQuote['09. change']),
              changePercent: parseFloat(globalQuote['10. change percent'].replace('%', '')),
              volume: parseFloat(globalQuote['06. volume']),
              high: parseFloat(globalQuote['03. high']),
              low: parseFloat(globalQuote['04. low']),
              open: parseFloat(globalQuote['02. open']),
              previousClose: parseFloat(globalQuote['08. previous close'])
            });
          }
        } else {
          const exchangeRate = response.data['Realtime Currency Exchange Rate'];
          if (exchangeRate) {
            const price = parseFloat(exchangeRate['5. Exchange Rate']);
            const previousClose = parseFloat(exchangeRate['8. Bid Price']); // Using bid as previous
            const change = price - previousClose;
            const changePercent = (change / previousClose) * 100;
            
            setQuote({
              symbol: exchangeRate['1. From_Currency Code'],
              price,
              change,
              changePercent,
              volume: 0,
              high: price,
              low: price,
              open: price,
              previousClose
            });
          }
        }
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to fetch quote');
      } finally {
        setLoading(false);
      }
    };

    if (symbol) {
      fetchQuote();
      const interval = setInterval(fetchQuote, 60000); // Update every minute
      return () => clearInterval(interval);
    }
  }, [symbol, symbolType]);

  if (loading) {
    return (
      <div className="card dashboard">
        <div className="loading">Loading quote data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card dashboard">
        <div className="error">{error}</div>
      </div>
    );
  }

  if (!quote) {
    return null;
  }

  return (
    <div className="card dashboard">
      <div className="dashboard-header">
        <h2>{quote.symbol}</h2>
        <div className="timeframe-selector">
          <button
            className={timeframe === 'intraday' ? 'active' : ''}
            onClick={() => onTimeframeChange('intraday')}
          >
            Intraday
          </button>
          <button
            className={timeframe === 'daily' ? 'active' : ''}
            onClick={() => onTimeframeChange('daily')}
          >
            Daily
          </button>
        </div>
      </div>

      <div className="quote-main">
        <div className="price-section">
          <div className="current-price">${quote.price.toFixed(2)}</div>
          <div className={`price-change ${quote.change >= 0 ? 'positive' : 'negative'}`}>
            {quote.change >= 0 ? '↑' : '↓'} ${Math.abs(quote.change).toFixed(2)} 
            ({Math.abs(quote.changePercent).toFixed(2)}%)
          </div>
        </div>

        <div className="quote-details">
          <div className="detail-item">
            <span className="detail-label">Open</span>
            <span className="detail-value">${quote.open.toFixed(2)}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">High</span>
            <span className="detail-value positive">${quote.high.toFixed(2)}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Low</span>
            <span className="detail-value negative">${quote.low.toFixed(2)}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Previous Close</span>
            <span className="detail-value">${quote.previousClose.toFixed(2)}</span>
          </div>
          {quote.volume > 0 && (
            <div className="detail-item">
              <span className="detail-label">Volume</span>
              <span className="detail-value">{quote.volume.toLocaleString()}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

