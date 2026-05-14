import { customAlphabet } from 'nanoid'

// 12-char alphanumeric · 避免特殊字符在 URL/log 转义
const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

export const generateTraceId = customAlphabet(alphabet, 12)
