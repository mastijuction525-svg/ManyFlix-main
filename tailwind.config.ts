import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: {
				DEFAULT: 'clamp(16px, 4vw, 56px)',
			},
			screens: {
				sm: '640px',
				md: '768px',
				lg: '1024px',
				xl: '1280px',
				'2xl': '1560px',
			}
		},
		screens: {
			'xs': '475px',
			'sm': '640px',
			'md': '768px',
			'lg': '1024px',
			'xl': '1280px',
			'2xl': '1400px',
			'3xl': '1600px',
			'4k': '2560px',
		},
		extend: {
			spacing: {
				'safe-top': 'env(safe-area-inset-top, 0px)',
				'safe-bottom': 'env(safe-area-inset-bottom, 0px)',
				'safe-left': 'env(safe-area-inset-left, 0px)',
				'safe-right': 'env(safe-area-inset-right, 0px)',
				'bottom-nav': 'calc(4rem + env(safe-area-inset-bottom, 0px))',
				'nav-offset': 'calc(var(--nav-height) + env(safe-area-inset-top, 0px))',
			},
			height: {
				dvh: '100dvh',
				svh: '100svh',
				'nav-offset': 'calc(var(--nav-height) + env(safe-area-inset-top, 0px))',
				'bottom-nav': 'calc(4rem + env(safe-area-inset-bottom, 0px))',
			},
			minHeight: {
				dvh: '100dvh',
				svh: '100svh',
				'content-dvh': 'calc(100dvh - var(--nav-height) - env(safe-area-inset-top, 0px))',
			},
			fontFamily: {
				sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
				display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
				'netflix': ['Inter', 'system-ui', 'Helvetica Neue', 'Arial', 'sans-serif'],
				'bebas': ['Manrope', 'Impact', 'Arial Black', 'sans-serif'],
			},
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				},
				netflix: {
					red: 'hsl(var(--netflix-red))',
					dark: 'hsl(var(--netflix-dark))',
					gray: 'hsl(var(--netflix-gray))',
					'light-gray': 'hsl(var(--netflix-light-gray))'
				},
				/* MANYFLIX cinematic design tokens */
				cinema: {
					base: '#08090C',
					surface: '#101319',
					card: '#171B23',
					raised: '#202630',
					line: 'rgba(255,255,255,0.08)',
					ink: '#F5F5F7',
					subtle: '#A8ADB8',
					red: '#F2304B',
					'red-deep': '#B0122C',
					'red-soft': 'rgba(242,48,75,0.14)',
					gold: '#F5C451',
					amber: '#E8B763',
					'amber-deep': '#C98F3A',
					'amber-soft': 'rgba(232,183,99,0.14)',
					emerald: '#46D369',
				},
			},
			backgroundImage: {
				'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
				'cinema-red': 'linear-gradient(135deg, #FF5468 0%, #F2304B 45%, #B0122C 100%)',
				'cinema-amber': 'linear-gradient(135deg, #F5D491 0%, #E8B763 45%, #C98F3A 100%)',
				'cinema-glass': 'linear-gradient(180deg, rgba(23,27,35,0.82) 0%, rgba(16,19,25,0.9) 100%)',
				'cinema-sheen': 'linear-gradient(120deg, transparent 20%, rgba(255,255,255,0.08) 50%, transparent 80%)',
			},
			boxShadow: {
				'glow-red': '0 10px 40px -10px rgba(242,48,75,0.55)',
				'cinema-card': '0 24px 60px -24px rgba(0,0,0,0.85)',
				'cinema-pop': '0 30px 80px -20px rgba(0,0,0,0.92)',
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)',
				'2xl': 'calc(var(--radius) + 6px)',
			},
			keyframes: {
				'accordion-down': {
					from: { height: '0' },
					to: { height: 'var(--radix-accordion-content-height)' }
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: '0' }
				},
				'fade-in': {
					'0%': { opacity: '0', transform: 'translateY(20px)' },
					'100%': { opacity: '1', transform: 'translateY(0)' }
				},
				'slide-in': {
					'0%': { opacity: '0', transform: 'translateX(-30px)' },
					'100%': { opacity: '1', transform: 'translateX(0)' }
				},
				'scale-in': {
					'0%': { opacity: '0', transform: 'scale(0.9)' },
					'100%': { opacity: '1', transform: 'scale(1)' }
				},
				'shimmer': {
					'0%': { backgroundPosition: '-400px 0' },
					'100%': { backgroundPosition: '400px 0' }
				},
				'kenburns': {
					'0%': { transform: 'scale(1.04) translate3d(0,0,0)' },
					'100%': { transform: 'scale(1.12) translate3d(-1%, -1%, 0)' }
				},
				'rise': {
					'0%': { opacity: '0', transform: 'translateY(18px)' },
					'100%': { opacity: '1', transform: 'translateY(0)' }
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'fade-in': 'fade-in 0.6s ease-out',
				'slide-in': 'slide-in 0.5s ease-out',
				'scale-in': 'scale-in 0.4s ease-out',
				'shimmer': 'shimmer 1.8s linear infinite',
				'kenburns': 'kenburns 14s ease-out both',
				'rise': 'rise 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
