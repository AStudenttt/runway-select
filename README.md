# Runway Select

A personal runway archive and fashion selection tool.

为绒鸭的时装创作整理逐款出处、收藏与备注。静态 HTML、CSS、JavaScript，通过相对路径读取 data.json。无需构建、密钥或后端。

## 使用

打开品牌目录，选择品牌，再点「查看详情」。站内显示已经核实的造型说明，点「打开此套原图」进入摄影方的专属页面。首版照片尚无站内展示许可。详情中左右键翻套，O 在新标签打开此套原图，F 收藏，N 写备注，Esc 关闭。按 ? 查看快捷键。输入备注时保留常用编辑键和输入法操作。iPad 上也可直接点击对应按钮。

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
