# Runway Select

A personal runway archive and fashion selection tool.

为绒鸭的时装创作整理逐款出处、收藏与备注。静态 HTML、CSS、JavaScript，通过相对路径读取 data.json。无需构建、密钥或后端。

## 使用

首次使用，在页面顶部选择「载入个人图册」，选择配套的 Runway-Select-FW26.json。图册索引仅存在当前浏览器，加载照片时浏览器向原摄影站请求预览。换设备需重新载入索引。公开仓库只存选款元数据和来源，私人图册索引单独交付。首次加载图片需要网络。

点击照片进入查看器。左右键翻套，+ / − 调整倍率，0 恢复完整造型，图片放大后可滚动查看细节。F 收藏，N 编辑备注，O 打开原始页，Esc 关闭，? 查看帮助。照片与来源署名在详情中，第三方服务器加载失败时可展开「备注与出处」查看单款原始页。

「我的选款」集中比较品牌、Look 编号和个人备注。浏览器按站点保存记录，换设备时先导出 JSON。导入完整校验后按造型 ID 合并，重复项采用导入文件中的备注和选款状态。JSON 也保留未收藏但写过备注的造型。Markdown 仅导出入选造型，以便整理文章参考资料。

## 运行与发布

在仓库根目录执行 `python3 -m http.server 8000`，浏览器打开 `http://localhost:8000/`。直接双击 HTML 可能阻止 JSON 加载。

GitHub Pages 使用分支发布。在仓库 Settings → Pages → Build and deployment 选择 Deploy from a branch，可选 main 和 /(root) 自动发布后续提交。gh-pages 分支如作为发布源，每次测试 main 后将 gh-pages 快进至发布提交。部署状态在仓库 Actions 的 pages build and deployment 中查看。

## 添加系列

编辑 data.json，为每个品牌、城市和季度建立独立条目。沿用现有记录的字段和值型，id 使用永久唯一的英文标识，year 为整数。city、year、season 和 styles 自动进入筛选器。source 对应系列报道，gallery 对应完整图册，calendar 对应官方日程。日期与时间采用发布地当地时间。

每套保留 number、url、image、gender 与中文 caption。用单款摄影页核实季节、品牌、城市与编号。注明 numberSource，品牌未确认编号时 officialNumberConfirmed 填 false。gender 可选男装、女装、无性别或未分类。取得图片展示授权后才将 image 填为许可范围内的地址，同时在 SOURCES.md 写明作者、授权依据和署名要求。无授权时保留 null 并提供逐套原图入口。样式用 object-fit: contain 呈现完整轮廓。

已发布的系列 id 和 Look 编号共同组成收藏标识，维护时保持稳定。逐套核对清单见 [SOURCES.md](SOURCES.md)。

## 检查

执行 `node --check app.js` 和 `node check.mjs` 检查脚本及档案完整性。发布前在浏览器检查筛选、详情、翻套、备注、备份与恢复，并用 iPad 横竖屏检查焦点和图片比例。

个人索引文件的 format 为 runway-personal-images/1，images 以“系列 id/Look 编号”为键，每项包含 thumb 和 full 两个来源预览地址。前端校验已知造型和来源域名后才保存。现有系列使用逐款 credit、photoGallery、numberSource、officialNumberConfirmed 标注出处。


## 跨城市扩充

2026-12-02：新增 11 个品牌的 12 个系列，保留现有纽约系列和收藏 ID。使用单独交付的 `Runway-Select-FW26-Expanded.json` 替换旧个人图片索引（包含原有 206 个地址），收藏和备注无需重置。允许加载来源站 NOWFASHION、Coach、Vogue 的个人预览链接；仍不在公开仓库托管第三方照片。新增 385 个连续图册编号记录的预览地址是基于已核对的首尾命名规则构建的候选，需实际加载及逐项核对；15 项为已取得 Vogue 图片链接的样本（部分仅缩略图）。参见 SOURCES.md，加载失败请使用原始图册，不把索引数量误作可用照片数量。


## Editorial UI v3

保留原有 data.json、个人图册格式、收藏及备注的存储键和导出格式。界面采用统一 2:3 图片比例（完整呈现、不裁切）、编辑式目录、跨系列全部造型、搜索与折叠筛选、大图/紧凑布局以及独立的大图查看器。/ 聚焦搜索，左右键连续翻套；在完整造型模式下触屏左右滑动，双击切换缩放。界面层在 editorial.js 中，原数据和存储逻辑保留在 app.js。未安装额外依赖。

设计参考：Anthropic Frontend Design、UI UX Pro Max、Tagwalk、Vogue Runway、Mobbin 和 PhotoSwipe 的布局/交互思想；未引入第三方组件。
