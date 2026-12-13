# 真实地址生成器（干净重写版）

## 📺 YouTube 视频教程 / Video Tutorials

- [白嫖云实验室 Free Cloud Lab（中英教程 / Tutorials）](https://www.youtube.com/@FreeCloudLab)



纯静态：`index.html` + `app.js` 即可。地址全部来自 `app.js` 里的公开真实地址模板表（304 条，59 个城市，34 个州，街道 / 城市 / 州 / 邮编 / 区号整条匹配），姓名随机、电话区号取自同一条地址、后 7 位随机，SSN 按社保局有效格式随机生成。不含邮箱。

- IP 自动定位：打开网页先查 IP 定位（ipwho.is，备选 ipapi.co，3 秒超时），定位到的州在模板里就自动选上该州再生成；查不到、非美国、州不在模板里就随机生成。
- 地图：Leaflet + OpenStreetMap 瓦片，无需 Key；每次生成后用 Nominatim 把地址转成经纬度打点，另有 Google 地图 / OpenStreetMap 查看链接。定位失败只显示文字地址，不阻塞生成。
- 菜单中文：地区筛选与州名显示为中文，街道 / 城市留英文原样。

在线地址：https://real-address-gen.pages.dev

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

仅供测试学习，地址为公开的真实地址模板，姓名、电话与 SSN 为随机生成，不对应任何真实个人，请勿用于实际或法律用途。
