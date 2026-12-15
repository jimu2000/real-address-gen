# 真实地址生成器（干净重写版）

纯静态：`index.html` + `app.js` 即可。地址全部来自 `app.js` 里的公开真实地址模板表（1035 条：美国 354 条、中国 250 条、新加坡 24 条、韩国 204 条、日本 203 条；402 个城市，150 个州/省，街道 / 城市 / 州 / 邮编 / 区号整条匹配），姓名随机、电话区号取自同一条地址（美国区号 + 7 位、中国区号 + 8 位、新加坡 +65 + 8 位、韩国与日本区号 + 本地号），SSN 仅美国地址按社保局有效格式随机生成，中国、新加坡、韩国与日本地址不含身份证件号。不含邮箱。

- IP 自动定位：打开网页先查 IP 定位（依次试 ipwho.is、ipinfo.io、ipapi.co、ipify，5 秒超时），定位到的地区在模板里就自动选上再生成（美国州 / 中国省 / 新加坡 / 韩国地区 / 日本都道府县），同时切到对应国家按钮；查不到、地区不在模板里就随机生成。
- 地图：Leaflet + OpenStreetMap 瓦片，无需 Key；每次生成后用 Nominatim 把地址转成经纬度打点，另有 Google 地图 / OpenStreetMap 查看链接。定位失败只显示文字地址，不阻塞生成。**中国、韩国、日本地址**：Nominatim 认不出中文街道地址，全地址查不到时自动回落到城市级（英文城市名，如 Beijing, China / Seoul, South Korea / Tokyo, Japan，再不行中文城市名），图钉打到城市并标注“城市级定位”。
- 字段值用所在国家语言：美国与新加坡英文（州名全称如 California）、中国中文、韩国韩文（城市/道/国家如 영주/경상북도/대한민국）、日本日文（城市用日文汉字如 福岡/東京），不混排中文译名；界面文案仍中文，中文关键词（首尔/韩国/新加坡/东京等）仍可搜索，旧历史记录自动迁移。

在线地址：https://address.jimaa.eu.org（https://real-address-gen.pages.dev）

联系邮箱（Muse 邮件助手）：[rrn@muse.ai](mailto:rrn@muse.ai)

界面为双栏模板：右栏上方 IP/地址两种生成方式 + 当前 IP + 历史记录（收藏、删除），其下姓/名/电话/SSN/街道/城市/州/邮编/国家，点击任意字段整行复制；左栏为 IPPure 风格面板。

## 本地预览

```bash
# 任选其一
npx serve .
# 或
python3 -m http.server 8000
```

然后打开 http://localhost:8000

## 部署到 Cloudflare Pages

需要一个 Cloudflare API Token，权限为 **Pages:Edit**（Account Resources 选你的账号）。不要把 Token 写进代码或提交到仓库。

```bash
# 先登录（按提示粘贴 Token）
npx wrangler login

# 部署当前目录，--project-name 换成你自己的项目名
npx wrangler pages deploy . --project-name real-address-gen
```

部署成功后会得到 `https://real-address-gen.pages.dev` 地址。以后改了 `app.js` / `index.html`，再跑一次上面那条 deploy 命令即可。

## 说明

仅供测试学习，地址为公开的真实地址模板，姓名、电话与 SSN 为随机生成，不对应任何真实个人；中国、新加坡、韩国与日本地址不含身份证件号，请勿用于实际或法律用途。

## IP 信息与泄漏测试

页面下方有「我的 IP 信息」面板：IP、主机名、国家/州/城市/邮编、ISP、组织、ASN 网络、使用类型（企业/主机托管或宽带/住宅推断，含 VPN/代理/Tor 标记）、时区、当地时间（每秒走动）、坐标，点击任意行复制。数据来自 ipwho.is / ipinfo.io / ipapi.co（依次回落）；输入任意 IP 生成地址时面板同步显示该 IP。

泄漏测试（始终测本机连接）：

- IPv6：页面下方 IP 面板内打开自动跑，查 api6.ipify.org，有 IPv6 出口即提示可能绕过 IPv4 代理。
- DNS / WebRTC：在生成区下方全宽卡一行并排（标题在上、DNS 左、WebRTC 右），点一下测试（不自动跑）。DNS 用 bash.ws 权威解析观察实际 DNS 服务器（唯一子域名探针），表格列出服务器 IP（带国旗）/ ISP / 位置，并汇总服务器、ISP、位置数量与泄漏结论。
- WebRTC：9 台 STUN 服务器（Bilibili、芒果 TV、小米 WiFi、Google、Cloudflare、Twilio、NextCloud、blackberry、freeswitch）逐台收集 ICE 公共 IP，与本机出口（IPv4/IPv6）不一致提示泄漏，逐台显示结果。

左栏有 IPPure 风格面板：ASN、AS域名、IP范围（RIPEstat BGP 前缀 / RDAP 注册段）、人机流量比条、多源位置（Cloudflare、DB-IP、IPInfo.io、ipwho.is、ipapi.is、IPQuery 实查；Cloudflare 与 DB-IP 免费接口仅测本机出口）、IP来源（原生/广播，RDAP 注册国对比定位国）、IP属性（机房/住宅/移动/VPN/代理/Tor 标签）、IPPure 系数刻度条。人机比与系数为估算（官方无公开接口），按机房/VPN/代理/Tor 与 IPQuery 风险分推算，面板内已标注。

## 📜 许可证与著作权

本项目采用 [MIT License](LICENSE)：欢迎克隆、部署、修改与再分发使用；**须保留著作权声明**——再分发时须在副本或重要部分中保留 `Copyright (c) 2026 jimu2000` 与 MIT 许可声明，不得删除或冒充原作者。
