import { useState } from 'react';
import ScannerForm from './ScannerForm';

function App() {
  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}>
      <h1>Website Security Scanner</h1>
      <ScannerForm></ScannerForm>
    </div>
  );
}

export default App;