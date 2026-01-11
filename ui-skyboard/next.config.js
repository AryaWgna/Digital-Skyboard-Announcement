/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    images: {
        domains: ['upload.wikimedia.org', 'localhost'],
        unoptimized: true,
    },
    async rewrites() {
        return [
            {
                source: '/api/:path*',
                destination: 'http://nginx_api_skyboard:80/api/:path*',
            },
        ];
    },
};

module.exports = nextConfig;
