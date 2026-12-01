import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const NavBar: React.FC = () => {
  const { token, logout } = useAuth();
  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          RepoPilot AI
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button component={RouterLink} to="/" color="inherit">
            Dashboard
          </Button>
          <Button component={RouterLink} to="/sandbox" color="inherit">
            Sandbox
          </Button>
          <Button component={RouterLink} to="/repositories" color="inherit">
            Repos
          </Button>
          <Button component={RouterLink} to="/ingestion" color="inherit">
            Ingestion
          </Button>
          <Button component={RouterLink} to="/chat" color="inherit">
            Chat
          </Button>
          <Button component={RouterLink} to="/conversations" color="inherit">
            Conversations
          </Button>
          <Button component={RouterLink} to="/reviews" color="inherit">
            Reviews
          </Button>
          <Button component={RouterLink} to="/tests" color="inherit">
            Tests
          </Button>
          <Button component={RouterLink} to="/workflows" color="inherit">
            Workflows
          </Button>
          {token ? (
            <Button onClick={logout} color="inherit">
              Logout
            </Button>
          ) : (
            <Button component={RouterLink} to="/login" color="inherit">
              Login
            </Button>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default NavBar;
