const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const includeTargets = [
	'App.vue',
	'main.js',
	'admin.config.js',
	'vue.config.js',
	'common',
	'components',
	'js_sdk',
	'pages',
	'store',
	'windows'
];
const ignoreDirs = new Set(['uni_modules', 'unpackage', 'node_modules', '.hbuilderx']);
const ignoreFiles = new Set([
	path.resolve(projectRoot, 'js_sdk/uni-admin/error.js')
]);
const issuePattern = /\bconsole\.(log|warn|error)\b|\bdebugger\b|\/\/\s*(TODO|FIXME)\b/;
const textFileExts = new Set(['.vue', '.js', '.json', '.scss', '.css']);
const issues = [];

function walk(targetPath) {
	if (!fs.existsSync(targetPath)) {
		return;
	}
	const stats = fs.statSync(targetPath);
	if (stats.isDirectory()) {
		const baseName = path.basename(targetPath);
		if (ignoreDirs.has(baseName)) {
			return;
		}
		for (const entry of fs.readdirSync(targetPath)) {
			walk(path.join(targetPath, entry));
		}
		return;
	}
	if (!textFileExts.has(path.extname(targetPath)) || ignoreFiles.has(targetPath)) {
		return;
	}
	const content = fs.readFileSync(targetPath, 'utf8');
	const lines = content.split(/\r?\n/);
	lines.forEach((line, index) => {
		if (issuePattern.test(line)) {
			issues.push(`${path.relative(projectRoot, targetPath)}:${index + 1}: ${line.trim()}`);
		}
	});
}

includeTargets.forEach((target) => {
	walk(path.resolve(projectRoot, target));
});

if (issues.length) {
	console.error('Source hygiene check failed:');
	issues.forEach((issue) => console.error(`- ${issue}`));
	process.exit(1);
}

console.log('Source hygiene check passed.');
