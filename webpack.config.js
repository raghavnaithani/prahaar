const createExpoWebpackConfigAsync = require('@expo/webpack-config');
const path = require('path');

module.exports = async function (env, argv) {
  const config = await createExpoWebpackConfigAsync(env, argv);

  // Modules that ship modern ESM or rely on babel helpers and need transpilation
  // Modules that ship modern ESM or rely on babel helpers and need transpilation
  const transpileModules = ['graphql', '@webassemblyjs', 'maplibre-gl', 'three', 'expo-three', 'expo-gl'];

  // Build an include regex so nested imports are matched too
  const includeRegex = new RegExp(`node_modules/(?:${transpileModules.join('|')})`)

  // Add a rule to run babel-loader on selected node_modules
  config.module.rules.unshift({
    test: /\.(js|mjs|jsx|ts|tsx)$/,
    include: includeRegex,
    use: {
      loader: require.resolve('babel-loader'),
      options: {
        // Use Expo's babel preset so transforms match the app
        presets: [require.resolve('babel-preset-expo')],
        // Keep source maps useful in dev
        sourceMaps: true,
        // Transform runtime helpers to imports from @babel/runtime
        plugins: [[require.resolve('@babel/plugin-transform-runtime'), { helpers: true, regenerator: true, useESModules: true }]],
      },
    },
  });

  return config;
};
