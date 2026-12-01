import React, { useEffect, useState } from 'react';
import { Alert, Button, Container, MenuItem, Stack, TextField, Typography } from '@mui/material';
import api, { getApiErrorMessage } from '../utils/api';

const isTerminalWorkflowState = (workflow: any): boolean => {
  const statuses = workflow?.node_statuses ?? {};
  return Boolean(
    workflow?.error
    || statuses.report === 'success'
    || Object.values(statuses).includes('failure'),
  );
};

const WorkflowsPage: React.FC = () => {
  const [workflowId, setWorkflowId] = useState('');
  const [state, setState] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [repositories, setRepositories] = useState<any[]>([]);
  const [repositoryId, setRepositoryId] = useState('');
  const [diffType, setDiffType] = useState('pull_request');
  const [identifier, setIdentifier] = useState('');
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    api.get('/repositories').then((response) => setRepositories(response.data)).catch((err: unknown) =>
      setError(getApiErrorMessage(err, 'Unable to load repositories')));
  }, []);

  const refresh = async (id: string) => {
    try {
      const response = await api.get(`/workflows/${id}`);
      setState(response.data);
      setError(null);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Unable to load workflow'));
    }
  };

  const start = async () => {
    setStarting(true);
    setError(null);
    setWorkflowId('');
    setState(null);
    try {
      const response = await api.post('/workflows', {
        repository_id: Number(repositoryId),
        diff_type: diffType,
        identifier,
      });
      setWorkflowId(response.data.workflow_id);
      await refresh(response.data.workflow_id);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Unable to start workflow'));
    } finally {
      setStarting(false);
    }
  };

  useEffect(() => {
    if (!workflowId || isTerminalWorkflowState(state)) return;
    const timer = window.setInterval(() => { void refresh(workflowId); }, 2000);
    return () => window.clearInterval(timer);
  }, [workflowId, state]);

  const approve = async (approved: boolean) => {
    if (!workflowId) return;
    try {
      await api.patch(`/workflows/${workflowId}/approval`, { approved });
      await refresh(workflowId);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Unable to submit approval'));
    }
  };

  return (
    <Container>
      <Typography variant="h5" gutterBottom>LangGraph workflows</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Stack spacing={2}>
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
        <Button variant="contained" disabled={!repositoryId || !identifier || starting}
          onClick={() => void start()} sx={{ alignSelf: 'flex-start' }}>
          {starting ? 'Starting...' : 'Start workflow'}
        </Button>
        {workflowId && <Typography>Workflow ID: {workflowId}</Typography>}
        {state && (
          <Alert severity={state.error ? 'error' : 'info'}>
            <Typography>Error: {state.error || 'None'}</Typography>
            <Typography>Statuses: {JSON.stringify(state.node_statuses)}</Typography>
            {state.approved !== null && <Typography>Approved: {String(state.approved)}</Typography>}
          </Alert>
        )}
        {workflowId && state?.node_statuses?.approval === 'awaiting_approval' && (
          <Stack direction="row" spacing={1}>
            <Button onClick={() => void approve(true)}>Approve</Button>
            <Button color="error" onClick={() => void approve(false)}>Reject</Button>
          </Stack>
        )}
      </Stack>
    </Container>
  );
};

export default WorkflowsPage;
