import React from 'react';
import { Container, Card, CardContent, Typography } from '@mui/material';

const ConversationsPage: React.FC = () => (
  <Container>
    <Card>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          Conversations
        </Typography>
        <Typography>Placeholder – list conversations from backend.</Typography>
      </CardContent>
    </Card>
  </Container>
);

export default ConversationsPage;
