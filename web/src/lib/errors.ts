export function getErrorMessage(error: unknown) {
  if (!error) return '未知错误'
  if (typeof error === 'string') return error
  if (typeof error === 'object' && 'message' in error) {
    const msg = (error as any).message
    if (typeof msg === 'string' && msg.trim() !== '') return msg
  }
  return '请求失败'
}

