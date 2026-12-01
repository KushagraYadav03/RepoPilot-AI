import React, { useState } from 'react';
import {
  Alert, Box, Button, Checkbox, Container, FormControlLabel, MenuItem,
  Stack, TextField, Typography,
} from '@mui/material';
import api, { getApiErrorMessage } from '../utils/api';

interface ExecutionResult {
  passed: boolean;
  message: string;
  stdout: string;
  stderr: string;
  timed_out: boolean;
  execution_time_ms: number;
  passed_tests: number;
  failed_tests: number;
}

interface GeneratedTests {
  generated_code: string;
  test_cases: { name: string; purpose: string }[];
  assumptions: string[];
  validation_passed: boolean;
  validation_message: string;
  execution_result: ExecutionResult | null;
}

const TestGenerationPage: React.FC = () => {
  const [language, setLanguage] = useState('python');
  const [framework, setFramework] = useState('pytest');
  const [sourceCode, setSourceCode] = useState('');
  const [generated, setGenerated] = useState<GeneratedTests | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [executeTests, setExecuteTests] = useState(false);

  const generate = async () => {
    setError(null);
    setGenerated(null);
    setLoading(true);
    try {
      const response = await api.post<GeneratedTests>('/tests/generate', {
        source_code: sourceCode,
        language,
        framework,
        execute_tests: executeTests,
      });
      setGenerated(response.data);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Unable to generate tests'));
    } finally {
      setLoading(false);
    }
  };

  const changeLanguage = (value: string) => {
    setLanguage(value);
    setFramework(value === 'python' ? 'pytest' : 'junit');
    setGenerated(null);
  };

  return (
    <Container>
      <Typography variant="h5" gutterBottom>Test generation</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Stack spacing={2}>
        <TextField select label="Language" value={language} onChange={(event) => changeLanguage(event.target.value)}
          sx={{ maxWidth: 200 }}>
          <MenuItem value="python">Python</MenuItem>
          <MenuItem value="java">Java</MenuItem>
        </TextField>
        <TextField select label="Framework" value={framework} onChange={(event) => setFramework(event.target.value)}
          sx={{ maxWidth: 200 }}>
          <MenuItem value={language === 'python' ? 'pytest' : 'junit'}>
            {language === 'python' ? 'pytest' : 'JUnit'}
          </MenuItem>
        </TextField>
        <TextField label="Source code" multiline minRows={8} value={sourceCode}
          onChange={(event) => setSourceCode(event.target.value)} />
        <FormControlLabel
          control={
            <Checkbox
              checked={executeTests}
              onChange={(event) => setExecuteTests(event.target.checked)}
              disabled={loading}
            />
          }
          label="Execute generated tests in the Docker sandbox"
        />
        <Button variant="contained" disabled={!sourceCode.trim() || loading} onClick={() => void generate()}
          sx={{ alignSelf: 'flex-start' }}>
          {loading ? 'Generating...' : 'Generate tests'}
        </Button>
        {generated && (
          <Stack spacing={2}>
            <Alert severity={generated.validation_passed ? 'success' : 'error'}>
              {generated.validation_message}
            </Alert>
            <TextField label="Generated tests" multiline minRows={10} value={generated.generated_code}
              InputProps={{ readOnly: true }} />
            {generated.test_cases.length > 0 && (
              <Box>
                <Typography variant="h6">Generated test cases</Typography>
                {generated.test_cases.map((testCase, index) => (
                  <Typography key={`${testCase.name}-${index}`} variant="body2">
                    {testCase.name}: {testCase.purpose}
                  </Typography>
                ))}
              </Box>
            )}
            {generated.assumptions.length > 0 && (
              <Alert severity="info">
                Assumptions: {generated.assumptions.join('; ')}
              </Alert>
            )}
            {generated.execution_result && (
              <Alert severity={generated.execution_result.passed ? 'success' : 'error'}>
                <Typography>{generated.execution_result.message}</Typography>
                <Typography variant="body2">
                  Passed: {generated.execution_result.passed_tests} · Failed: {generated.execution_result.failed_tests} ·
                  {' '}{generated.execution_result.execution_time_ms} ms
                  {generated.execution_result.timed_out ? ' · Timed out' : ''}
                </Typography>
                {generated.execution_result.stdout && (
                  <Typography sx={{ whiteSpace: 'pre-wrap', mt: 1 }}>
                    stdout: {generated.execution_result.stdout}
                  </Typography>
                )}
                {generated.execution_result.stderr && (
                  <Typography sx={{ whiteSpace: 'pre-wrap', mt: 1 }}>
                    stderr: {generated.execution_result.stderr}
                  </Typography>
                )}
              </Alert>
            )}
          </Stack>
        )}
      </Stack>
    </Container>
  );
};

export default TestGenerationPage;
