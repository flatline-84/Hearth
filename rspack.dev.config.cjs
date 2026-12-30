const path = require("path");
const { createBundleConfig } = require("./build-scripts/bundle.cjs");
const paths = require("./build-scripts/paths.cjs");
const env = require("./build-scripts/env.cjs");

const createHearthDevConfig = () => {
  return createBundleConfig({
    name: "hearth",
    entry: {
      "hearth-strategy": path.resolve(paths.src_dir, "hearth-strategy.ts"),
    },
    outputPath: paths.app_output_www,
    publicPath: "/hearth_files/www/",
    defineOverlay: {
      __VERSION__: JSON.stringify(env.version()),
    },
    isProdBuild: false,
  });
};

module.exports = createHearthDevConfig();
