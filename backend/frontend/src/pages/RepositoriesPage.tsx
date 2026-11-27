import React from 'react';
import { Container, Card, CardContent, Typography } from '@mui/material';

const RepositoriesPage: React.FC = () => (
  <Container>
    <Card>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          Repositories
        </Typography>
        <Typography>TODO: list, create, delete repositories.</Typography>
      </CardContent>
    </Card>
  </Container>
);

export default RepositoriesPage;
