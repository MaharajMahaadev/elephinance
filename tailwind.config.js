/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // ===========================================
        // PRIMARY GREEN (Brand Color)
        // ===========================================
        primary: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e', // Main primary
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },

        // ===========================================
        // ACCENT PURPLE
        // ===========================================
        accent: {
          50: '#fdf4ff',
          100: '#fae8ff',
          200: '#f5d0fe',
          300: '#f0abfc',
          400: '#e879f9',
          500: '#d946ef', // Main accent
          600: '#c026d3',
          700: '#a21caf',
          800: '#86198f',
          900: '#701a75',
          950: '#4a044e',
        },

        // ===========================================
        // SEMANTIC COLORS
        // ===========================================
        success: {
          DEFAULT: '#22c55e',
          light: '#dcfce7',
          dark: '#15803d',
        },
        warning: {
          DEFAULT: '#f59e0b',
          light: '#fef3c7',
          dark: '#b45309',
        },
        error: {
          DEFAULT: '#ef4444',
          light: '#fee2e2',
          dark: '#b91c1c',
        },
        info: {
          DEFAULT: '#3b82f6',
          light: '#dbeafe',
          dark: '#1d4ed8',
        },

        // Financial semantics
        income: {
          DEFAULT: '#22c55e',
          light: '#dcfce7',
        },
        expense: {
          DEFAULT: '#ef4444',
          light: '#fee2e2',
        },

        // ===========================================
        // DARK THEME SURFACES
        // ===========================================
        dark: {
          bg: '#0f0f0f',
          'bg-secondary': '#141414',
          card: '#1a1a1a',
          'card-elevated': '#222222',
          'card-muted': '#252525',
          border: '#2a2a2a',
          'border-subtle': '#1f1f1f',
          'border-strong': '#3a3a3a',
          divider: '#2a2a2a',
          input: '#1a1a1a',
          'input-filled': '#252525',
          skeleton: '#2a2a2a',
          disabled: '#333333',
        },

        // ===========================================
        // LIGHT THEME SURFACES
        // ===========================================
        light: {
          bg: '#ffffff',
          'bg-secondary': '#fafafa',
          card: '#ffffff',
          'card-elevated': '#ffffff',
          'card-muted': '#f4f4f5',
          border: '#e4e4e7',
          'border-subtle': '#f4f4f5',
          'border-strong': '#d4d4d8',
          divider: '#e4e4e7',
          input: '#ffffff',
          'input-filled': '#f4f4f5',
          skeleton: '#e4e4e7',
          disabled: '#d4d4d8',
        },

        // ===========================================
        // TEXT COLORS
        // ===========================================
        'text-primary': '#111827',
        'text-secondary': '#4b5563',
        'text-muted': '#9ca3af',
        'text-inverse': '#ffffff',
        'text-on-primary': '#ffffff',

        'dark-text-primary': '#ffffff',
        'dark-text-secondary': '#a1a1aa',
        'dark-text-muted': '#71717a',
      },

      // ===========================================
      // SPACING (Extended scale)
      // ===========================================
      spacing: {
        '0.5': '2px',
        '1.5': '6px',
        '2.5': '10px',
        '3.5': '14px',
        '4.5': '18px',
        '13': '52px',
        '15': '60px',
        '18': '72px',
        '22': '88px',
        '26': '104px',
        '30': '120px',
        // Touch targets
        'touch-min': '44px',
        'touch-comfortable': '48px',
        'touch-large': '56px',
        // Component heights
        'button-sm': '32px',
        'button-md': '44px',
        'button-lg': '52px',
        'button-xl': '60px',
        'input-sm': '36px',
        'input-md': '48px',
        'input-lg': '56px',
        'list-item': '56px',
        'list-item-compact': '48px',
        'list-item-large': '72px',
        'header': '56px',
        'header-large': '64px',
        'tab-bar': '56px',
        'fab': '56px',
        'fab-small': '40px',
        'numpad-button': '72px',
      },

      // ===========================================
      // FONT SIZE
      // ===========================================
      fontSize: {
        '2xs': ['10px', { lineHeight: '14px' }],
        'xs': ['12px', { lineHeight: '16px' }],
        'sm': ['14px', { lineHeight: '20px' }],
        'base': ['16px', { lineHeight: '24px' }],
        'lg': ['18px', { lineHeight: '28px' }],
        'xl': ['20px', { lineHeight: '28px' }],
        '2xl': ['24px', { lineHeight: '32px' }],
        '3xl': ['28px', { lineHeight: '36px' }],
        '4xl': ['32px', { lineHeight: '40px' }],
        '5xl': ['40px', { lineHeight: '48px' }],
        '6xl': ['48px', { lineHeight: '56px' }],
        '7xl': ['64px', { lineHeight: '72px' }],
        // Currency special
        'currency': ['40px', { lineHeight: '1' }],
        'currency-lg': ['48px', { lineHeight: '1' }],
        'currency-xl': ['64px', { lineHeight: '1' }],
      },

      // ===========================================
      // BORDER RADIUS
      // ===========================================
      borderRadius: {
        'xs': '2px',
        'sm': '4px',
        'md': '8px',
        'lg': '12px',
        'xl': '16px',
        '2xl': '24px',
        '3xl': '32px',
        '4xl': '40px',
      },

      // ===========================================
      // BOX SHADOW (Android elevation style)
      // ===========================================
      boxShadow: {
        'sm': '0 1px 2px rgba(0, 0, 0, 0.05)',
        'DEFAULT': '0 2px 4px rgba(0, 0, 0, 0.08)',
        'md': '0 4px 8px rgba(0, 0, 0, 0.1)',
        'lg': '0 8px 16px rgba(0, 0, 0, 0.12)',
        'xl': '0 12px 24px rgba(0, 0, 0, 0.15)',
        '2xl': '0 16px 32px rgba(0, 0, 0, 0.2)',
        'card': '0 2px 8px rgba(0, 0, 0, 0.08)',
        'card-dark': '0 2px 8px rgba(0, 0, 0, 0.3)',
        'elevated': '0 4px 16px rgba(0, 0, 0, 0.12)',
        'elevated-dark': '0 4px 16px rgba(0, 0, 0, 0.4)',
        'fab': '0 4px 12px rgba(34, 197, 94, 0.4)',
        'fab-dark': '0 4px 12px rgba(34, 197, 94, 0.3)',
        'button': '0 2px 4px rgba(0, 0, 0, 0.1)',
        'inner': 'inset 0 2px 4px rgba(0, 0, 0, 0.06)',
      },

      // ===========================================
      // ANIMATION
      // ===========================================
      animation: {
        'fade-in': 'fadeIn 300ms ease-out',
        'fade-out': 'fadeOut 300ms ease-out',
        'slide-up': 'slideUp 300ms ease-out',
        'slide-down': 'slideDown 300ms ease-out',
        'slide-left': 'slideLeft 300ms ease-out',
        'slide-right': 'slideRight 300ms ease-out',
        'scale-in': 'scaleIn 200ms ease-out',
        'scale-out': 'scaleOut 200ms ease-out',
        'bounce-in': 'bounceIn 400ms cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'shimmer': 'shimmer 1.5s ease-in-out infinite',
        'spin-slow': 'spin 3s linear infinite',
      },

      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeOut: {
          '0%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideLeft: {
          '0%': { transform: 'translateX(20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideRight: {
          '0%': { transform: 'translateX(-20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        scaleOut: {
          '0%': { transform: 'scale(1)', opacity: '1' },
          '100%': { transform: 'scale(0.9)', opacity: '0' },
        },
        bounceIn: {
          '0%': { transform: 'scale(0.3)', opacity: '0' },
          '50%': { transform: 'scale(1.05)' },
          '70%': { transform: 'scale(0.9)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },

      // ===========================================
      // TRANSITION
      // ===========================================
      transitionDuration: {
        'instant': '0ms',
        'faster': '100ms',
        'fast': '150ms',
        'normal': '300ms',
        'slow': '500ms',
        'slower': '700ms',
      },

      // ===========================================
      // Z-INDEX
      // ===========================================
      zIndex: {
        'dropdown': '10',
        'sticky': '20',
        'fixed': '30',
        'overlay': '40',
        'modal': '50',
        'popover': '60',
        'toast': '70',
        'tooltip': '80',
        'max': '9999',
      },

      // ===========================================
      // FONT FAMILY
      // ===========================================
      fontFamily: {
        sans: ['System'],
        mono: ['monospace'],
      },

      // ===========================================
      // OPACITY
      // ===========================================
      opacity: {
        '15': '0.15',
        '35': '0.35',
        '85': '0.85',
      },

      // ===========================================
      // MIN/MAX WIDTH/HEIGHT
      // ===========================================
      minWidth: {
        'touch': '44px',
      },
      minHeight: {
        'touch': '44px',
      },
      maxWidth: {
        'card': '400px',
        'modal': '340px',
        'sheet': '500px',
      },
    },
  },
  plugins: [],
};
