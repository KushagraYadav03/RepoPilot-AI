import React from 'react';
import { Container, Typography, Card, CardContent } from '@mui/material';

const SandboxPage: React.FC = () => {
  return (
    <Container>
      <Card>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            Sandbox
          </Typography>
          <Typography>
            This page will call the backend sandbox endpoint. Implement UI similar to the original demo.
          </Typography>
        </CardContent>
      </Card>
    </Container>
  );
};

export default SandboxPage;
