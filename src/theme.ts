
import { createTheme } from '@mui/material/styles';

// Define the new color palette
const primaryColor = '#1f76bc'; // Lighter blue
const secondaryColor = '#0a3161'; // Darker blue

// Create a custom theme
const theme = createTheme({
  palette: {
    primary: {
      main: primaryColor,
    },
    secondary: {
      main: secondaryColor,
    },
    background: {
      default: '#FFFFFF', // Pure white background
      paper: '#FFFFFF',     // White for paper elements
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 700,
    },
    h5: {
      fontWeight: 600,
    },
    h6: {
        fontWeight: 600,
    }
  },
  // Custom properties for our design
  custom: {
    drawer: {
        // Gradient from darker to lighter blue
        background: `linear-gradient(180deg, ${secondaryColor} 0%, ${primaryColor} 100%)`,
        color: '#FFFFFF',
        iconColor: '#E0E0E0', 
      }
  }
});

// Extend the Theme interface to include our custom properties for TypeScript support
declare module '@mui/material/styles' {
    interface Theme {
      custom: {
        drawer: {
          background: string;
          color: string;
          iconColor: string;
        };
      };
    }
    // allow configuration using `createTheme`
    interface ThemeOptions {
      custom?: {
        drawer?: {
            background?: string;
            color?: string;
            iconColor?: string;
        };
      };
    }
  }

export default theme;
