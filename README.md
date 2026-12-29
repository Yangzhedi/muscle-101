# Muscle 101 · 基础肌动学

[打开大纲](https://muscle-101.zacstudio.cn) · [16 周学习手册](https://muscle-101.zacstudio.cn/muscle-101.pdf)

配合曼斯菲尔德、诺伊曼《基础肌动学》第 4 版（2024 年中文版）使用的自学计划。每周 4 节，每节约 30～40 分钟。书页指正文印刷页码，PDF 页序对应含目录的 430 页版本。仓库不含教材。

- 通过 16 周目录定位任意一周，或从第一节未完成的课继续。
- 每周合书自测，独立记录答案和动作分析卡，在分析卡页面导出 Markdown。
- 数据仅保存在当前浏览器的 localStorage。站点不需要登录，未接入统计脚本。清除站点数据会清除记录。
- 封面手臂插图为 AI 生成的装饰图。解剖细节请参照教材。学习内容不替代个人诊疗建议。

## 本地查看

运行 `python3 -m http.server 8080 --directory public`，浏览器打开 `http://localhost:8080`。无需安装依赖或构建。Vercel 直接发布 `public/`。

课程内容在 `public/course.js`，文件中的周次和每周课次顺序决定本地进度的编号。入口为 `public/index.html`，交互逻辑与样式分别位于 `public/app.js` 和 `public/site.css`。
