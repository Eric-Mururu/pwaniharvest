const UPLOAD = '/image/upload/'

export function cloudinaryImage(url, width) {
  if (!url?.includes('res.cloudinary.com') || !url.includes(UPLOAD)) {
    return url
  }
  return url.replace(UPLOAD, `${UPLOAD}f_auto,q_auto,c_limit,w_${width}/`)
}

export function cloudinarySrcSet(url) {
  if (!url?.includes('res.cloudinary.com')) return undefined
  return [400, 600, 900]
    .map((width) => `${cloudinaryImage(url, width)} ${width}w`)
    .join(', ')
}