import React, { useEffect, useState } from 'react';
import {
  Alert, Box, Button, Card, CardContent, CircularProgress,
  Container, Dialog, DialogActions, DialogContent, DialogTitle,
  IconButton, Stack, TextField, Typography,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import RefreshIcon from '@mui/icons-material/Refresh';
import api, { getApiErrorMessage } from '../utils/api';

interface Repository {
  id: number;
  name: string;
  github_url: string;
  default_branch?: string;
  last_synced_at?: string;
}

interface IngestionJob {
  id: number;
  repository_id: number;
  status: string;
  total_files: number;
  processed_files: number;
  error_message?: string;
}

const RepositoriesPage: React.FC = () => {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [refreshJob, setRefreshJob] = useState<IngestionJob | null>(null);
  const [refreshingRepositoryId, setRefreshingRepositoryId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/repositories');
      setRepositories(response.data);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Unable to load repositories'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  useEffect(() => {
    if (!refreshJob || ['completed', 'failed'].includes(refreshJob.status)) return;
    const timer = window.setInterval(async () => {
      try {
        const response = await api.get<IngestionJob>(`/ingestion/${refreshJob.id}`);
        setRefreshJob(response.data);
        if (response.data.status === 'completed') void load();
      } catch (err: unknown) {
        setError(getApiErrorMessage(err, 'Unable to refresh ingestion status'));
      }
    }, 2000);
    return () => window.clearInterval(timer);
  }, [refreshJob]);

  const addRepository = async () => {
    setError(null);
    try {
      await api.post('/repositories', { name, github_url: githubUrl });
      setOpen(false);
      setName('');
      setGithubUrl('');
      await load();
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Unable to add repository'));
    }
  };

  const removeRepository = async (id: number) => {
    try {
      await api.delete(`/repositories/${id}`);
      await load();
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Unable to delete repository'));
    }
  };

  const refreshRepository = async (id: number) => {
    setError(null);
    setRefreshingRepositoryId(id);
    try {
      const response = await api.post<IngestionJob>(`/repositories/${id}/refresh`);
      setRefreshJob(response.data);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Unable to refresh repository'));
    } finally {
      setRefreshingRepositoryId(null);
    }
  };

  const refreshInProgress = refreshJob !== null
    && !['completed', 'failed'].includes(refreshJob.status);

  return (
    <Container>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5">Repositories</Typography>
        <Button variant="contained" onClick={() => setOpen(true)}>Add repository</Button>
      </Stack>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {refreshJob && (
        <Alert
          severity={refreshJob.status === 'failed' ? 'error' : refreshJob.status === 'completed' ? 'success' : 'info'}
          sx={{ mb: 2 }}
        >
          <Typography>
            Refresh status: {refreshJob.status} · Files: {refreshJob.processed_files} / {refreshJob.total_files}
          </Typography>
          {refreshJob.error_message && <Typography>{refreshJob.error_message}</Typography>}
        </Alert>
      )}
      {loading ? <CircularProgress /> : (
        <Stack spacing={2}>
          {repositories.length === 0 && <Alert severity="info">No repositories added yet.</Alert>}
          {repositories.map((repository) => (
            <Card key={repository.id}>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="h6">{repository.name}</Typography>
                    <Typography variant="body2" color="text.secondary">{repository.github_url}</Typography>
                    {repository.default_branch && (
                      <Typography variant="caption">Branch: {repository.default_branch}</Typography>
                    )}
                  </Box>
                  <Box>
                    <IconButton
                      aria-label="Refresh"
                      disabled={refreshingRepositoryId === repository.id || refreshInProgress}
                      onClick={() => void refreshRepository(repository.id)}
                    >
                      <RefreshIcon />
                    </IconButton>
                    <IconButton aria-label="Delete" onClick={() => void removeRepository(repository.id)}>
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>Add GitHub repository</DialogTitle>
        <DialogContent>
          <TextField autoFocus margin="dense" label="Name" fullWidth value={name}
            onChange={(event) => setName(event.target.value)} />
          <TextField margin="dense" label="GitHub URL" fullWidth value={githubUrl}
            onChange={(event) => setGithubUrl(event.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={() => void addRepository()} disabled={!name || !githubUrl}>Add</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default RepositoriesPage;
