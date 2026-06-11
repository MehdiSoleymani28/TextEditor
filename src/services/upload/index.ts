import type { UploadResponse } from '@/types/editor'

export async function uploadImage(file: File): Promise<UploadResponse> {
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch('/api/upload?XTransformPort=3000', {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    throw new Error('Upload failed')
  }

  return response.json()
}

export async function uploadVideo(file: File): Promise<UploadResponse> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('type', 'video')

  const response = await fetch('/api/upload?XTransformPort=3000', {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    throw new Error('Upload failed')
  }

  return response.json()
}

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  const maxSize = 10 * 1024 * 1024 // 10MB
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']

  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'فرمت فایل پشتیبانی نمی‌شود' }
  }

  if (file.size > maxSize) {
    return { valid: false, error: 'حجم فایل نباید بیشتر از ۱۰ مگابایت باشد' }
  }

  return { valid: true }
}

export function validateVideoFile(file: File): { valid: boolean; error?: string } {
  const maxSize = 100 * 1024 * 1024 // 100MB
  const allowedTypes = ['video/mp4', 'video/webm', 'video/ogg']

  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'فرمت ویدئو پشتیبانی نمی‌شود' }
  }

  if (file.size > maxSize) {
    return { valid: false, error: 'حجم ویدئو نباید بیشتر از ۱۰۰ مگابایت باشد' }
  }

  return { valid: true }
}
