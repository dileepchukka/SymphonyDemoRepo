export function getUser(tag: string) {
  const env = (process.env.ENV || 'qa').toUpperCase();
  const key = tag.replace('@', '');

  const email = process.env[`${key}_EMAIL`];
  const password = process.env[`${key}_PASSWORD`];

  if (!email || !password) {
    throw new Error(`Missing credentials for ${key}`);
  }

  const role = key.toLowerCase().includes('admin') ? 'admin' : 'member';

  return { email, password, role };
}