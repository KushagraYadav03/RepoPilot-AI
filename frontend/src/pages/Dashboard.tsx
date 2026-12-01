import React from 'react';
import { Container, Typography, Card, CardContent } from '@mui/material';

const Dashboard: React.FC = () => {
  return (
    <Container>
      <Card>
        <CardContent>
          <Typography variant="h4" gutterBottom>
            Welcome to RepoPilot AI Dashboard
          </Typography>
          <Typography>
            Use the navigation bar to explore repositories, ingestion, chat, and more.
          </Typography>
        </CardContent>
      </Card>
    </Container>
  );
};

export default Dashboard;
