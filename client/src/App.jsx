import React, { useState, useEffect } from 'react';
import './App.css';
import Dashboard from './components/Dashboard';
import StockChart from './components/StockChart';
import Portfolio from './components/Portfolio';
import SearchBar from './components/SearchBar';
import MLPrediction from './components/MLPrediction';

function App() {
  const [selectedSymbol, setSelectedSymbol] = useState('AAPL');
  const [symbolType, setSymbolType] = useState('stock'); // 'stock' or 'crypto'
  const [timeframe, setTimeframe] = useState('daily');
  const [portfolio, setPortfolio] = useState([]);

  useEffect(() => {
    // Load portfolio from localStorage
    const savedPortfolio = localStorage.getItem('portfolio');
    if (savedPortfolio) {
      setPortfolio(JSON.parse(savedPortfolio));
    }
  }, []);

  const handleSymbolSelect = (symbol, type) => {
    setSelectedSymbol(symbol);
    setSymbolType(type);
  };

  const handleTimeframeChange = (newTimeframe) => {
    setTimeframe(newTimeframe);
  };

  const addToPortfolio = (symbol, shares, price, type) => {
    const newItem = {
      id: Date.now(),
      symbol,
      shares: parseFloat(shares),
      purchasePrice: parseFloat(price),
      type,
      purchaseDate: new Date().toISOString()
    };
    const updatedPortfolio = [...portfolio, newItem];
    setPortfolio(updatedPortfolio);
    localStorage.setItem('portfolio', JSON.stringify(updatedPortfolio));
  };

  const removeFromPortfolio = (id) => {
    const updatedPortfolio = portfolio.filter(item => item.id !== id);
    setPortfolio(updatedPortfolio);
    localStorage.setItem('portfolio', JSON.stringify(updatedPortfolio));
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>📈 Crypto & Stock Market Tracker</h1>
        <p>Real-time prices, charts, and portfolio simulation</p>
      </header>
      
      <div className="App-container">
        <div className="main-content">
          <SearchBar 
            onSymbolSelect={handleSymbolSelect}
            symbolType={symbolType}
            onTypeChange={setSymbolType}
          />
          
          <Dashboard 
            symbol={selectedSymbol}
            symbolType={symbolType}
            timeframe={timeframe}
            onTimeframeChange={handleTimeframeChange}
          />
          
          <StockChart 
            symbol={selectedSymbol}
            symbolType={symbolType}
            timeframe={timeframe}
          />
          
          <MLPrediction 
            symbol={selectedSymbol}
            symbolType={symbolType}
          />
        </div>
        
        <div className="sidebar">
          <Portfolio 
            portfolio={portfolio}
            onAdd={addToPortfolio}
            onRemove={removeFromPortfolio}
            symbolType={symbolType}
          />
        </div>
      </div>
    </div>
  );
}

export default App;

