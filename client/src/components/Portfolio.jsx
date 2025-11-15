import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Portfolio.css';

const Portfolio = ({ portfolio, onAdd, onRemove, symbolType }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    symbol: '',
    shares: '',
    price: ''
  });
  const [currentPrices, setCurrentPrices] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchPrices = async () => {
      if (portfolio.length === 0) return;

      setLoading(true);
      const prices = {};

      for (const item of portfolio) {
        try {
          const endpoint = item.type === 'stock'
            ? `/api/quote/${item.symbol}`
            : `/api/crypto-quote/${item.symbol}`;
          
          const response = await axios.get(endpoint);
          
          if (item.type === 'stock') {
            const globalQuote = response.data['Global Quote'];
            if (globalQuote) {
              prices[item.id] = parseFloat(globalQuote['05. price']);
            }
          } else {
            const exchangeRate = response.data['Realtime Currency Exchange Rate'];
            if (exchangeRate) {
              prices[item.id] = parseFloat(exchangeRate['5. Exchange Rate']);
            }
          }
        } catch (error) {
          console.error(`Error fetching price for ${item.symbol}:`, error);
        }
      }

      setCurrentPrices(prices);
      setLoading(false);
    };

    fetchPrices();
    const interval = setInterval(fetchPrices, 60000); // Update every minute
    return () => clearInterval(interval);
  }, [portfolio]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.symbol && formData.shares && formData.price) {
      onAdd(formData.symbol, formData.shares, formData.price, symbolType);
      setFormData({ symbol: '', shares: '', price: '' });
      setShowAddForm(false);
    }
  };

  const calculateTotalValue = () => {
    return portfolio.reduce((total, item) => {
      const currentPrice = currentPrices[item.id] || item.purchasePrice;
      return total + (item.shares * currentPrice);
    }, 0);
  };

  const calculateTotalCost = () => {
    return portfolio.reduce((total, item) => {
      return total + (item.shares * item.purchasePrice);
    }, 0);
  };

  const calculateTotalReturn = () => {
    const totalValue = calculateTotalValue();
    const totalCost = calculateTotalCost();
    return totalValue - totalCost;
  };

  const calculateTotalReturnPercent = () => {
    const totalCost = calculateTotalCost();
    if (totalCost === 0) return 0;
    return (calculateTotalReturn() / totalCost) * 100;
  };

  const totalValue = calculateTotalValue();
  const totalCost = calculateTotalCost();
  const totalReturn = calculateTotalReturn();
  const totalReturnPercent = calculateTotalReturnPercent();

  return (
    <div className="card portfolio">
      <div className="portfolio-header">
        <h2>💼 Portfolio</h2>
        <button 
          className="add-button"
          onClick={() => setShowAddForm(!showAddForm)}
        >
          {showAddForm ? 'Cancel' : '+ Add'}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleSubmit} className="add-form">
          <input
            type="text"
            placeholder="Symbol (e.g., AAPL)"
            value={formData.symbol}
            onChange={(e) => setFormData({ ...formData, symbol: e.target.value.toUpperCase() })}
            required
          />
          <input
            type="number"
            placeholder="Shares"
            value={formData.shares}
            onChange={(e) => setFormData({ ...formData, shares: e.target.value })}
            min="0"
            step="0.001"
            required
          />
          <input
            type="number"
            placeholder="Purchase Price"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            min="0"
            step="0.01"
            required
          />
          <button type="submit" className="submit-button">Add to Portfolio</button>
        </form>
      )}

      {portfolio.length === 0 ? (
        <div className="empty-portfolio">
          <p>Your portfolio is empty.</p>
          <p>Add investments to track your returns!</p>
        </div>
      ) : (
        <>
          <div className="portfolio-summary">
            <div className="summary-item">
              <span className="summary-label">Total Value</span>
              <span className="summary-value">${totalValue.toFixed(2)}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Total Cost</span>
              <span className="summary-value">${totalCost.toFixed(2)}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Total Return</span>
              <span className={`summary-value ${totalReturn >= 0 ? 'positive' : 'negative'}`}>
                ${totalReturn.toFixed(2)} ({totalReturnPercent.toFixed(2)}%)
              </span>
            </div>
          </div>

          <div className="portfolio-items">
            {portfolio.map((item) => {
              const currentPrice = currentPrices[item.id] || item.purchasePrice;
              const value = item.shares * currentPrice;
              const cost = item.shares * item.purchasePrice;
              const returnAmount = value - cost;
              const returnPercent = ((currentPrice - item.purchasePrice) / item.purchasePrice) * 100;

              return (
                <div key={item.id} className="portfolio-item">
                  <div className="item-header">
                    <div className="item-symbol">{item.symbol}</div>
                    <button 
                      className="remove-button"
                      onClick={() => onRemove(item.id)}
                    >
                      ×
                    </button>
                  </div>
                  <div className="item-details">
                    <div className="item-row">
                      <span>Shares:</span>
                      <span>{item.shares}</span>
                    </div>
                    <div className="item-row">
                      <span>Purchase Price:</span>
                      <span>${item.purchasePrice.toFixed(2)}</span>
                    </div>
                    <div className="item-row">
                      <span>Current Price:</span>
                      <span>${currentPrice.toFixed(2)}</span>
                    </div>
                    <div className="item-row">
                      <span>Value:</span>
                      <span>${value.toFixed(2)}</span>
                    </div>
                    <div className="item-row">
                      <span>Return:</span>
                      <span className={returnAmount >= 0 ? 'positive' : 'negative'}>
                        ${returnAmount.toFixed(2)} ({returnPercent.toFixed(2)}%)
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default Portfolio;

