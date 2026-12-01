import React, { useEffect, useState } from 'react';
import { Alert, Box, Button, Container, MenuItem, Stack, TextField, Typography } from '@mui/material';
import api, { getApiErrorMessage } from '../utils/api';

interface Repository { id: number; name: string }
interface Source { file_path?: string; symbol_name?: string; start_line?: number; end_line?: number; score?: number }

const ChatPage: React.FC = () => {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [repositoryId, setRepositoryId] = useState('');
  const [query, setQuery] = useState('');
  const [answer, setAnswer] = useState('');
  const [sources, setSources] = useState<Source[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);

  useEffect(() => {
    api.get('/repositories').then((response) => setRepositories(response.data)).catch((err: unknown) =>
      setError(getApiErrorMessage(err, 'Unable to load repositories')));
  }, []);

  const ask = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post(`/repositories/${Number(repositoryId)}/chat`, { query, limit: 5 });
      setAnswer(response.data.answer);
      setSources(response.data.sources || []);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Unable to answer repository question'));
    } finally {
      setLoading(false);
    }
  };

  const search = async () => {
    setError(null);
    try {
      const response = await api.post(`/repositories/${Number(repositoryId)}/search`, {
        query: searchQuery,
        limit: 10,
      });
      setSearchResults(response.data);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Unable to search repository'));
    }
  };

  return (
    <Container>
      <Typography variant="h5" gutterBottom>Repository chat</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Stack spacing={2}>
        <TextField select label="Repository" value={repositoryId}
          onChange={(event) => setRepositoryId(event.target.value)}>
          {repositories.map((repository) => (
            <MenuItem key={repository.id} value={repository.id}>{repository.name}</MenuItem>
          ))}
        </TextField>
        <TextField label="Question" multiline minRows={3} value={query}
          onChange={(event) => setQuery(event.target.value)} />
        <Button variant="contained" disabled={!repositoryId || !query || loading}
          onClick={() => void ask()} sx={{ alignSelf: 'flex-start' }}>
          {loading ? 'Thinking...' : 'Ask'}
        </Button>
        {answer && (
          <Box>
            <Typography variant="h6">Answer</Typography>
            <Typography sx={{ whiteSpace: 'pre-wrap' }}>{answer}</Typography>
            {sources.length > 0 && (
              <Box mt={2}>
                <Typography variant="h6">Sources</Typography>
                {sources.map((source, index) => (
                  <Typography key={index} variant="body2">
                    {source.file_path || 'Unknown file'}
                    {source.start_line ? `:${source.start_line}-${source.end_line || source.start_line}` : ''}
                    {source.symbol_name ? ` (${source.symbol_name})` : ''}
                  </Typography>
                ))}
              </Box>
            )}
            <Box>
              <Typography variant="h6">Semantic code search</Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} mt={1}>
                <TextField fullWidth label="Search code" value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)} />
                <Button variant="outlined" disabled={!repositoryId || !searchQuery}
                  onClick={() => void search()}>Search</Button>
              </Stack>
              {searchResults.map((result) => (
                <Alert key={result.id} sx={{ mt: 1 }}>
                  <Typography variant="body2">
                    {result.file_path || 'Unknown file'}
                    {result.start_line ? `:${result.start_line}-${result.end_line || result.start_line}` : ''}
                  </Typography>
                  {result.symbol_name && <Typography variant="caption">{result.symbol_name}</Typography>}
                  {result.content && <Typography sx={{ whiteSpace: 'pre-wrap', mt: 1 }}>{result.content}</Typography>}
                </Alert>
              ))}
            </Box>
          </Box>
        )}
      </Stack>
    </Container>
  );
};

export default ChatPage;
