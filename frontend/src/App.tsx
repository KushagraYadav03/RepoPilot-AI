import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { CssBaseline, Container, Box } from '@mui/material';
import NavBar from './components/NavBar';
import Dashboard from './pages/Dashboard';
import SandboxPage from './pages/SandboxPage';
import LoginPage from './pages/LoginPage';
import RepositoriesPage from './pages/RepositoriesPage';
import IngestionPage from './pages/IngestionPage';
import ChatPage from './pages/ChatPage';
import ConversationsPage from './pages/ConversationsPage';
import ReviewsPage from './pages/ReviewsPage';
import TestGenerationPage from './pages/TestGenerationPage';
import WorkflowsPage from './pages/WorkflowsPage';
import { useAuth } from './auth/AuthContext';

const App: React.FC = () => {
  const { token } = useAuth();

  const PrivateRoute = ({ children }: { children: JSX.Element }) =>
    token ? children : <Navigate to="/login" replace />;

  return (
    <React.Fragment>
      <CssBaseline />
      <NavBar />
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Box>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/sandbox"
              element={
                <PrivateRoute>
                  <SandboxPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/repositories"
              element={
                <PrivateRoute>
                  <RepositoriesPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/ingestion"
              element={
                <PrivateRoute>
                  <IngestionPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/chat"
              element={
                <PrivateRoute>
                  <ChatPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/conversations"
              element={
                <PrivateRoute>
                  <ConversationsPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/reviews"
              element={
                <PrivateRoute>
                  <ReviewsPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/tests"
              element={
                <PrivateRoute>
                  <TestGenerationPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/workflows"
              element={
                <PrivateRoute>
                  <WorkflowsPage />
                </PrivateRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Box>
      </Container>
    </React.Fragment>
  );
};

export default App;