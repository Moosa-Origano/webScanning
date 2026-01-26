const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');

const app = express();
app.use(cors());  // Allow requests from frontend
app.use(express.json());  // Parse JSON 

app.post('/scan', async (req, res) => {
  const { url } = req.body;
  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }
  try {
    // Fetch the website
    const response = await axios.get(url, {
      validateStatus: () => true,  // Accept any HTTP status even if outside 2xx range
      timeout: 5000  // Timeout after 5 seconds
    });
    
    // Run analyses
    const results = {
      misconfiguration: checkSecurityHeaders(response.headers),
      cookieSecurity: checkCookieSecurity(response),
      cryptographicFailures: checkTLS(url, response)
    };
    
    res.json(results);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Scan failed. Invalid URL or network issue.' });
  }
});


function checkCookieSecurity(res) {
  const issues = [];
  const setCookie = res.headers['set-cookie'];

  if (!setCookie || res.headers['set-cookie']) {
    return {
      risk: 'Cookie Security',
      issues: ['No cookies set — nothing to check'],
      severity: 'Info'
    }
  }

  setCookie.forEach(cookie => {
      const cookieLower = cookie.toLowerCase();

      if (!cookieLower.includes('secure')) {
        issues.push('Cookie missing Secure flag');
      }
      if (!cookieLower.includes('httponly')) {
        issues.push('Cookie missing HttpOnly flag (accessible via JavaScript, XSS risk)');
      }
      if (!cookieLower.includes('samesite')) {
        issues.push('Cookie missing SameSite attribute, risk of Cross-Site Request Forgery');
      }
  });

  return {
    risk: 'A05/A07 - Cookie Security Issues',
    issues: issues.length > 0 ? issues : ['All checked cookies look good'],
    severity: issues.length > 0 ? 'Medium' : 'Low'
  };
  



}


// Function that checks the headers of the HTTP request (AO5) /https://owasp.org/Top10/2021/A05_2021-Security_Misconfiguration/
function checkSecurityHeaders(headers) {
  const issues = [];
  if (!headers['content-security-policy']) issues.push('Missing CSP header - vulnerable to XSS'); 
  if (!headers['x-frame-options']) issues.push('Missing X-Frame-Options header - vulnerable to clickjacking');
  if (!headers['strict-transport-security']) issues.push('Missing Strict-Transport-Security (HSTS) header - weak HTTPS enforcement');
  if (!headers['x-content-type-options']) issues.push('Missing X-Content-Type-Options header - MIME sniffing risks');
  return {
    risk: 'A05 Security Misconfiguration',
    issues,
    severity: issues.length > 0 ? 'Medium' : 'Low'
  };
}


// Function for A02: Cryptographic Failures (basic TLS check)
function checkTLS(url, response) {
  const issues = [];
  if (!url.startsWith('https://')) {
    issues.push('Site not using HTTPS - data transmitted in plaintext');
  }
  // Basic check for redirect to HTTPS if HTTP
  if (url.startsWith('http://') && response.request.res.responseUrl.startsWith('https://')) {
    // It's okay, redirected
  } else if (url.startsWith('http://')) {
    issues.push('No redirect to HTTPS - insecure');
  }
  return {
    risk: 'A02 Cryptographic Failures',
    issues,
    severity: issues.length > 0 ? 'High' : 'Low'
  };
}

// Start the server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});