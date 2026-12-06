/** @type {import('next').NextConfig} */
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig = {
	output: 'standalone',

	reactStrictMode: false,

	typescript: {
		ignoreBuildErrors: true,
	},

	images: {
		unoptimized: true,
	},

	webpack: (config) => {
		// prevent large cache serialization in low-memory environments
		config.cache = false;
		return config;
	},
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);