import React, { useEffect, useState } from 'react';
import {
  Alert, Box, Button, Container, MenuItem, Stack, TextField, Typography,
} from '@mui/material';
import api, { getApiErrorMessage } from '../utils/api';

interface Repository { id: number; name: string }
interface Conversation { id: number; title: string; repository_id: number; message_count: number }
interface Message { id: number; role: 'user' | 'assistant'; content: string }

const ConversationsPage: React.FC = () => {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<number | ''>('');
  const [repositoryId, setRepositoryId] = useState('');
  const [title, setTitle] = useState('New conversation');
  const [messages, setMessages] = useState<Message[]>([]);
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);

  const loadConversations = async () => {
    try {
      const response = await api.get('/conversations');
      setConversations(response.data);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Unable to load conversations'));
    }
  };

  useEffect(() => {
    void loadConversations();
    api.get('/repositories').then((response) => setRepositories(response.data)).catch((err: unknown) =>
      setError(getApiErrorMessage(err, 'Unable to load repositories')));
  }, []);

  const createConversation = async () => {
    try {
      await api.post('/conversations', { repository_id: Number(repositoryId), title });
      await loadConversations();
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Unable to create conversation'));
    }
  };

  const openConversation = async (id: number) => {
    setSelectedId(id);
    try {
      const response = await api.get(`/conversations/${id}`);
      setMessages(response.data.messages || []);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Unable to open conversation'));
    }
  };

  const sendMessage = async () => {
    if (selectedId === '') return;
    try {
      const response = await api.post(`/conversations/${selectedId}/messages`, { content });
      setMessages((current) => [...current, response.data.user_message, response.data.assistant_message]);
      setContent('');
      await loadConversations();
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Unable to send message'));
    }
  };

  const deleteConversation = async () => {
    if (selectedId === '') return;
    try {
      await api.delete(`/conversations/${selectedId}`);
      setSelectedId('');
      setMessages([]);
      await loadConversations();
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Unable to delete conversation'));
    }
  };

  return (
    <Container>
      <Typography variant="h5" gutterBottom>Conversations</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <Box sx={{ minWidth: 260 }}>
          <Stack spacing={1}>
            <TextField select label="Repository" value={repositoryId}
              onChange={(event) => setRepositoryId(event.target.value)}>
              {repositories.map((repository) => (
                <MenuItem key={repository.id} value={repository.id}>{repository.name}</MenuItem>
              ))}
            </TextField>
            <TextField label="Title" value={title} onChange={(event) => setTitle(event.target.value)} />
            <Button variant="contained" disabled={!repositoryId} onClick={() => void createConversation()}>
              New conversation
            </Button>
            {conversations.map((conversation) => (
              <Button key={conversation.id} variant={selectedId === conversation.id ? 'contained' : 'outlined'}
                onClick={() => void openConversation(conversation.id)}>
                {conversation.title} ({conversation.message_count})
              </Button>
            ))}
          </Stack>
        </Box>
        <Box sx={{ flex: 1 }}>
          {selectedId !== '' && (
            <Stack spacing={2}>
              <Box sx={{ maxHeight: 420, overflow: 'auto' }}>
                {messages.map((message) => (
                  <Alert key={message.id} severity={message.role === 'assistant' ? 'success' : 'info'} sx={{ mb: 1 }}>
                    <Typography sx={{ whiteSpace: 'pre-wrap' }}>{message.content}</Typography>
                  </Alert>
                ))}
              </Box>
              <TextField label="Message" multiline minRows={3} value={content}
                onChange={(event) => setContent(event.target.value)} />
              <Stack direction="row" spacing={1}>
                <Button variant="contained" disabled={!content} onClick={() => void sendMessage()}>Send</Button>
                <Button color="error" onClick={() => void deleteConversation()}>Delete</Button>
              </Stack>
            </Stack>
          )}
        </Box>
      </Stack>
    </Container>
  );
};

export default ConversationsPage;
