export const Tags = {
  smoke: '@smoke',
  regression: '@regression',
  auth: '@auth',
  dashboard: '@dashboard',
  projects: '@projects',
  permissions: '@permissions',
  wizard: '@wizard',
  api: '@api',
  negative: '@negative',
  fileUpload: '@file-upload',
  accessibility: '@a11y',
} as const;

export type Tag = (typeof Tags)[keyof typeof Tags];
