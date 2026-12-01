import React, { useEffect, useState } from 'react';
import { Alert, Box, Button, MenuItem, Stack, TextField, Typography } from '@mui/material';
import api, { getApiErrorMessage } from '../utils/api';

interface Repository { id: number; name: string }

const ReviewsPage: React.FC = () => {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [repositoryId, setRepositoryId] = useState('');
  const [diffType, setDiffType] = useState('pull_request');
  const [identifier, setIdentifier] = useState('');
  const [review, setReview] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [patch, setPatch] = useState('');
  const [findingIndex, setFindingIndex] = useState('0');
  const [language, setLanguage] = useState('python');
  const [testCode, setTestCode] = useState('');
  const [patchMessage, setPatchMessage] = useState('');
  const [validation, setValidation] = useState<any>(null);

  useEffect(() => {
    api.get('/repositories').then((response) => setRepositories(response.data)).catch((err: unknown) =>
      setError(getApiErrorMessage(err, 'Unable to load repositories')));
  }, []);

  const runReview = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/reviews', {
        repository_id: Number(repositoryId),
        diff_type: diffType,
        identifier,
      });
      setReview(response.data);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Unable to generate code review'));
    } finally {
      setLoading(false);
    }
  };

  const generatePatch = async () => {
    if (!review?.id) return;
    setError(null);
    try {
      const response = await api.post(`/reviews/${review.id}/patches/generate`, {
        finding_index: Number(findingIndex),
      });
      setPatch(response.data.patch);
      setPatchMessage(response.data.message);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Unable to generate patch'));
    }
  };

  const validatePatch = async () => {
    if (!review?.id) return;
    setError(null);
    try {
      const response = await api.post(`/reviews/${review.id}/patches/validate`, {
        finding_index: Number(findingIndex),
        patch,
        language,
        test_code: testCode,
        test_filename: language === 'python' ? 'test_patch.py' : 'TestPatch.java',
      });
      setValidation(response.data);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Unable to validate patch'));
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>Code review</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Stack spacing={2} sx={{ maxWidth: 700 }}>
        <TextField select label="Repository" value={repositoryId}
          onChange={(event) => setRepositoryId(event.target.value)}>
          {repositories.map((repository) => (
            <MenuItem key={repository.id} value={repository.id}>{repository.name}</MenuItem>
          ))}
        </TextField>
        <TextField select label="Diff type" value={diffType}
          onChange={(event) => setDiffType(event.target.value)}>
          <MenuItem value="pull_request">Pull request</MenuItem>
          <MenuItem value="commit">Commit</MenuItem>
        </TextField>
        <TextField label={diffType === 'pull_request' ? 'Pull request number' : 'Commit SHA'}
          value={identifier} onChange={(event) => setIdentifier(event.target.value)} />
        <Button variant="contained" disabled={!repositoryId || !identifier || loading}
          onClick={() => void runReview()} sx={{ alignSelf: 'flex-start' }}>
          {loading ? 'Analyzing...' : 'Generate review'}
        </Button>
        {review && (
          <Stack spacing={2}>
            <Alert severity="info">
              <Typography variant="h6">{review.review.title}</Typography>
              <Typography>{review.review.summary}</Typography>
              {(review.review.findings || []).map((finding: any, index: number) => (
                <Typography key={index} variant="body2" sx={{ mt: 1 }}>
                  [{index}] [{finding.severity}] {finding.title} - {finding.location?.file_path}
                </Typography>
              ))}
            </Alert>
            <TextField label="Finding index" type="number" value={findingIndex}
              onChange={(event) => setFindingIndex(event.target.value)} sx={{ maxWidth: 200 }} />
            <Button variant="outlined" onClick={() => void generatePatch()} sx={{ alignSelf: 'flex-start' }}>
              Generate patch
            </Button>
            {patchMessage && <Alert severity="success">{patchMessage}</Alert>}
            <TextField label="Generated patch" multiline minRows={10} value={patch}
              onChange={(event) => setPatch(event.target.value)} />
            <TextField select label="Patch language" value={language}
              onChange={(event) => setLanguage(event.target.value)} sx={{ maxWidth: 200 }}>
              <MenuItem value="python">Python</MenuItem>
              <MenuItem value="java">Java</MenuItem>
            </TextField>
            <TextField label="Test code" multiline minRows={5} value={testCode}
              onChange={(event) => setTestCode(event.target.value)} />
            <Button variant="contained" disabled={!patch || !testCode}
              onClick={() => void validatePatch()} sx={{ alignSelf: 'flex-start' }}>
              Validate patch
            </Button>
            {validation && (
              <Alert severity={validation.sandbox?.passed ? 'success' : 'error'}>
                {validation.message}
              </Alert>
            )}
          </Stack>
        )}
      </Stack>
    </Box>
  );
};

export default ReviewsPage;
