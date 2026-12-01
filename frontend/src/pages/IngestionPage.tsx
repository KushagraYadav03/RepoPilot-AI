import React, { useEffect, useState } from 'react';
import { Alert, Button, Container, MenuItem, Stack, TextField, Typography } from '@mui/material';
import api, { getApiErrorMessage } from '../utils/api';

interface Repository { id: number; name: string }
interface Job { id: number; status: string; total_files: number; processed_files: number; error_message?: string }

const IngestionPage: React.FC = () => {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [repositoryId, setRepositoryId] = useState('');
  const [job, setJob] = useState<Job | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    api.get('/repositories').then((response) => setRepositories(response.data)).catch((err: unknown) =>
      setError(getApiErrorMessage(err, 'Unable to load repositories')));
  }, []);

  useEffect(() => {
    if (!job || ['completed', 'failed'].includes(job.status)) return;
    const timer = window.setInterval(async () => {
      try {
        const response = await api.get(`/ingestion/${job.id}`);
        setJob(response.data);
      } catch (err: unknown) {
        setError(getApiErrorMessage(err, 'Unable to refresh ingestion status'));
      }
    }, 2000);
    return () => window.clearInterval(timer);
  }, [job]);

  const start = async () => {
    setError(null);
    setStarting(true);
    try {
      const response = await api.post('/ingestion/start', { repository_id: Number(repositoryId) });
      setJob(response.data);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Unable to start ingestion'));
    } finally {
      setStarting(false);
    }
  };

  const jobInProgress = job !== null && ['pending', 'processing'].includes(job.status);

  return (
    <Container>
      <Typography variant="h5" gutterBottom>Repository ingestion</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={3}>
        <TextField select label="Repository" value={repositoryId}
          onChange={(event) => setRepositoryId(event.target.value)} sx={{ minWidth: 240 }}>
          {repositories.map((repository) => (
            <MenuItem key={repository.id} value={repository.id}>{repository.name}</MenuItem>
          ))}
        </TextField>
        <Button variant="contained" disabled={!repositoryId || starting || jobInProgress} onClick={() => void start()}>
          {starting ? 'Starting...' : 'Start ingestion'}
        </Button>
      </Stack>
      {job && (
        <Alert severity={job.status === 'failed' ? 'error' : job.status === 'completed' ? 'success' : 'info'}>
          <Typography>Status: {job.status}</Typography>
          <Typography>Files: {job.processed_files} / {job.total_files}</Typography>
          {job.error_message && <Typography>{job.error_message}</Typography>}
        </Alert>
      )}
    </Container>
  );
};

export default IngestionPage;
