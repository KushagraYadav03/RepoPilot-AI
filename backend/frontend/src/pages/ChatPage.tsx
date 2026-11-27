import React from 'react';
import { Container, Card, CardContent, Typography } from '@mui/material';

const ChatPage: React.FC = () => (
  <Container>
    <Card>
      <CardContent>
        <Typography variant="h5" gutterBottom>Chat</Typography>
        <Typography>Chat UI placeholder – integrate with /chat endpoint.</Typography>
      </CardContent>
    </Card>
  </Container>
);

export default ChatPage;
