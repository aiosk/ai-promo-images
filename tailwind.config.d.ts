/**
 * Tailwind 配置 - 映射 DESIGN.md §2 Token
 * 所有色值/字号/间距必须经此映射, 禁止 hardcode
 * 详见 CLAUDE.md §4
 */
declare const _default: {
    content: string[];
    darkMode: "class";
    theme: {
        extend: {
            colors: {
                purple: {
                    30: string;
                    40: string;
                    50: string;
                    60: string;
                };
                gold: {
                    50: string;
                    60: string;
                };
                green: {
                    40: string;
                    50: string;
                    60: string;
                };
                blue: {
                    50: string;
                };
                orange: {
                    50: string;
                };
                fg: {
                    20: string;
                    40: string;
                    60: string;
                    80: string;
                    100: string;
                };
                bg: {
                    0: string;
                    10: string;
                    20: string;
                };
                brand: {
                    primary: string;
                    'primary-deep': string;
                };
                status: {
                    ai: string;
                    'high-potential': string;
                    generating: string;
                    completed: string;
                    warning: string;
                };
            };
            fontFamily: {
                sans: [string, string, string, string, string];
            };
            fontSize: {
                7: [string, string];
                8: [string, string];
                9: [string, string];
                10: [string, string];
                11: [string, string];
                12: [string, string];
                13: [string, string];
                14: [string, string];
                20: [string, string];
                22: [string, string];
                28: [string, string];
            };
            borderRadius: {
                sm: string;
                md: string;
                lg: string;
                xl: string;
                '2xl': string;
            };
            spacing: {
                '1.5': string;
                '2.5': string;
            };
            boxShadow: {
                modal: string;
                cta: string;
                card: string;
                tip: string;
            };
            transitionDuration: {
                180: string;
            };
            transitionTimingFunction: {
                out: string;
            };
            backgroundImage: {
                'gradient-cta': string;
                'gradient-gen': string;
                'gradient-shimmer': string;
            };
            keyframes: {
                shimmer: {
                    '0%, 100%': {
                        backgroundPosition: string;
                    };
                    '50%': {
                        backgroundPosition: string;
                    };
                };
            };
            animation: {
                shimmer: string;
            };
        };
    };
    plugins: never[];
};
export default _default;
