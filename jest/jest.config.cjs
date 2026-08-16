const transform_client_path = require.resolve("./transform-client.cjs")
const transform_ssr_path = require.resolve("./transform-ssr.cjs")
const resolver_path = require.resolve("./resolver.cjs")

/** @type {import('@jest/types').Config.InitialOptions} */
const common_config = {
	rootDir: "../",
	globals: {"ts-jest": {useESM: true}},
	transformIgnorePatterns: ["node_modules/(?!solid-js.*|.*(?<=.[tj]sx))$"],
	/*
	to support NodeNext module imports
	https://stackoverflow.com/questions/73735202/typescript-jest-imports-with-js-extension-cause-error-cannot-find-module
	*/
	moduleNameMapper: {
		"^(solid-js/web)$": "<rootDir>/node_modules/.pnpm/@solidjs+web@2.0.0-rc.0_solid-js@2.0.0-rc.0/node_modules/@solidjs/web/dist/web.cjs",
		"^@solidjs/web$": "<rootDir>/node_modules/.pnpm/@solidjs+web@2.0.0-rc.0_solid-js@2.0.0-rc.0/node_modules/@solidjs/web/dist/web.cjs",
		"^(solid-js)$": "<rootDir>/node_modules/.pnpm/solid-js@2.0.0-rc.0/node_modules/solid-js/dist/solid.cjs",
		"(.+)\\.js": "$1",
		"(.+)\\.jsx": "$1",
	},
	extensionsToTreatAsEsm: [".ts", ".tsx"],
}

/** @type {import('@jest/types').Config.InitialOptions} */
const client_config = {
	...common_config,
	testEnvironment: "jsdom",
	// Solid 2.0 splits @solidjs/web into server/client builds via export
	// conditions. jsdom tests must resolve the browser (client) build, not the
	// default "server" condition that jest would otherwise pick.
	testEnvironmentOptions: {
		customExportConditions: ["browser", "import"],
	},
	testMatch: ["<rootDir>/test/**/*.test.(js|ts)?(x)"],
	testPathIgnorePatterns: ["/node_modules/", "ssr"],
	setupFilesAfterEnv: ["<rootDir>/test/waapi-polyfill.js"],
	/* uses a webpack style resolver, the default one has many issues. */
	resolver: resolver_path,
	/* transform ts and tsx files */
	transform: {
		"\\.[jt]sx$": transform_client_path,
		"\\.[jt]s$": transform_client_path,
	},
}

/** @type {import('@jest/types').Config.InitialOptions} */
const server_config = {
	...common_config,
	// avoid loading jsdom.
	testEnvironment: "node",
	testEnvironmentOptions: {
		customExportConditions: ["worker", "import"],
	},
	testMatch: ["<rootDir>/test/ssr.test.(js|ts)?(x)"],
	/* transform ts and tsx files */
	transform: {
		"\\.[jt]sx$": transform_ssr_path,
		"\\.[jt]s$": transform_ssr_path,
	},
}

/** @type {import('@jest/types').Config.InitialOptions} */
module.exports = process.env["SSR"] ? server_config : client_config
