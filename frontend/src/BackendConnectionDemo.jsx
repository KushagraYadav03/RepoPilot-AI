import React from 'react';

function App() {
  const [message, setMessage] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const callBackend = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/sandbox/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Adjust the body according to your backend schema
        body: JSON.stringify({ code: 'print("Hello from backend")' })
      });
      const data = await response.json();
      setMessage(JSON.stringify(data, null, 2));
    } catch (e) {
      setMessage('Error: ' + e.message);
    }
    setLoading(false);
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '1rem' }}>
      <h1>RepoPilot Frontend</h1>
      <button onClick={callBackend} disabled={loading} style={{ padding: '0.5rem 1rem' }}>
        {loading ? 'Loading...' : 'Call Backend'}
      </button>
      <pre style={{ background: '#f4f4f4', padding: '1rem', marginTop: '1rem' }}>{message}</pre>
    </div>
  );
}

export default App;
