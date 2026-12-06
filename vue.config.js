const fs = require('fs')
const path = require('path')
const CopyWebpackPlugin = require('copy-webpack-plugin')
const carSalesFetcher = require('./scripts/car-sales-fetcher')

module.exports = {
  devServer: {
    before (app) {
      // 读取最近一次抓取的销量快照（不存在时返回 404，前端回退到内置数据）
      app.get('/api/car-data/latest', (req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        if (!fs.existsSync(carSalesFetcher.latestPath)) {
          res.statusCode = 404
          res.end(JSON.stringify({ ok: false, error: '尚未生成销量快照' }))
          return
        }
        res.statusCode = 200
        res.end(fs.readFileSync(carSalesFetcher.latestPath, 'utf8'))
      })

      // 实时从懂车帝抓取并落盘到 src/data/car，返回本版快照供页面直接渲染
      app.post('/api/car-data/update', async (req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        try {
          const { snapshot, files } = await carSalesFetcher.fetchAndSave()
          res.statusCode = 200
          res.end(JSON.stringify({
            ok: true,
            snapshot,
            file: path.relative(__dirname, files.file).replace(/\\/g, '/')
          }))
        } catch (err) {
          res.statusCode = 500
          res.end(JSON.stringify({ ok: false, error: err.message }))
        }
      })
    }
  },
  configureWebpack: {
    plugins: [
      // 构建时将 src/content/assets（文章附件）复制到 dist/content/assets，
      // Markdown 中通过 /content/assets/... 引用
      new CopyWebpackPlugin([
        {
          from: path.resolve(__dirname, 'src/content/assets'),
          to: path.resolve(__dirname, 'dist/content/assets'),
          ignore: ['*.md', '.DS_Store', '**/*.md', '**/.DS_Store']
        }
      ])
    ]
  },
  chainWebpack: config => {
    config.module
      .rule('fonts')
      .test(/\.(woff2?|eot|ttf|otf|ttc)(\?.*)?$/i)

    config.module
      .rule('xlsx')
      .test(/\.xlsx$/i)
      .use('file-loader')
      .loader('file-loader')
      .options({ name: 'assets/[name].[hash:8].[ext]' })
      .end()
  }
}
