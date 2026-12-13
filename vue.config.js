const webpack = require('webpack')
const { execSync } = require('child_process')

function gitOutput(cmd) {
  // Special pipeline builds have no .git
  try {
    return execSync(cmd, {stdio: ['ignore', 'pipe', 'ignore']}).toString().trim()
  } catch (e) {
    return undefined
  }
}

const git_branch = gitOutput('git rev-parse --abbrev-ref HEAD') || "nobranch"

var build_info = {
  'process.env.BUILD_BRANCH': JSON.stringify(git_branch),
  'process.env.BUILD_DATE': JSON.stringify(new Date().toISOString()),
  'process.env.BUILD_PLATFORM': JSON.stringify(process.platform),
  'process.env.BUILD_GIT_REVISION': JSON.stringify(gitOutput('git rev-parse HEAD') || "norev")
}

try {
  const git_remote = execSync(`git config --get branch.${git_branch.trim()}.remote`).toString()
  const git_remote_url = execSync(`git config --get remote.${git_remote.trim()}.url`).toString()

  build_info['process.env.BUILD_GIT_REMOTE'] = JSON.stringify(git_remote_url.trim())
} catch (e) {
  build_info['process.env.BUILD_GIT_REMOTE'] = JSON.stringify("(no remote)")
  console.warn("No git remote")
}

// Browser build (webapp/browser.js) instead of electron. See Makefile `webapp`.
const is_webapp = Boolean(process.env.UHC_WEBAPP)
const webapp_asset_href = process.env.ASSET_PACK_HREF || '/assets/'

module.exports = {
  configureWebpack: {
    optimization: {
      splitChunks: {
        minSize: 10000,
        maxSize: 250000
      }
    },
    devServer: {
      stats: {
        chunks: false,
        chunkModules: false,
        modules: false
      },
      // Webapp dev: asset pack served by `node webapp/server.js` (see Makefile `serve`)
      proxy: is_webapp ? {'/assets': {target: 'http://localhost:8413'}} : undefined
    },
    // devtool: "source-map",
    devtool: "eval-source-map",
    resolve: {
      alias: {
        // Include the vue compiler so mods can use templates
        "vue$": "vue/dist/vue.esm.js",
        "@/*": "./src/*",
        "IpcRenderer$": (is_webapp ? require.resolve('./webapp/fakeIpc.js') : '/src/js/ipcRendererAlias.js')
      }
    },
    plugins: (is_webapp
      // imods are served by webapp/server.js instead of extracted from the bundled tarball
      ? [
        new webpack.NormalModuleReplacementPlugin(
          /imods\.tar\.gz$|crc_imods\.json$/,
          require.resolve('./webapp/empty.json')
        )
      ]
      : []),
    module: {
      rules: [{
          test: /\.(?:js|mjs|cjs)$/,
          exclude: {
            and: [/node_modules/], // Exclude libraries in node_modules ...
            not: [
              // Except for a few of them that needs to be transpiled because they use modern syntax
              /vue-reader/,
              /typescript-etw/
            ]
          },
          use: {
            loader: 'babel-loader',
            options: {
              presets: [
                ['@babel/preset-env', {
                  targets: "defaults"
                }]
              ],
              plugins: [
                '@babel/plugin-transform-nullish-coalescing-operator',
                '@babel/plugin-transform-optional-chaining'
              ]
            }
          }
        },
        {
          test: /\.node$/,
          loader: "node-loader"
        }
      ]
    }
  },
  chainWebpack: config => {
    config
      .plugin('buildinfo')
      .use(
      webpack.DefinePlugin,
      [build_info]
    )

    if (is_webapp) {
      console.log("Replacing for asset href", webapp_asset_href)
      const srl_options = options => {
        return {
          search: 'assets://',
          replace: webapp_asset_href,
          flags: 'g'
        }
      }
      // config.module.rule('vue')
      //     .use('string-replace-loader')
      //     .loader('string-replace-loader')
      //     .before('cache-loader') // After css imports are resolved
      //     .tap(srl_options)

      for (const rule of ['css', 'scss']) {
        for (const oneOfCase of ['vue', 'vue-modules', 'normal', 'normal-modules']) {
          // console.warn(oneOfCase)
          config.module.rule(rule)
            .oneOf(oneOfCase)
            .use('string-replace-loader')
            .loader('string-replace-loader')
            .before('css-loader') // After css-loader processes imports (before means after)
            .tap(srl_options)
        }
      }
    }
  },
  pluginOptions: {
    electronBuilder: {
      nodeIntegration: true,
      // TEMPORARY: builds failing due to faulty minimization!
      chainWebpackMainProcess: config => {
        config.plugins.delete("uglify")
        config.optimization.minimize(false)
      },
      // chainWebpackRendererProcess: config => {
      //     config.plugins.delete("uglify");
      //     config.optimization.minimize(false);
      // },
      builderOptions: {
        appId: "com.bambosh.unofficialhomestuckcollection",
        productName: "The Unofficial Homestuck Collection",
        copyright: "Copyright © 2025 GiovanH",
        directories: {
          buildResources: "build"
        },
        protocols: {
          name: "Unofficial Homestuck Collection",
          role: "Viewer",
          schemes: ["mspa"]
        },
        win: {
          target: [
            // {
            //   target: "portable",
            //   arch: [ "x64" ]
            // },
            {
              target: "nsis",
              arch: [
                "x64",
                "ia32"
              ]
            },
            {
              target: "zip",
              arch: [
                "x64",
                "ia32"
              ]
            }
          ],
          asarUnpack: [
            "**/*.node"
          ],
          // eslint-disable-next-line no-template-curly-in-string
          artifactName: "${productName}-${version}-${os}-${arch}.${ext}"
        },
        mac: {
          target: ["dmg"],
          asarUnpack: [
            "**/*.node"
          ],
          category: "entertainment",
          identity: null
        },
        linux: {
          target: ["AppImage", "tar.gz", "deb"],
          asarUnpack: [
            "**/*.node"
          ],
          maintainer: "GiovanH <uhscollection@icloud.com>",
          category: "game"
        }
      }
    }
  }
}
