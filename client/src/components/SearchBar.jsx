import React, { useState } from 'react';
import axios from 'axios';
import './SearchBar.css';

const SearchBar = ({ onSymbolSelect, symbolType, onTypeChange }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setIsSearching(true);
    try {
      if (symbolType === 'stock') {
        const response = await axios.get(`/api/search/${searchTerm}`);
        if (response.data.bestMatches) {
          setSearchResults(response.data.bestMatches);
        } else {
          setSearchResults([]);
        }
      } else {
        // For crypto, we'll use common symbols
        const commonCryptos = [
          { '1. symbol': 'BTC', '2. name': 'Bitcoin' },
          { '1. symbol': 'ETH', '2. name': 'Ethereum' },
          { '1. symbol': 'BNB', '2. name': 'Binance Coin' },
          { '1. symbol': 'ADA', '2. name': 'Cardano' },
          { '1. symbol': 'SOL', '2. name': 'Solana' },
          { '1. symbol': 'XRP', '2. name': 'Ripple' },
          { '1. symbol': 'DOGE', '2. name': 'Dogecoin' },
          { '1. symbol': 'DOT', '2. name': 'Polkadot' }
        ];
        const filtered = commonCryptos.filter(crypto =>
          crypto['1. symbol'].toLowerCase().includes(searchTerm.toLowerCase()) ||
          crypto['2. name'].toLowerCase().includes(searchTerm.toLowerCase())
        );
        setSearchResults(filtered);
      }
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelect = (symbol) => {
    onSymbolSelect(symbol, symbolType);
    setSearchTerm('');
    setSearchResults([]);
  };

  return (
    <div className="card search-bar">
      <h2>🔍 Search {symbolType === 'stock' ? 'Stocks' : 'Cryptocurrencies'}</h2>
      
      <div className="type-toggle">
        <button
          className={symbolType === 'stock' ? 'active' : ''}
          onClick={() => onTypeChange('stock')}
        >
          Stocks
        </button>
        <button
          className={symbolType === 'crypto' ? 'active' : ''}
          onClick={() => onTypeChange('crypto')}
        >
          Crypto
        </button>
      </div>

      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={`Search ${symbolType === 'stock' ? 'stocks' : 'cryptocurrencies'}...`}
          className="search-input"
        />
        <button type="submit" disabled={isSearching} className="search-button">
          {isSearching ? 'Searching...' : 'Search'}
        </button>
      </form>

      {searchResults.length > 0 && (
        <div className="search-results">
          {searchResults.slice(0, 5).map((result, index) => (
            <div
              key={index}
              className="search-result-item"
              onClick={() => handleSelect(result['1. symbol'])}
            >
              <div className="result-symbol">{result['1. symbol']}</div>
              <div className="result-name">{result['2. name']}</div>
              {result['4. region'] && (
                <div className="result-region">{result['4. region']}</div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="quick-select">
        <h3>Quick Select:</h3>
        <div className="quick-buttons">
          {symbolType === 'stock' ? (
            <>
              <button onClick={() => handleSelect('AAPL')}>AAPL</button>
              <button onClick={() => handleSelect('MSFT')}>MSFT</button>
              <button onClick={() => handleSelect('GOOGL')}>GOOGL</button>
              <button onClick={() => handleSelect('AMZN')}>AMZN</button>
              <button onClick={() => handleSelect('TSLA')}>TSLA</button>
            </>
          ) : (
            <>
              <button onClick={() => handleSelect('BTC')}>BTC</button>
              <button onClick={() => handleSelect('ETH')}>ETH</button>
              <button onClick={() => handleSelect('BNB')}>BNB</button>
              <button onClick={() => handleSelect('ADA')}>ADA</button>
              <button onClick={() => handleSelect('SOL')}>SOL</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchBar;

