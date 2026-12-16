const defaultConfig = require('openmrs/default-webpack-config');

// The framework (v11+) ships its TypeScript sources, so the type checker also checks files under
// node_modules. Mismatched transitive type packages there break the build even though our own code
// is fine, so only report type errors from this project's files.
module.exports = (env, argv) => {
  const config = typeof defaultConfig === 'function' ? defaultConfig(env, argv) : defaultConfig;

  config.plugins = (config.plugins || []).map((plugin) => {
    if (plugin?.constructor?.name !== 'ForkTsCheckerWebpackPlugin') {
      return plugin;
    }

    const issue = plugin.options?.issue ?? {};
    const exclude = Array.isArray(issue.exclude) ? issue.exclude : issue.exclude ? [issue.exclude] : [];
    return new plugin.constructor({
      ...plugin.options,
      issue: { ...issue, exclude: [...exclude, { file: '**/node_modules/**' }] },
    });
  });

  return config;
};
