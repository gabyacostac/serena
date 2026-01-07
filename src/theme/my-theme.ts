import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

export const MyTheme = definePreset(Aura, {
  primitive: {
    // Severity: primary
    primary: {},
    // Severity: secondary (100) and contrast (950)
    surface: {},
    // Severity: success
    green: {},
    // Severity: info
    sky: {},
    // Severity: warn
    orange: {},
    // Severity: danger
    red: {},
    // Severity: contrast
  },
  semantic: {
    primary: {
      50: '{teal.50}',
      100: '{teal.100}',
      200: '{teal.200}',
      300: '{teal.300}',
      400: '{teal.400}',
      500: '{teal.700}',
      600: '{teal.600}',
      700: '{teal.700}',
      800: '{teal.800}',
      900: '{teal.900}',
      950: '{teal.950}',
    },
  },
});
