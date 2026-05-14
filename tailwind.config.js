/**
 * Tailwind 配置 - 映射 DESIGN.md §2 Token
 * 所有色值/字号/间距必须经此映射, 禁止 hardcode
 * 详见 CLAUDE.md §4
 */
export default {
    content: ['./index.html', './src/**/*.{vue,ts}'],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                // §2.1 Primitive
                purple: {
                    30: 'rgba(167,139,250,0.15)',
                    40: 'rgba(167,139,250,0.06)',
                    50: '#a78bfa',
                    60: '#7c3aed',
                },
                gold: {
                    50: '#d4af37',
                    60: '#b45309',
                },
                green: {
                    40: '#a7f3d0',
                    50: '#10b981',
                    60: '#059669',
                },
                blue: {
                    50: '#6366f1',
                },
                orange: {
                    50: '#f59e0b',
                },
                fg: {
                    20: '#3a3f54',
                    40: '#555d78',
                    60: '#8890a8',
                    80: '#c4c8d8',
                    100: '#eef0f6',
                },
                bg: {
                    0: '#0a0c1a',
                    10: '#0e101e',
                    20: '#141629',
                },
                // §2.2 Semantic
                brand: {
                    primary: '#a78bfa',
                    'primary-deep': '#7c3aed',
                },
                status: {
                    ai: '#a78bfa',
                    'high-potential': '#d4af37',
                    generating: '#d4af37',
                    completed: '#10b981',
                    warning: '#f59e0b',
                },
            },
            fontFamily: {
                sans: [
                    'Plus Jakarta Sans',
                    '-apple-system',
                    'PingFang SC',
                    'Noto Sans SC',
                    'sans-serif',
                ],
            },
            fontSize: {
                7: ['7px', '10px'],
                8: ['8px', '12px'],
                9: ['9px', '12px'],
                10: ['10px', '14px'],
                11: ['11px', '16px'],
                12: ['12px', '16px'],
                13: ['13px', '18px'],
                14: ['14px', '20px'],
                20: ['20px', '28px'],
                22: ['22px', '30px'],
                28: ['28px', '36px'],
            },
            borderRadius: {
                sm: '4px',
                md: '6px',
                lg: '8px',
                xl: '12px',
                '2xl': '16px',
            },
            spacing: {
                '1.5': '6px',
                '2.5': '10px',
            },
            boxShadow: {
                modal: '0 32px 80px rgba(0,0,0,0.5)',
                cta: '0 8px 32px rgba(124,58,237,0.3)',
                card: '0 4px 16px rgba(0,0,0,0.2)',
                tip: '0 12px 40px rgba(0,0,0,0.5)',
            },
            transitionDuration: {
                180: '180ms',
            },
            transitionTimingFunction: {
                out: 'cubic-bezier(0.16,1,0.3,1)',
            },
            backgroundImage: {
                'gradient-cta': 'linear-gradient(135deg, #7c3aed, #a78bfa)',
                'gradient-gen': 'linear-gradient(135deg, #059669, #10b981)',
                'gradient-shimmer': 'linear-gradient(90deg, #7c3aed, #a78bfa, #d4af37, #10b981)',
            },
            keyframes: {
                shimmer: {
                    '0%, 100%': { backgroundPosition: '0% 50%' },
                    '50%': { backgroundPosition: '100% 50%' },
                },
            },
            animation: {
                shimmer: 'shimmer 3s ease-in-out infinite',
            },
        },
    },
    plugins: [],
};
