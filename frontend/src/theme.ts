// Custom MUI theme: black‑white (dark mode) with optional light mode toggle
import { createTheme } from '@mui/material/styles';
import { grey, blue } from '@mui/material/colors';

// You can change `mode` to 'light' for a white background theme.
export const theme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#000000', // black background
      paper: '#111111',
    },
    text: {
      primary: '#ffffff', // white text
    },
    primary: {
      main: grey[900], // near‑black primary color
    },
    secondary: {
      main: grey[100], // near‑white secondary color
    },
  },
  components: {
    // Example: remove button uppercase transformation
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },
  },
});
