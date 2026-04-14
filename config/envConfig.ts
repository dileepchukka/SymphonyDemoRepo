// type Environment = 'qa' | 'uat';

// type EnvConfigType = {
//   baseURL: string;
//   // add more later if needed
//   // apiURL?: string;
// };

// const envConfig: Record<Environment, EnvConfigType> = {
//   qa: {
//     baseURL: 'https://opensource-demo.orangehrmlive.com'
//   },
//   uat: {
//     baseURL: 'https://opensource-demo.orangehrmlive.com'
//   }
// };

// export function getEnvConfig(): EnvConfigType {
//   const env = process.env.ENV || 'qa';

//   // ✅ validation (important)
//   if (!Object.keys(envConfig).includes(env)) {
//     throw new Error(
//       `Invalid ENV: "${env}". Allowed values: ${Object.keys(envConfig).join(', ')}`
//     );
//   }

//   return envConfig[env as Environment];
// }