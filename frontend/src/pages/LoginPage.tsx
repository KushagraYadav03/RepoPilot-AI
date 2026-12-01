import React, { useState } from 'react';
import { Container, TextField, Button, Typography, Box } from '@mui/material';
import api, { getApiErrorMessage } from '../utils/api';
import { useAuth } from '../auth/AuthContext';
import { useNavigate } from 'react-router-dom';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [error, setError] = useState<string | null>(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (mode === 'register') {
        await api.post('/register', { name, email, password });
        setMode('login');
        setError(null);
        return;
      }
      const response = await api.post('/login', { email, password });
      login(response.data.access_token);
      navigate('/');
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, mode === 'register' ? 'Unable to create account' : 'Login failed'));
    }
  };

  return (
    <Container maxWidth="sm">
      <Box mt={8}>
        <Typography variant="h5" gutterBottom>
          {mode === 'login' ? 'Login' : 'Register'}
        </Typography>
        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <TextField
              label="Name"
              fullWidth
              margin="normal"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}
          <TextField
            label="Email"
            type="email"
            fullWidth
            margin="normal"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <TextField
            label="Password"
            type="password"
            fullWidth
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && (
            <Typography color="error" variant="body2">
              {error}
            </Typography>
          )}
          <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2 }}>
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </Button>
          <Button fullWidth sx={{ mt: 1 }} onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Create an account' : 'Already have an account'}
          </Button>
        </form>
      </Box>
    </Container>
  );
};

export default LoginPage;
