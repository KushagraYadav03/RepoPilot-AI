import React from 'react';
import { Container, Card, CardContent, Typography } from '@mui/material';

const IngestionPage: React.FC = () => (
  <Container>
    <Card>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          Ingestion
        </Typography>
        <Typography>TODO: trigger and monitor ingestion jobs.</Typography>
      </CardContent>
    </Card>
  </Container>
);

export default IngestionPage;
