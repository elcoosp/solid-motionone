const babelJest = require("babel-jest")

module.exports = babelJest.default.createTransformer({
	presets: [
		"@babel/preset-env",
		["babel-preset-solid", {jsxImportSource: "@solidjs/web"}],
		["@babel/preset-typescript", {onlyRemoveTypeImports: true}],
	],
})
