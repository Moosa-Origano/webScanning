import { useState } from 'react';
import axios from 'axios';

function ScannerForm() {
  const [url, setUrl] = useState('');  // State for the input URL
  const [results, setResults] = useState(null);  // State for scan results
  const [loading, setLoading] = useState(false);  // State for loading indicator
  const [error, setError] = useState(null);  // State for errors

  const handleScan = async () => { // function that validates the URL has been chosen and makes the backend call to analyse the URL
    if (!url) {
      setError('Please enter a URL');
      return;
    }
    setLoading(true);
    setError(null);
    try {
        // will call backend API
        const res = await axios.post('/scan', { url }); // sending post request to the backend, storing the value in res
        setResults(res.data); 

    } catch (err) {
      setError('Scan failed. Please try again.');
      console.error(err);
    }
    setLoading(false);

    console.log(results)
  };

  return (
    <div>
       <input
        type="text"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Enter URL (e.g., https://www.google.com/maps)"
      />

      <button 
        onClick={handleScan} 
        disabled={loading}>
            Scan
      </button>

      <div>
      {(error === null) ? "Successfully requested!" : error}
      </div>

      <div>
      
      </div>

    </div>

    

  );
}

export default ScannerForm;