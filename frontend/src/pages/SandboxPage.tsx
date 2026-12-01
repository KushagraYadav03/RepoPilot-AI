import React, { useState } from 'react';
import { Alert, Button, Container, MenuItem, Stack, TextField, Typography } from '@mui/material';
import api, { getApiErrorMessage } from '../utils/api';

const SandboxPage: React.FC = () => {
  const [language, setLanguage] = useState('python');
  const [sourceCode, setSourceCode] = useState('');
  const [testCode, setTestCode] = useState('');
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const execute = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/sandbox/execute', {
        language,
        source_code: sourceCode,
        test_code: testCode,
        source_filename: language === 'python' ? 'solution.py' : 'Solution.java',
        test_filename: language === 'python' ? 'test_solution.py' : 'TestSolution.java',
      });
      setResult(response.data);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Sandbox execution failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <Typography variant="h5" gutterBottom>Secure sandbox</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Stack spacing={2}>
        <TextField select label="Language" value={language}
          onChange={(event) => setLanguage(event.target.value)} sx={{ maxWidth: 200 }}>
          <MenuItem value="python">Python</MenuItem>
          <MenuItem value="java">Java</MenuItem>
        </TextField>
        <TextField label="Source code" multiline minRows={8} value={sourceCode}
          onChange={(event) => setSourceCode(event.target.value)} />
        <TextField label="Test code" multiline minRows={5} value={testCode}
          onChange={(event) => setTestCode(event.target.value)} />
        <Button variant="contained" disabled={!sourceCode || !testCode || loading}
          onClick={() => void execute()} sx={{ alignSelf: 'flex-start' }}>
          {loading ? 'Executing...' : 'Execute'}
        </Button>
        {result && (
          <Alert severity={result.passed ? 'success' : 'error'}>
            <Typography>{result.message}</Typography>
            {result.stdout && <Typography sx={{ whiteSpace: 'pre-wrap' }}>stdout: {result.stdout}</Typography>}
            {result.stderr && <Typography sx={{ whiteSpace: 'pre-wrap' }}>stderr: {result.stderr}</Typography>}
          </Alert>
        )}
      </Stack>
    </Container>
  );
};

export default SandboxPage;
