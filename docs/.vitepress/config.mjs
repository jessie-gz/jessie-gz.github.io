import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: "Jessie's Notes",
  description: '记录每天的学习、思考与成长',
  cleanUrls: true,
  lastUpdated: true,

  head: [
    ['meta', { name: 'theme-color', content: '#4f6ef7' }],
  ],

  themeConfig: {
    siteTitle: "Jessie's Notes",

    nav: [
      { text: '首页', link: '/' },
      { text: '每日学习', link: '/daily/', activeMatch: '/daily/' },
      { text: '写作与原理', link: '/notes/', activeMatch: '/notes/' },
      { text: '关于', link: '/about' },
    ],

    sidebar: {
      '/daily/': [
        {
          text: '每日学习日志',
          items: [
            { text: '目录与打卡规范', link: '/daily/' },
            { text: '2026-12-26 博客上线与启程', link: '/daily/2026-12-26' },
          ],
        },
      ],
      '/notes/': [
        {
          text: '专题与指南',
          items: [
            { text: '专题总览', link: '/notes/' },
            { text: '如何更新博客与背后的原理', link: '/notes/how-to-publish' },
          ],
        },
      ],
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/jessie-gz' },
    ],

    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索笔记',
            buttonAriaLabel: '搜索笔记',
          },
          modal: {
            noResultsText: '没有找到相关内容',
            resetButtonTitle: '清空查询',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭',
            },
          },
        },
      },
    },

    outline: {
      level: [2, 3],
      label: '本页目录',
    },

    docFooter: {
      prev: '上一篇',
      next: '下一篇',
    },

    lastUpdated: {
      text: '最后更新于',
    },

    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '菜单',
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',

    footer: {
      message: '用文字记录每一天的进步',
      copyright: 'Copyright © 2026 Jessie',
    },
  },
})
