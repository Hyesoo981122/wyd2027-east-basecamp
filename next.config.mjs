const isGithubPages = process.env.GITHUB_PAGES === 'true';
const repoBasePath = process.env.GITHUB_PAGES_BASE_PATH || '/wyd-2027';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_BASE_PATH: isGithubPages ? repoBasePath : '',
    NEXT_PUBLIC_STATIC_MODE: isGithubPages ? 'true' : 'false',
  },
  ...(isGithubPages
    ? {
        output: 'export',
        basePath: repoBasePath,
        assetPrefix: `${repoBasePath}/`,
        trailingSlash: true,
        images: {
          unoptimized: true,
        },
      }
    : {
        experimental: {
          serverComponentsExternalPackages: ['@netlify/blobs'],
        },
      }),
};

export default nextConfig;
